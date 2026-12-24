// Neon Atlas front-end: nav toggle, launch countdown, table-of-contents highlight, search, contact form,
// and privacy-respecting engagement events (sent only if Google Analytics is configured).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const track = (name, params) => { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); };

  // mobile nav
  const toggle = $(".nav-toggle"), nav = $("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); } });
  }

  // "Mark as found" checklists on collectible tables. Ticks stay in this browser only (localStorage), per page.
  const lists = [...document.querySelectorAll(".table-wrap.checklist")];
  if (lists.length) {
    const KEY = "na-found:" + location.pathname;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { saved = {}; }
    // Page-wide total and "Hide found", above the first list
    const pageBar = document.createElement("p");
    pageBar.className = "check-bar check-page";
    pageBar.innerHTML = '<span class="check-total"></span> <button type="button" class="check-hide" aria-pressed="false">Hide found</button>';
    const hideBtn = pageBar.querySelector(".check-hide");
    const setHide = (on) => {
      document.body.classList.toggle("hide-found", on);
      hideBtn.setAttribute("aria-pressed", String(on));
      hideBtn.textContent = on ? "Show found" : "Hide found";
    };
    // the choice is remembered per page
    const HKEY = "na-hide:" + location.pathname;
    try { setHide(localStorage.getItem(HKEY) === "1"); } catch { /* storage blocked */ }
    hideBtn.addEventListener("click", () => {
      const on = !document.body.classList.contains("hide-found");
      setHide(on);
      try { if (on) localStorage.setItem(HKEY, "1"); else localStorage.removeItem(HKEY); } catch { /* storage blocked */ }
    });
    const updateTotal = () => {
      const all = document.querySelectorAll(".table-wrap.checklist tbody tr").length, n = document.querySelectorAll(".table-wrap.checklist tr.found").length;
      pageBar.querySelector(".check-total").textContent = `${n} of ${all} ticked on this page`;
    };
    lists[0].before(pageBar);
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode: ticks last until reload */ } };
    lists.forEach((wrap, ti) => {
      const table = wrap.querySelector("table");
      const head = table.querySelector("thead tr");
      if (head) { const th = document.createElement("th"); th.textContent = "Found"; th.className = "ck-col"; head.prepend(th); }
      const rows = [...table.querySelectorAll("tbody tr")];
      const bar = document.createElement("p");
      bar.className = "check-bar";
      bar.innerHTML = '<span class="check-count" aria-live="polite"></span> <button type="button" class="check-clear">Clear ticks</button>';
      wrap.before(bar);
      const count = bar.querySelector(".check-count");
      const update = () => {
        const n = rows.filter((r) => r.classList.contains("found")).length;
        count.textContent = `${n} of ${rows.length} found`;
        bar.classList.toggle("done", n === rows.length);
        updateTotal();
      };
      rows.forEach((tr) => {
        const label = [...tr.cells].slice(0, 2).map((c) => c.textContent.trim()).join(" · ");
        const id = ti + "|" + label;
        const td = document.createElement("td"); td.className = "ck-col";
        const box = document.createElement("input");
        box.type = "checkbox"; box.className = "ck"; box.setAttribute("aria-label", "Found: " + label);
        box.checked = !!saved[id];
        tr.classList.toggle("found", box.checked);
        box.addEventListener("change", () => {
          tr.classList.toggle("found", box.checked);
          if (box.checked) saved[id] = 1; else delete saved[id];
          save(); update();
          if (box.checked) track("checklist_tick", { page: location.pathname });
        });
        td.append(box); tr.prepend(td);
      });
      bar.querySelector(".check-clear").addEventListener("click", () => {
        rows.forEach((tr) => { const b = tr.querySelector(".ck"); if (b.checked) { b.checked = false; b.dispatchEvent(new Event("change")); } });
      });
      update();
    });
  }

  // 100% page: add up the ticks saved on every checklist page (same browser, nothing is sent anywhere)
  const tracker = document.querySelector(".tracker");
  if (tracker) {
    const fill = () => {
      for (const li of tracker.children) {
        let saved = {};
        try { saved = JSON.parse(localStorage.getItem("na-found:" + li.dataset.page) || "{}") || {}; } catch { /* none */ }
        const tables = li.dataset.tables.split(","), total = +li.dataset.total;
        const n = Math.min(total, Object.keys(saved).filter((k) => tables.includes(k.split("|")[0])).length);
        li.querySelector("b").textContent = n;
        li.querySelector("i").style.width = (total ? (n / total) * 100 : 0) + "%";
        li.classList.toggle("started", n > 0); li.classList.toggle("done", n === total);
      }
    };
    fill();
    addEventListener("pageshow", (e) => { if (e.persisted) fill(); }); // back button
    addEventListener("storage", fill); // ticked in another tab
  }

  // live countdown to midnight local time on launch day (the reported unlock time)
  const pad = (n) => String(n).padStart(2, "0");
  const cds = [...document.querySelectorAll(".countdown")];
  if (cds.length) {
    const launch = new Date(cds[0].dataset.launch + "T00:00:00");
    const tick = () => {
      const ms = Math.max(0, launch - new Date());
      const v = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
      for (const cd of cds) {
        for (const el of cd.querySelectorAll("[data-u]")) el.textContent = el.dataset.u === "d" ? v.d : pad(v[el.dataset.u]);
        if (ms === 0) { const l = cd.querySelector(".cd-label"); if (l) l.textContent = "GTA VI is out now"; }
      }
    };
    tick(); setInterval(tick, 1000);
  }

  // reading progress bar
  const bar = document.querySelector(".progress span");
  const art = document.querySelector(".article");
  if (bar && art) {
    const upd = () => { const r = art.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); bar.style.width = (p * 100).toFixed(1) + "%"; };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  // video facades: the poster is a link to YouTube. On the site we swap it for the player in place; where a page
  // is shown inside another site's frame (previews), embedding is often blocked, so the link opens YouTube instead.
  for (const img of document.querySelectorAll(".yt-play img")) {
    const next = () => { if (img.dataset.altSrc) { img.src = img.dataset.altSrc; img.dataset.altSrc = ""; } else if (img.dataset.fallback) { img.src = img.dataset.fallback; img.dataset.fallback = ""; } };
    img.addEventListener("error", next);
    // YouTube serves a 120px grey placeholder when a size doesn't exist
    img.addEventListener("load", () => { if (img.naturalWidth && img.naturalWidth < 200) next(); });
    if (img.complete && img.naturalWidth === 0 && img.src) next();
  }
  let framed = false;
  try { framed = window.self !== window.top; } catch { framed = true; }
  document.addEventListener("click", (e) => {
    const link = e.target.closest(".yt-play"); if (!link) return;
    const box = link.closest(".yt");
    if (!box.dataset.id) { track("video_play", { video_id: link.href, mode: "rockstar" }); return; } // opens Rockstar's player
    track("video_play", { video_id: box.dataset.id, mode: framed ? "youtube" : "inline" });
    if (framed) return; // let the link open YouTube in a new tab
    e.preventDefault();
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.id}?autoplay=1&rel=0&playsinline=1${box.dataset.start ? `&start=${box.dataset.start}` : ""}${box.dataset.end ? `&end=${box.dataset.end}` : ""}`;
    f.title = link.getAttribute("aria-label");
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.allowFullscreen = true;
    link.replaceWith(f);
  });

  // fan-theory votes: shared totals from /api/votes (src/votes.mjs). Percentages appear once a theory has 10 votes.
  const votes = [...document.querySelectorAll(".vote[data-theory]")];
  if (votes.length) {
    const MIN = 10;
    const label = { yes: "Believe it", no: "Doubt it" };
    const render = (data) => {
      for (const box of votes) {
        const id = box.dataset.theory, settled = box.dataset.settled === "true";
        const c = (data.counts || {})[id] || { yes: 0, no: 0 }, mine = (data.mine || {})[id] || null;
        const total = c.yes + c.no, pct = total ? Math.round((c.yes / total) * 100) : 0;
        for (const b of box.querySelectorAll(".vote-btn")) { b.disabled = false; b.setAttribute("aria-pressed", String(b.dataset.choice === mine)); }
        const bar = box.querySelector(".vote-bar"), out = box.querySelector(".vote-result");
        bar.hidden = total < MIN;
        if (total >= MIN) bar.firstElementChild.style.width = pct + "%";
        const n = (k) => `${k.toLocaleString()} vote${k === 1 ? "" : "s"}`;
        let text;
        if (settled) text = total >= MIN ? `Final call: <strong>${pct}% believed it</strong> (${n(total)}).` : "Voting is closed.";
        else if (total === 0) text = "No votes yet. Be the first to call it.";
        else if (total < MIN) text = `<strong>${n(total)} so far.</strong> Results appear at ${MIN}.`;
        else text = `<strong>${pct}% believe it</strong> · ${100 - pct}% doubt it (${n(total)})`;
        if (mine && !settled) text += ` · <span class="mine">You said: ${label[mine]}.</span>`;
        out.innerHTML = text;
      }
    };
    const fail = (msg) => { for (const box of votes) { for (const b of box.querySelectorAll(".vote-btn")) b.disabled = true; box.querySelector(".vote-result").textContent = msg; } };
    let state = { counts: {}, mine: {} };
    for (const box of votes) for (const b of box.querySelectorAll(".vote-btn")) b.disabled = true;
    fetch("/api/votes", { credentials: "same-origin" }).then((r) => (r.ok ? r.json() : Promise.reject(r))).then((d) => { state = d; render(d); }).catch(() => fail("Voting is unavailable right now. Check back soon."));
    document.addEventListener("click", async (e) => {
      const b = e.target.closest(".vote-btn"); if (!b) return;
      const id = b.closest(".vote").dataset.theory;
      const choice = b.getAttribute("aria-pressed") === "true" ? null : b.dataset.choice; // clicking your vote again removes it
      track("theory_vote", { theory: id, choice: choice || "removed" });
      for (const x of document.querySelectorAll(`.vote[data-theory="${id}"] .vote-btn`)) x.disabled = true;
      try {
        const r = await fetch("/api/vote", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, choice }) });
        const d = await r.json();
        if (!r.ok) { render(state); const out = b.closest(".vote").querySelector(".vote-result"); out.textContent = d.error || "That vote didn't go through. Try again."; return; }
        state = d; render(d);
      } catch { render(state); b.closest(".vote").querySelector(".vote-result").textContent = "That vote didn't go through. Try again."; }
    });
  }

  // widget: will it fit?
  for (const w of document.querySelectorAll('[data-widget="storage"]')) {
    const out = $(".widget-out", w);
    $("[data-act=check]", w).addEventListener("click", () => {
      const free = parseFloat($("#w-free", w).value);
      const con = $("#w-console", w).value;
      if (!(free >= 0)) { out.innerHTML = `<span class="warn">Enter your free space in GB first.</span>`; return; }
      const need = 212, buffer = 30;
      const sTip = con === "xss" ? " The Series S has the smallest drive of the supported consoles, so check this early." : "";
      out.innerHTML = free >= need + buffer
        ? `<strong class="ok">You're good.</strong> ${free} GB free covers the reported ${need} GB with room for a launch update.`
        : free >= need
          ? `<strong class="warn">Just enough, but tight.</strong> ${free} GB covers the reported ${need} GB, but a launch update could need more. Free up about ${Math.ceil(need + buffer - free)} GB to be safe.${sTip}`
          : `<strong class="bad">Not enough yet.</strong> You need about ${Math.ceil(need - free)} GB more for the reported ${need} GB, plus room for updates.${sTip} See "How much free space do you need?" below.`;
      track("tool_use", { tool: "storage", result: free >= need ? "fits" : "short" });
    });
  }

  // widget: unlock time by time zone
  for (const w of document.querySelectorAll('[data-widget="unlock"]')) {
    const sel = $("#w-tz", w), out = $(".widget-out", w);
    const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const zones = [[here, `My time zone (${here})`], ["America/New_York", "US Eastern"], ["America/Chicago", "US Central"], ["America/Denver", "US Mountain"], ["America/Los_Angeles", "US Pacific"], ["America/Anchorage", "Alaska"], ["Pacific/Honolulu", "Hawaii"], ["America/Toronto", "Toronto"], ["America/Mexico_City", "Mexico City"], ["America/Sao_Paulo", "São Paulo"], ["Europe/London", "UK"], ["Europe/Paris", "Central Europe"], ["Asia/Dubai", "Dubai"], ["Asia/Kolkata", "India"], ["Asia/Tokyo", "Japan"], ["Australia/Sydney", "Sydney"], ["Pacific/Auckland", "New Zealand"]];
    sel.innerHTML = zones.map(([z, l]) => `<option value="${z}">${l}</option>`).join("");
    const fmt = (d, tz) => d.toLocaleString("en-US", { timeZone: tz, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    const show = () => {
      const tz = sel.value;
      const us = tz.startsWith("America/") && !/Sao_Paulo|Mexico_City|Toronto/.test(tz);
      const eastern = new Date(w.dataset.launch + "T05:00:00Z"); // midnight Eastern (EST, UTC-5)
      out.innerHTML = `<strong>Midnight local time (reported):</strong> Thu, Nov 19, 12:00 AM in your zone.` +
        (us ? `<br><strong>If your US store uses Eastern time (reported for some storefronts):</strong> ${fmt(eastern, tz)} your time.` : "") +
        `<br><span class="muted small">Check the countdown on your console store’s GTA VI page for your exact time.</span>`;
    };
    sel.addEventListener("change", () => { show(); track("tool_use", { tool: "unlock", tz: sel.value }); }); show();
  }

  // shared multiple-choice runner for the edition picker and the character quiz
  function runQuiz(w, questions, finish) {
    const box = $(".quiz-box", w), out = $(".widget-out", w);
    let i = 0; const answers = [];
    const render = () => {
      const q = questions[i];
      box.innerHTML = `<p class="quiz-progress">Question ${i + 1} of ${questions.length}</p><p style="color:var(--text);font-weight:700;font-size:1.05rem">${q.q}</p><div class="choices">${q.a.map((a, k) => `<button type="button" class="choice" data-k="${k}">${a[0]}</button>`).join("")}</div>`;
      box.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => {
        answers.push(q.a[+b.dataset.k][1]); i++;
        if (i < questions.length) render(); else { box.innerHTML = ""; finish(answers, out, () => { i = 0; answers.length = 0; out.innerHTML = ""; render(); }); }
      }));
    };
    render();
  }

  for (const w of document.querySelectorAll('[data-widget="edition"]')) {
    runQuiz(w, [
      { q: "Do you want a boxed copy (code in box) to give or display?", a: [["Yes, I want a box", { box: 1 }], ["No, digital is fine", {}]] },
      { q: "Do bonus cars, revolvers, mod shops and outfits matter to you?", a: [["Yes, I love extras", { extra: 1 }], ["Not really, just the game", {}]] },
      { q: "Is the price difference (reported about $20 in the US) a big deal?", a: [["Yes, I'd rather save", { save: 1 }], ["No, I don't mind", {}]] },
    ], (ans, out, again) => {
      const t = Object.assign({}, ...ans);
      const ultimate = t.extra && !t.box && !t.save;
      out.innerHTML = `<strong>Our pick for you: ${ultimate ? "Ultimate Edition" : "Standard Edition"}</strong><br>${t.box ? "Only the Standard Edition comes as a code in a box. " : ""}${ultimate ? "You want the extras and you're buying digitally anyway." : "You get the full game, and you can upgrade to Ultimate later on PlayStation Store or Microsoft Store."} <span class="muted">This is our suggestion, not Rockstar's.</span><br><button type="button" class="btn-ghost btn" style="margin-top:10px">Start again</button>`;
      out.querySelector("button").addEventListener("click", again);
      track("tool_use", { tool: "edition", result: ultimate ? "ultimate" : "standard" });
    });
  }

  const CHAR = {
    jason: ["Jason Duval", "jason-duval", "You want an easy life, and somehow it never stays easy. Loyal, practical, and first through the door when a friend needs you."],
    lucia: ["Lucia Caminos", "lucia-caminos", "You train, you plan and you don't waste a move. People underestimate you exactly once."],
    cal: ["Cal Hampton", "cal-hampton", "Happiest at home with a cold drink and the radio scanner on. A little paranoid, and a little bit right."],
    boobie: ["Boobie Ike", "boobie-ike", "All smiles until it's time to talk business. You see a street and picture owning it."],
    dre: ["Dre'Quan Priest", "dre-quan-priest", "More hustler than gangster. You hear a hit before anyone else does, and you never stop working on it."],
    dimez: ["Real Dimez", "real-dimez", "Loud, quick and always online. If nobody filmed it, it didn't happen."],
    raul: ["Raul Bautista", "raul-bautista", "Confidence, charm and an exit plan. The bigger the risk, the more relaxed you look."],
    brian: ["Brian Heder", "brian-heder", "Beach bum on the outside, shark underneath. You've done it all before, and you own the boat."],
  };
  for (const w of document.querySelectorAll('[data-widget="quiz"]')) {
    let imgs = {}, guides = {}; try { imgs = JSON.parse(w.dataset.imgs || "{}"); guides = JSON.parse(w.dataset.guides || "{}"); } catch {}
    runQuiz(w, [
      { q: "It's a free afternoon in Leonida. Where are you?", a: [["Out on the water in the Keys", ["brian", "jason"]], ["Front row at a packed club", ["boobie", "dimez"]], ["At home with the radio scanner on", ["cal"]], ["At the shooting range", ["lucia", "raul"]]] },
      { q: "You need a ride, now.", a: [["Whatever's parked closest", ["jason", "lucia"]], ["Something loud with a custom wrap", ["dimez", "boobie"]], ["A boat. Always a boat", ["brian"]], ["The fastest car with no tracker", ["raul"]]] },
      { q: "How do you rob a jewelry store?", a: [["Mask on, in and out in a minute", ["raul"]], ["I plan the route home first", ["lucia"]], ["I keep the engine running outside", ["jason"]], ["I don't. I send someone", ["brian", "boobie"]]] },
      { q: "Three stars and the police are close.", a: [["Fight my way out", ["lucia"]], ["Lose them in the swamp. I know a guy", ["brian", "jason"]], ["I heard them coming on the scanner", ["cal"]], ["Go live", ["dimez"]]] },
      { q: "First thing you'd spend $50,000 on?", a: [["A garage, then another garage", ["boobie"]], ["Studio time", ["dre"]], ["New outfits and a tattoo", ["dimez"]], ["Rent, snacks and a better antenna", ["cal"]]] },
      { q: "Pick a side job.", a: [["Hunting in the mountains", ["jason"]], ["Diving for shipwreck treasure", ["brian"]], ["Photographing murals around the city", ["dre", "dimez"]], ["Cracking safes in gang hideouts", ["raul", "lucia"]]] },
      { q: "What's on the radio?", a: [["Hip-hop, and I'm taking notes", ["dre"]], ["Whatever my own song is on", ["dimez"]], ["Talk radio. They're nearly telling the truth", ["cal"]], ["Something old with the windows down", ["brian", "jason"]]] },
      { q: "A fist fight breaks out. You...", a: [["Go for the flying kick", ["lucia"]], ["Pick someone up and put them down", ["jason"]], ["Smile, and talk everyone down", ["boobie", "raul"]], ["Were never here", ["cal"]]] },
      { q: "Your friends say you're...", a: [["Loyal", ["jason"]], ["Ambitious", ["dre", "boobie"]], ["Determined", ["lucia"]], ["A bit much", ["dimez", "cal"]]] },
      { q: "Pick a motto.", a: [["Only smart moves from here", ["lucia"]], ["Everybody's got a price", ["boobie"]], ["The next one's the hit", ["dre"]], ["A professional adapts", ["raul"]]] },
    ], (ans, out, again) => {
      const score = {}; for (const a of ans) for (const c of a) score[c] = (score[c] || 0) + 1;
      const ranked = Object.entries(score).sort((x, y) => y[1] - x[1]).map(([k]) => k);
      const top = ranked[0], second = ranked[1];
      const [name, slug, blurb] = CHAR[top];
      const links = (guides[top] || []).map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join("");
      out.innerHTML = `<div class="quiz-result"><img src="${imgs[slug] || ""}" alt="${name}" width="600" height="750"><div><p class="quiz-progress">You got</p><p style="font:400 2rem/1 var(--display);text-transform:uppercase;margin:0 0 8px" class="grad">${name}</p><p style="color:var(--text)">${blurb}</p>${second ? `<p class="small">Runner-up: <strong>${CHAR[second][0]}</strong></p>` : ""}${links ? `<p class="small"><strong>Try these next</strong></p><ul class="small">${links}</ul>` : ""}<p class="muted small">Just for fun. No story spoilers.</p><button type="button" class="btn">Take it again</button></div></div>`;
      out.querySelector("button").addEventListener("click", again);
      track("quiz_complete", { result: top });
    });
  }

  // table of contents: highlight the section in view
  const tocLinks = [...document.querySelectorAll(".toc a")];
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { tocLinks.forEach((l) => l.classList.remove("active")); map.get(en.target.id)?.classList.add("active"); }
    }, { rootMargin: "-80px 0px -70% 0px" });
    map.forEach((_, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
  }

  // engagement: scroll depth on articles, source clicks
  const article = $(".article");
  if (article) {
    let sent = false;
    const onScroll = () => {
      if (sent) return;
      const r = article.getBoundingClientRect();
      if (r.bottom - window.innerHeight < r.height * 0.25) { sent = true; track("article_read", { slug: article.dataset.slug, category: article.dataset.category }); window.removeEventListener("scroll", onScroll); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", (e) => { const a = e.target.closest(".sources a.ext"); if (a) track("source_click", { url: a.href }); });
  }

  // search
  const results = $("#search-results");
  if (results) {
    const input = $("#sq"), status = $("#search-status");
    const base = document.querySelector('link[rel="stylesheet"][href*="assets/styles.css"]').getAttribute("href").replace(/assets\/styles\.css(\?.*)?$/, "");
    const escH = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/gta ?(6|vi)\b/g, "gta6");
    let index = null;
    const load = () => index || (index = fetch(base + "search-index.json").then((r) => r.json()));
    // production pages use root-relative links ("/"); preview builds use relative ones with explicit index.html
    const linkFor = (u) => (base.startsWith("/") ? u : base + u.replace(/^\//, "") + (u.endsWith("/") ? "index.html" : ""));
    const run = async (q) => {
      const terms = norm(q).split(/\s+/).filter((t) => t.length > 1 && t !== "gta6");
      if (!q.trim()) { status.textContent = "Type a question or a name."; results.innerHTML = ""; return; }
      const data = await load();
      const scored = data.map((d) => {
        const T = norm(d.t), D = norm(d.d), H = norm(d.h), B = norm(d.b), Q = norm(d.q);
        let s = 0;
        for (const t of terms) { s += (T.includes(t) ? 8 : 0) + (Q.includes(t) ? 5 : 0) + (H.includes(t) ? 4 : 0) + (D.includes(t) ? 3 : 0) + (B.includes(t) ? 1 : 0); if (!(T + D + H + B + Q).includes(t)) s -= 6; }
        return { d, s };
      }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
      const seen = new Set(); const top = [];
      for (const x of scored) { const key = x.d.t + x.d.u; if (!seen.has(key)) { seen.add(key); top.push(x); } if (top.length >= 20) break; }
      const hl = (s) => { let h = escH(s); for (const t of terms) h = h.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"), "<mark>$1</mark>"); return h; };
      results.innerHTML = top.map(({ d }) => `<li><p class="muted small">${escH(d.c)}</p><h2><a href="${escH(linkFor(d.u))}">${hl(d.t)}</a></h2><p>${hl(d.d)}</p></li>`).join("");
      status.textContent = top.length ? `${top.length} result${top.length > 1 ? "s" : ""} for “${q}”` : `No results for “${q}”. We only publish what we can verify, so it may not be covered yet. Ask us on the contact page.`;
      track("search", { search_term: q, results: top.length });
    };
    const q = new URLSearchParams(location.search).get("q") || "";
    input.value = q; run(q);
    $(".search-page-form").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; history.replaceState(null, "", "?q=" + encodeURIComponent(v)); run(v); });
  }

  // contact form: posts to a configured form endpoint, otherwise opens the visitor's mail app
  const form = $("#contact-form");
  if (form) {
    const st = $(".form-status", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      st.className = "form-status";
      const fd = new FormData(form);
      if (fd.get("website")) return; // honeypot
      const msg = String(fd.get("message") || "").trim();
      const email = String(fd.get("email") || "").trim();
      if (msg.length < 10) { st.textContent = "Please write a message of at least 10 characters."; st.classList.add("err"); $("#cf-msg").focus(); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { st.textContent = "That email address doesn't look right."; st.classList.add("err"); $("#cf-email").focus(); return; }
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        try {
          const r = await fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
          if (!r.ok) throw new Error(String(r.status));
          form.reset(); st.textContent = "Thanks, your message was sent."; st.classList.add("ok"); track("contact_submit", { topic: fd.get("topic") });
        } catch { st.textContent = "Sorry, sending failed. Please try again in a moment."; st.classList.add("err"); }
      } else {
        const body = `Topic: ${fd.get("topic")}\nPage: ${fd.get("page") || "-"}\nName: ${fd.get("name") || "-"}\nReply-to: ${email || "-"}\n\n${msg}`;
        location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent("[Neon Atlas] " + fd.get("topic"))}&body=${encodeURIComponent(body)}`;
        st.textContent = "Your email app should open with the message ready to send."; st.classList.add("ok");
      }
    });
  }
})();
