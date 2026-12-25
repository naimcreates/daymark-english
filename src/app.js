function startDaymark(COURSE, loadTrack) {
  "use strict";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const { days, units, tracks, guides } = COURSE;
  const pad = (n) => String(n).padStart(2, "0"),
    esc = (s) =>
      String(s ?? "").replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
      );
  function icon(n, k = 20) {
    return (
      '<svg class="icon" aria-hidden="true" width="' +
      k +
      '" height="' +
      k +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
      ICONS[n] +
      "</svg>"
    );
  }
  function act(label, id, klass = "btn", ic = "", extra = "") {
    return (
      '<button type="button" class="' +
      klass +
      '" data-action="' +
      id +
      '" ' +
      extra +
      ">" +
      (ic ? icon(ic, 18) : "") +
      label +
      "</button>"
    );
  }
  function a(label, path, klass = "btn", ic = "") {
    return '<a href="#' + path + '" class="' + klass + '">' + (ic ? icon(ic, 18) : "") + label + "</a>";
  }
  function ib(n, id, label, extra = "") {
    return act("", id, "ibtn " + extra, n, 'title="' + label + '" aria-label="' + label + '"');
  }
  const bn = (t) => '<span lang="bn">' + esc(t) + "</span>";
  const art = (i) => '<span class="art art' + i + '" aria-hidden="true"></span>';
  const line = (p) => '<div class="bar"><i style="width:' + Math.min(100, p) + '%"></i></div>';
  const profile = COURSE.learner;
  const key = profile.storage,
    blank = () => ({
      v: 1,
      current: 1,
      steps: {},
      history: {},
      saved: {},
      again: {},
      known: {},
      notes: {},
      essays: {},
      tests: {},
      answers: {},
      heard: {},
      resume: {},
      goal: 45,
      revised: {},
      start: "",
      marks: {},
      guideNotes: {},
    });
  let db = blank(),
    hasStorage = true;
  try {
    const val = localStorage.getItem(key);
    if (val) db = { ...db, ...JSON.parse(val) };
  } catch {
    hasStorage = false;
  }
  let toastTimer;
  function toast(t) {
    let node = $("#toast");
    node.textContent = t;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 3000);
  }
  function store() {
    try {
      localStorage.setItem(key, JSON.stringify(db));
      hasStorage = true;
    } catch {
      hasStorage = false;
      toast("Storage unavailable. Export a backup before leaving.");
    }
  }
  function dateKey(d = new Date()) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function plusDays(k, n) {
    const d = new Date(k + "T12:00:00");
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }
  function active() {
    let now = dateKey(),
      fresh = !db.history[now];
    if (!db.start) db.start = now;
    db.history[now] = true;
    store();
    if (fresh && $(".streak b")) $(".streak b").textContent = streak();
  }
  function streak() {
    let cur = dateKey(),
      count = 0;
    if (!db.history[cur]) cur = plusDays(cur, -1);
    while (db.history[cur] && count < 10000) {
      count++;
      cur = plusDays(cur, -1);
    }
    return count;
  }
  const dailySteps = ["Recall", "Learn", "Speak", "Write", "Check"],
    reviewSteps = ["Listen", "Read", "Build", "Speak", "Write", "Score"];
  const stepNames = (d) => (d % 6 ? dailySteps : reviewSteps);
  const steps = (d) => stepNames(d).filter((_, i) => db.steps[d]?.[i]).length;
  const done = (d) => steps(d) === stepNames(d).length;
  const count = () => days.slice(1).filter((l) => done(l.day)).length;
  const nextDay = () => days.slice(1).find((l) => !done(l.day))?.day || 90;
  const currentDay = () => (done(db.current) ? nextDay() : db.current);
  const nextStep = (d) =>
    Math.max(
      0,
      stepNames(d).findIndex((_, i) => !db.steps[d]?.[i]),
    );
  const where = (d) => "lesson/" + d + "/" + (done(d) ? 0 : (db.resume[d] ?? nextStep(d)));
  const reviews = days.filter((l) => l && l.day % 6 === 0);
  const nouns = days
    .filter((l) => l?.decks)
    .flatMap((l) => l.decks[0].map(([en, bn], j) => ({ en, bn, id: l.day + "-" + j, d: l.day })));
  const guidelabels = [
    "দৈনিক রুটিন",
    "প্রথম চেষ্টার নমুনা",
    "শোনার কৌশল",
    "অক্ষর ও বানান",
    "শব্দ পড়া",
    "উচ্চারণ",
    "বাক্য গঠন",
    "সর্বনামের ব্যবহার",
    "প্রশ্ন করা",
    "কাল ও ক্রিয়া",
    "ছোট শব্দের ব্যবহার",
    "সংযোগকারী শব্দ",
    "ঘড়ি ও তারিখ",
    "ক্রিয়ার রূপ",
    "ক্রিয়ার রূপ",
    "সংক্ষিপ্ত রূপ",
    "কথা চালিয়ে যাওয়া",
    "বানান",
    "ভুল সংশোধন",
    "অনুচ্ছেদ লেখা",
    "বাক্যাংশ",
    "নম্বর অনুযায়ী করণীয়",
    "নিজের অগ্রগতি",
  ];
  const months = ["Everyday English", "Stories & plans", "Express your ideas"];
  const modes = ["Vocabulary", "Speaking", "Listening", "Writing"];
  const words = (s) =>
    (
      String(s || "")
        .trim()
        .match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g) || []
    ).length;
  const wordDay = (d) => (d % 6 ? d : d - 1);
  const unitOf = (d) => Math.floor((d - 1) / 6);
  let route = "",
    params = [],
    view = $("#view"),
    modal = $("#modal"),
    flash = null,
    clock = null,
    mic = null,
    clipUrl = "",
    ownTimer = null,
    recordEpoch = 0;
  const nav1 = [
    ["home", "house", "Overview"],
    ["lessons", "book-open", "My lessons"],
    ["practice", "target", "Practice"],
    ["progress", "chart-no-axes-column", "Progress"],
  ];
  const nav2 = [
    ["words", "book-a", "Word bank"],
    ["journal", "notebook-pen", "My notebook"],
    ["guides", "library-big", "Study guides"],
  ];
  const navActive = () =>
    ({
      lesson: "lessons",
      speak: "practice",
      write: "practice",
      listen: "practice",
      cards: "practice",
      guide: "guides",
    })[route] || route;
  function navHTML(n) {
    return n
      .map(
        ([url, i, t]) =>
          '<a class="navitem ' +
          (navActive() === url ? "selected" : "") +
          '" href="#' +
          url +
          '" ' +
          (navActive() === url ? 'aria-current="page"' : "") +
          ">" +
          icon(i, 21) +
          t +
          "</a>",
      )
      .join("");
  }
  function shell() {
    const now = new Date(),
      label = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    const title =
      route === "home"
        ? (now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening") +
          ", " +
          esc(profile.name) +
          "!"
        : [...nav1, ...nav2].find((x) => x[0] === navActive())?.[2] || "Your settings";
    $("#rail").innerHTML =
      '<a class="brand" href="#home"><img src="assets/mark.svg" alt="" width="40" height="40">Daymark</a><nav><div class="navtitle">Learning</div>' +
      navHTML(nav1) +
      '<div class="navtitle resources">Resources</div>' +
      navHTML(nav2) +
      '</nav><div class="railbottom">' +
      ('<a class="navitem" href="#book" data-book download="' +
        esc(profile.book) +
        '">' +
        icon("file-down", 20) +
        "Download book</a>") +
      '<div class="account"><span class="avatar">' +
      esc(profile.initial) +
      "</span><span><b>" +
      esc(profile.name) +
      "</b><small>Beginner</small></span>" +
      ib("settings", "settings", "Settings and backup") +
      "</div></div>";
    $("#header").innerHTML =
      ib("menu", "menu", "Navigation", "menubtn") +
      '<div class="titles"><h1>' +
      title +
      '</h1><div class="subline">' +
      label +
      '</div></div><div class="headtools">' +
      act(
        "<span>Search</span><kbd>/</kbd>",
        "search",
        "searchbtn",
        "search",
        'aria-label="Search all course content"',
      ) +
      '<a class="streak" href="#progress" title="Study streak">' +
      icon("flame", 20) +
      "<b>" +
      streak() +
      "</b><span> day streak</span></a></div>";
    document.title = title + " · Daymark";
  }
  function goto(h) {
    if (location.hash === "#" + h) render();
    else location.hash = h;
  }
  function menu(close = false) {
    document.body.classList.toggle("drawer", !close && !document.body.classList.contains("drawer"));
  }
  function clean() {
    recordEpoch++;
    stopClock();
    stopMic(true);
    if (clipUrl) {
      URL.revokeObjectURL(clipUrl);
      clipUrl = "";
    }
    $$("audio").forEach((x) => x.pause());
  }
  function render() {
    clean();
    if (modal.open) modal.close();
    menu(true);
    flash = null;
    const p = location.hash.slice(1).split("/");
    route = p.shift() || "home";
    params = p;
    const d = Number(p[0]) || currentDay();
    if (!days[d] && ["lesson", "write", "speak", "cards", "listen"].includes(route)) {
      goto("home");
      return;
    }
    let fn = {
      home: home,
      lessons: plan,
      lesson: () => lesson(d, +p[1] || 0),
      practice: practice,
      words: wordbank,
      progress: stats,
      journal: journal,
      guides: guidesHome,
      guide: () => guide(p[0]),
      listen: () => listen(d),
      cards: () => flashStart(d, p[1]),
      write: () => write(d),
      speak: () => speak(d),
      settings: settings,
    }[route];
    if (
      typeof fn !== "function" ||
      !Object.hasOwn(
        {
          home: 1,
          lessons: 1,
          lesson: 1,
          practice: 1,
          words: 1,
          progress: 1,
          journal: 1,
          guides: 1,
          guide: 1,
          listen: 1,
          cards: 1,
          write: 1,
          speak: 1,
          settings: 1,
        },
        route,
      )
    ) {
      route = "home";
      fn = home;
    }
    shell();
    view.innerHTML = fn();
    if (!hasStorage)
      view.insertAdjacentHTML(
        "afterbegin",
        '<p class="notice">Browser storage is disabled. Export a backup before leaving.</p>',
      );
    window.scrollTo(0, 0);
    initControls();
    $("#main").focus({ preventScroll: true });
  }
  function daysOf(u) {
    return days.slice(u * 6 + 1, u * 6 + 7);
  }
  function practiceGrid(d) {
    const l = days[d],
      wd = wordDay(d),
      track = units[l.unit].track;
    const desc = ["5 words", l.secs + " sec", "Track " + pad(track), "1 prompt"];
    const paths = ["cards/" + wd, "speak/" + d, "listen/" + d, "write/" + d];
    return (
      '<div class="grid4">' +
      modes
        .map(
          (m, i) =>
            '<a class="pbox p' +
            i +
            '" href="#' +
            paths[i] +
            '">' +
            art(i) +
            "<strong>" +
            m +
            "</strong><small>" +
            desc[i] +
            "</small></a>",
        )
        .join("") +
      "</div>"
    );
  }
  function week() {
    let today = dateKey(),
      k = (new Date().getDay() + 6) % 7;
    return (
      '<div class="week">' +
      Array.from({ length: 7 }, (_, i) => {
        let day = plusDays(today, i - k);
        return (
          '<div class="' +
          (k === i ? "now " : "") +
          (db.history[day] ? "studied" : "") +
          '" title="' +
          day +
          '"><span>' +
          "MTWTFSS"[i] +
          "</span><i>" +
          (db.history[day] ? icon("check", 15) : Number(day.slice(8))) +
          "</i></div>"
        );
      }).join("") +
      "</div>"
    );
  }
  function planTasks(d) {
    const l = days[d],
      rev = !l.decks,
      titles = rev
        ? [
            "Listen to the track",
            "Read the passage",
            "Build sentences",
            "Speak out loud",
            "Write a response",
            "Score your work",
          ]
        : ["Recall & warm up", "Learn new words", "Speak out loud", "Writing practice", "Check your answers"];
    let times = rev ? [5, 5, 5, 10, 15, 5] : [5, 10, 15, 10, 5];
    if (db.goal === 15 && !rev) times = [2, 3, 5, 3, 2];
    return (
      '<div class="panel checklist"><div class="between"><h2>Today’s plan</h2><span class="quiet">' +
      steps(d) +
      " / " +
      titles.length +
      '</span></div><div class="tasks">' +
      titles
        .map(
          (t, i) =>
            '<a class="planrow ' +
            (db.steps[d]?.[i] ? "complete" : "") +
            '" href="#lesson/' +
            d +
            "/" +
            i +
            '"><span class="tick">' +
            (db.steps[d]?.[i] ? icon("check", 15) : "") +
            "</span><span>" +
            t +
            "</span><small>" +
            times[i] +
            " min</small></a>",
        )
        .join("") +
      "</div></div>"
    );
  }
  function hero(d) {
    const l = days[d],
      rev = !l.decks,
      btn =
        count() === 90
          ? "Review lesson"
          : (steps(d) || db.resume[d] != null ? "Continue" : "Start") + (rev ? " review" : " lesson");
    return (
      '<section class="hero"><img class="heroPic" src="assets/hello.png" alt=""><div class="heroText"><div class="herotop"><span class="daychip">Day ' +
      pad(d) +
      "</span><span>Unit " +
      (l.unit + 1) +
      " · " +
      (rev ? "Review" : units[l.unit].title) +
      '</span></div><h2 class="' +
      (l.name.length > 19 ? "long" : "") +
      '">' +
      esc(l.name) +
      '</h2><p lang="bn">' +
      esc(l.goal) +
      '</p><div class="heroFoot">' +
      a(btn, where(d), "btn primary", "play") +
      '<span class="withicon">' +
      icon("clock-3", 17) +
      (rev ? 45 : db.goal) +
      " min</span></div></div></section>"
    );
  }
  function home() {
    const d = currentDay(),
      l = days[d],
      total = count(),
      pct = Math.round((total / 90) * 100);
    return (
      '<div class="dashboard"><div class="dashMain">' +
      hero(d) +
      '<section><div class="between sectionTitle"><h2>Quick practice</h2>' +
      a("View all", "practice", "textlink") +
      "</div>" +
      practiceGrid(d) +
      '</section><section class="unitpeek"><div class="between sectionTitle"><h2>Current unit</h2>' +
      a("All lessons", "lessons", "textlink") +
      "</div>" +
      unitCard(l.unit, true) +
      '</section></div><div class="dashSide"><section class="panel summary"><div class="between"><h2>Your progress</h2>' +
      ('<a class="chartbtn" href="#progress" aria-label="Your progress details">' +
        icon("chart-no-axes-combined", 20) +
        "</a>") +
      '</div><div class="between bigstat"><span><b>' +
      total +
      "</b> / 90 days</span><strong>" +
      pct +
      "%</strong></div>" +
      line(pct) +
      '<div class="subhead">This week</div>' +
      week() +
      "</section>" +
      planTasks(d) +
      '<a href="#guide/first" class="sideguide">' +
      icon("book-open-text", 24) +
      "<div><b>First time here?</b><small>Start with the basics</small></div></a></div></div>"
    );
  }
  function unitCard(u, compact = false) {
    let list = daysOf(u),
      ct = list.filter((x) => done(x.day)).length;
    const cells = list
      .map(
        (x) =>
          '<a class="daycell ' +
          (done(x.day) ? "finished" : x.day === currentDay() ? "chosen" : "") +
          '" href="#' +
          where(x.day) +
          '"><div class="withicon">' +
          (done(x.day) ? icon("circle-check", 18) : icon(x.day % 6 ? "book-open" : "clipboard-check", 18)) +
          "<small>Day " +
          pad(x.day) +
          (x.decks ? "" : " · Review") +
          "</small></div><b>" +
          esc(x.name) +
          "</b></a>",
      )
      .join("");
    let head =
      '<div class="unitlabel"><div class="uicon">' +
      icon("book-open", 22) +
      "</div><div><small>Unit " +
      pad(u + 1) +
      "</small><h3>" +
      esc(units[u].title) +
      '</h3></div><span class="unitcount">' +
      ct +
      " / 6 days</span></div>";
    return compact
      ? '<div class="panel miniu">' + head + '<div class="daycells">' + cells + "</div></div>"
      : '<details class="panel fold" ' +
          (unitOf(currentDay()) === u ? "open" : "") +
          "><summary>" +
          head +
          icon("chevron-down", 18) +
          '</summary><div class="daycells">' +
          cells +
          "</div></details>";
  }
  function header(eyebrow, title, desc = "") {
    return (
      '<div class="pageintro"><div class="eyebrow">' +
      eyebrow +
      "</div><h2>" +
      esc(title) +
      "</h2>" +
      (desc ? '<p lang="bn">' + esc(desc) + "</p>" : "") +
      "</div>"
    );
  }
  function titleWith(t, desc, right = "") {
    return (
      '<div class="between subtop"><div><h2>' +
      esc(t) +
      '</h2><p class="muted" lang="bn">' +
      esc(desc) +
      "</p></div>" +
      right +
      "</div>"
    );
  }
  function plan() {
    let m = Number(params[0]) || Math.ceil(currentDay() / 30);
    if (m < 1 || m > 3 || !Number.isInteger(m)) m = 1;
    return (
      titleWith(
        "Your 90-day course",
        "প্রতি ছয় দিনে পাঁচটি নতুন পাঠ ও একটি পরীক্ষা।",
        a("Resume", where(currentDay()), "btn primary", "play"),
      ) +
      '<div class="seg months">' +
      months.map((n, i) => a("Month " + (i + 1), "lessons/" + (i + 1), m === i + 1 ? "on" : "")).join("") +
      '</div><div class="between sectionTitle"><h2>' +
      months[m - 1] +
      "</h2><small>Days " +
      pad((m - 1) * 30 + 1) +
      "–" +
      m * 30 +
      '</small></div><div class="stack">' +
      Array.from({ length: 5 }, (_, i) => unitCard(5 * (m - 1) + i)).join("") +
      "</div>"
    );
  }
  function savedField(label, prop, k, ph, large = "", val = null) {
    return (
      '<label class="field"><span>' +
      esc(label) +
      '</span><textarea class="' +
      large +
      '" data-prop="' +
      prop +
      '" data-id="' +
      k +
      '" placeholder="' +
      esc(ph) +
      '" spellcheck="true" lang="en" maxlength="16000">' +
      esc(val ?? db[prop][k] ?? "") +
      "</textarea></label>"
    );
  }
  function drop(name, body, kind = "") {
    return (
      '<details class="reveal ' +
      kind +
      '"><summary>' +
      esc(name) +
      icon("chevron-down", 18) +
      '</summary><div class="revealbody">' +
      body +
      "</div></details>"
    );
  }
  function example(s) {
    return esc(s).replaceAll(" / ", "<br>");
  }
  function pill(t) {
    return '<span class="tag">' + esc(t) + "</span>";
  }
  function goSelect(d, mode, skip = false) {
    return (
      '<select id="chooseDay" aria-label="Select a day" data-mode="' +
      mode +
      '">' +
      days
        .slice(1)
        .filter((x) => !skip || x.decks)
        .map(
          (x) =>
            '<option value="' +
            x.day +
            '" ' +
            (x.day === d ? "selected" : "") +
            ">Day " +
            pad(x.day) +
            " · " +
            esc(x.name) +
            "</option>",
        )
        .join("") +
      "</select>"
    );
  }
  function secTop(d, mode, skip = false) {
    return (
      '<div class="between practiceTitle">' +
      a("Practice", "practice", "textlink", "target") +
      goSelect(d, mode, skip) +
      "</div>"
    );
  }
  function tip(t, label = "") {
    return (
      '<div class="tip">' +
      icon("lightbulb", 21) +
      "<div>" +
      (label ? "<b>" + esc(label) + "</b> " : "") +
      bn(t) +
      "</div></div>"
    );
  }
  function wordRow(w, showDay = false) {
    return (
      '<div class="wordrow"><b>' +
      esc(w.en) +
      "</b>" +
      bn(w.bn) +
      (showDay ? a("Day " + pad(w.d), "lesson/" + w.d + "/1", "wordref") : "") +
      ib(
        "bookmark",
        "bookmark:" + w.id,
        db.saved[w.id] ? "Unsave word" : "Save word",
        db.saved[w.id] ? "marked" : "",
      ) +
      "</div>"
    );
  }
  function normalContent(d, i) {
    const l = days[d],
      n = d + "-",
      v = l.decks;
    if (i === 0) {
      const prev = [...new Set([1, 3, 7].map((x) => wordDay(d - x)).filter((x) => x > 0))];
      return (
        "<h3>" +
        (d === 1 ? "Your first attempt" : "Recall & warm up") +
        "</h3>" +
        (d === 1
          ? '<p lang="bn">বই বন্ধ রেখে প্রথমে শুধু নিজের নাম বলো। তারপর কোথা থেকে এসেছ ও কী পড়ো বলার চেষ্টা করো। এখন যতটুকু পারো লিখে রাখো। পরে এই লেখা দিয়ে অগ্রগতি মাপবে।</p>' +
            drop(
              "Need a starting point?",
              "<b>" + esc(profile.en) + '</b><p lang="bn">' + esc(profile.bn) + "</p>",
            ) +
            savedField("My first introduction", "notes", d, "Hi, I’m …") +
            a("Letters and spelling", "guide/abc", "textlink", "book-a")
          : '<p lang="bn">আগের প্রতিটি পাঠ থেকে দুটো শব্দ মনে করো। ইংরেজিতে বলে নিচে মিলিয়ে নাও। তারপর যেকোনো একটি শব্দ দিয়ে নতুন বাক্য বানাও।</p>' +
            prev
              .map((k) =>
                drop(
                  "Day " + pad(k) + "  ·  " + days[k].name,
                  days[k].decks[0]
                    .map(([a, b]) => "<p><b>" + esc(a) + "</b> &nbsp; " + bn(b) + "</p>")
                    .join(""),
                ),
              )
              .join("") +
            savedField("My sentence", "notes", d, "Write a sentence from memory…")) +
        '<p class="small muted" lang="bn">এখানে যা লিখবে তা নিজের নোটবুকে থাকবে।</p>'
      );
    }
    if (i === 1)
      return (
        '<h3>How it works</h3><div class="rule" lang="bn">' +
        esc(l.rule) +
        '</div><div class="between subrow"><h3>Five words & phrases</h3>' +
        a("Flashcards", "cards/" + d, "textlink", "layers") +
        '</div><div class="wordlist">' +
        nouns
          .filter((x) => x.d === d)
          .map((w) => wordRow(w))
          .join("") +
        '</div><p lang="bn" class="small muted">বুকমার্ক চিহ্নে চাপ দিলে শব্দটি Word bank-এর Saved অংশে থাকবে।</p>'
      );
    if (i === 2) return speakingBox(d);
    if (i === 3)
      return (
        '<h3>Build three sentences</h3><p lang="bn">আগে নিজে লিখে দেখো। পরের ধাপে সঠিক উত্তর মিলিয়ে নিতে পারবে।</p>' +
        v[2]
          .map(
            ([ans, q], j) =>
              '<div class="drill"><b>' +
              ["শব্দগুলো সাজাও", "ভুলটি ঠিক করো", "ইংরেজিতে লেখো"][j] +
              "</b><p>" +
              esc(q) +
              "</p>" +
              inputAnswer(n + j, "Your answer") +
              "</div>",
          )
          .join("") +
        writingBox(d)
      );
    if (i === 4)
      return (
        '<h3>Review your work</h3><p lang="bn">তোমার উত্তর আর নমুনার শব্দ মেলানো হয়েছে। একই অর্থের অন্য সঠিক বাক্যও হতে পারে।</p>' +
        v[2].map(([ans, q], j) => comparison(q, db.answers[n + j], ans)).join("") +
        compareEssay(d) +
        tip(l.edit) +
        savedField("One correction to remember", "revised", d, "I wrote …  /  A better sentence is …") +
        "<div>" +
        a("Edit answers", "lesson/" + d + "/3", "textlink", "square-pen") +
        "</div>"
      );
  }
  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[.,:;!?“”"–—]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function comparison(q, r, k) {
    const exact = norm(k) === norm(r);
    return (
      '<div class="compare"><div class="between"><b>' +
      esc(q) +
      '</b><span class="' +
      (exact ? "good" : "muted") +
      '">' +
      (exact ? "Matches" : "Compare") +
      '</span></div><p><span class="muted">Yours</span> &nbsp; ' +
      esc(r || "—") +
      '</p><p><span class="good">Model</span> &nbsp; ' +
      esc(k) +
      "</p></div>"
    );
  }
  function inputAnswer(k, label) {
    return (
      '<input aria-label="' +
      esc(label) +
      '" data-prop="answers" data-id="' +
      k +
      '" value="' +
      esc(db.answers[k] || "") +
      '" placeholder="' +
      esc(label) +
      '" autocomplete="off" maxlength="700">'
    );
  }
  function compareEssay(d) {
    return (
      '<h3>Your writing</h3><div class="quote">' +
      esc(db.essays[d] || "No draft yet.") +
      '</div><h4>One possible answer</h4><div class="model">' +
      example(days[d].sample) +
      "</div>"
    );
  }
  function writingBox(d, solo = false) {
    return (
      '<div class="writer"><div class="between"><h3>Writing prompt</h3>' +
      pill("Day " + pad(d)) +
      '</div><p lang="bn">' +
      esc(days[d].write) +
      "</p>" +
      savedField("Your draft", "essays", d, "Write in English here…", "big") +
      '<div class="between"><small id="count">' +
      words(db.essays[d]) +
      ' words</small><small class="savedmsg">' +
      (db.essays[d] ? "Saved on this browser" : "Auto-save on this browser") +
      "</small></div></div>" +
      (solo
        ? '<div class="row">' +
          act("Check my draft", "checkdraft", "btn primary", "check") +
          (route === "journal" ? "" : a("My notebook", "journal/" + d, "btn", "notebook-pen")) +
          '</div><div id="feedback"></div>' +
          drop("Show model answer", example(days[d].sample))
        : "")
    );
  }
  function draftHints(d) {
    const txt = (db.essays[d] || "").trim();
    if (!txt) return toast("Write a few words first.");
    let h = [];
    if (!/[a-zA-Z]/.test(txt)) h.push("ইংরেজিতে লেখার চেষ্টা করো।");
    if (/(^|[.?!]\s+)[a-z]/.test(txt)) h.push("বাক্যের প্রথম শব্দ বড় হাতের অক্ষর দিয়ে শুরু করো।");
    if (/\bi\b/.test(txt)) h.push("নিজেকে বোঝাতে বড় হাতের I লিখবে।");
    if (!/[.!?]$/.test(txt)) h.push("শেষে উপযুক্ত বিরামচিহ্ন দাও।");
    if (/\b(i is|i are|he are|she are|we is|they is|you is)\b/i.test(txt))
      h.push("I am, he বা she হলে is, we, you, they হলে are ব্যবহার করো।");
    if (
      /\b(did|didn't|didn’t) (?:you |he |she |we |they )?(went|took|saw|ate|called|wrote|found|bought)\b/i.test(
        txt,
      )
    )
      h.push("did-এর পর কাজের মূল রূপ লাগবে। যেমন Did you go?");
    if (/\b(a|the|is|am|we|you|of|by|to)\s+\1\b/i.test(txt)) h.push("একই শব্দ পরপর দুবার এসেছে কি না দেখো।");
    const issues = h.length
      ? h
      : ["এই কয়েকটি নিয়মে ভুল ধরা পড়েনি। নমুনার সঙ্গে ভাব, সময় ও গঠন মিলিয়ে নাও।"];
    $("#feedback").innerHTML =
      '<div class="rule"><b>Basic checks · ' +
      words(txt) +
      " words</b>" +
      issues.map((t) => '<p lang="bn">' + esc(t) + "</p>").join("") +
      "<small>Checks a few common patterns only.</small></div>";
  }
  function sampleConversation(d) {
    const l = days[d];
    if (!l.decks) return "";
    return (
      '<div class="between"><h3>Conversation</h3>' +
      act("Hide English", "hideEN", "textlink", "eye-off") +
      '</div><div class="dialogue">' +
      l.decks[1]
        .map(
          ([en, b], j) =>
            '<div class="turn"><i>' +
            (d === 5 ? "ABCB" : "ABAB")[j] +
            '</i><div><b class="phrase">' +
            esc(en) +
            "</b>" +
            bn(b) +
            "</div></div>",
        )
        .join("") +
      "</div>" +
      tip(l.tip)
    );
  }
  function speakingBox(d) {
    const l = days[d];
    return (
      sampleConversation(d) +
      '<div class="speakpanel"><div class="between"><h3>Speak on your own</h3>' +
      pill(l.secs + " sec") +
      '</div><p lang="bn">' +
      esc(l.speak) +
      "</p>" +
      drop("Sentence starter", esc(l.starter)) +
      '<div class="record"><div class="timer" data-limit="' +
      l.secs +
      '">' +
      timeString(l.secs) +
      '</div><div class="row">' +
      act("Start timer", "time", "btn", "timer") +
      act("Record", "record", "btn primary", "mic") +
      ib("rotate-ccw", "resetclock", "Reset timer") +
      '</div></div><p class="muted small" id="recStatus" lang="bn">চাইলে মাইক্রোফোন দিয়ে রেকর্ড করে শুনতে পারো। পাতা ছাড়ার আগে অডিওটি ডাউনলোড করে নাও। কণ্ঠ এই ডিভাইসেই থাকে।</p><div id="clip"></div></div>'
    );
  }
  function timeString(n) {
    return pad(Math.floor(n / 60)) + ":" + pad(n % 60);
  }
  function stopClock() {
    clearInterval(ownTimer);
    ownTimer = null;
    clock = null;
  }
  function resetTimer() {
    stopClock();
    const el = $(".timer");
    if (!el) return;
    el.textContent = timeString(+el.dataset.limit);
    el.classList.remove("red");
    const b = $('[data-action="time"]');
    if (b) b.innerHTML = icon("timer", 18) + "Start timer";
  }
  function startTimer() {
    const timer = $(".timer"),
      button = $('[data-action="time"]');
    if (ownTimer) {
      resetTimer();
      return;
    }
    let end = Date.now() + Number(timer.dataset.limit) * 1000;
    button.innerHTML = icon("square", 16) + "Stop timer";
    ownTimer = setInterval(() => {
      const n = Math.max(Math.ceil((end - Date.now()) / 1000), 0);
      timer.textContent = timeString(n);
      if (n === 0) {
        timer.classList.add("red");
        stopClock();
        active();
        button.innerHTML = icon("timer", 18) + "Try again";
        if (mic) stopMic(false);
        toast("Time’s up. Check your speaking prompt.");
      }
    }, 160);
  }
  function stopMic(discard = false) {
    if (!mic) return;
    const take = mic;
    take.discard = discard;
    if (take.rec.state !== "inactive") take.rec.stop();
    take.stream.getTracks().forEach((t) => t.stop());
    mic = null;
    if (!discard) {
      resetTimer();
      active();
    }
  }
  async function record() {
    if (mic) {
      stopMic();
      return;
    }
    const btn = $("[data-action=record]"),
      msg = $("#recStatus");
    let epoch = ++recordEpoch,
      stream;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Error();
      btn.disabled = true;
      msg.textContent = "মাইক্রোফোনের অনুমতি দিলে রেকর্ড শুরু হবে।";
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (epoch !== recordEpoch) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = new MediaRecorder(stream),
        take = { rec, stream, discard: false },
        parts = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (mic === take) mic = null;
        if (take.discard || epoch !== recordEpoch) return;
        btn.innerHTML = icon("mic", 18) + "Record again";
        msg.textContent = "শুনে দেখো কোন শব্দে আটকে গিয়েছিলে। প্রয়োজনে আবার বলো।";
        const blob = new Blob(parts, { type: rec.mimeType || "audio/webm" });
        if (!blob.size) {
          msg.textContent = "রেকর্ডিং পাওয়া যায়নি। আবার চেষ্টা করো।";
          return;
        }
        if (clipUrl) URL.revokeObjectURL(clipUrl);
        clipUrl = URL.createObjectURL(blob);
        $("#clip").innerHTML =
          '<audio controls src="' +
          clipUrl +
          '"></audio><a class="textlink" href="' +
          clipUrl +
          '" download="My-English-Day-' +
          (Number(params[0]) || currentDay()) +
          "." +
          (blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm") +
          '">' +
          icon("download", 16) +
          " Save recording</a>";
      };
      rec.start();
      mic = take;
      resetTimer();
      startTimer();
      msg.textContent = "রেকর্ড হচ্ছে। শেষ হলে Stop চাপো।";
      btn.innerHTML = icon("square", 15) + "Stop";
      $("#clip").innerHTML = "";
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      msg.textContent = "মাইক্রোফোন চালু হয়নি। অনুমতি দিয়ে আবার চেষ্টা করো, অথবা টাইমার দিয়ে নিজে বলো।";
    } finally {
      btn.disabled = false;
    }
  }
  function trackBox(d, quiz = false) {
    const u = units[unitOf(d)],
      t = tracks[u.track - 1];
    return (
      '<div class="track"><div class="between"><div><div class="eyebrow">Track ' +
      pad(u.track) +
      "</div><h3>" +
      esc(t.title) +
      "</h3></div>" +
      art(2) +
      '</div><p lang="bn">' +
      esc(u.q) +
      '</p><audio class="trackAudio" data-track="' +
      u.track +
      '" preload="metadata" controls ></audio><div class="between"><div class="speeds">' +
      [0.8, 1, 1.15].map((n) => act(n + "×", "rate:" + n, "speed " + (n === 1 ? "chosen" : ""))).join("") +
      "</div>" +
      act("Repeat", "replay", "textlink", "rotate-ccw") +
      "</div></div>" +
      (quiz
        ? savedField("Your two answers", "answers", d + "-audio", "Answer in English or Bangla…")
        : drop(
            "English transcript & বাংলা",
            t.lines.map((l) => "<p><b>" + esc(l) + "</b></p>").join("") + '<p lang="bn">' + esc(t.bn) + "</p>",
          ) +
          drop("Check your answer", esc(u.answer)) +
          tip(u.extra, "Try it yourself"))
    );
  }
  function reviewContent(d, i) {
    const l = days[d],
      u = units[l.unit],
      t = tracks[u.track - 1];
    if (i === 0) return trackBox(d, true) + drop("অডিও না চললে একবার পড়ে ঢেকে রাখো", esc(t.lines.join(" ")));
    if (i === 1)
      return (
        '<h3>Read the passage</h3><p class="passage">' +
        esc(l.passage) +
        "</p>" +
        l.questions
          .map(
            (q, j) =>
              '<div class="drill"><b>' +
              esc(q) +
              "</b>" +
              inputAnswer(d + "-read" + j, "Your answer") +
              "</div>",
          )
          .join("")
      );
    if (i === 2)
      return (
        "<h3>Sentence check</h3>" +
        l.build
          .map(
            ([ans, q], j) =>
              '<div class="drill"><b>' +
              ["ভুলটি ঠিক করো", "ইংরেজিতে লেখো"][j] +
              "</b><p>" +
              esc(q) +
              "</p>" +
              inputAnswer(d + "-build" + j, "Your answer") +
              "</div>",
          )
          .join("")
      );
    if (i === 3) return speakingBox(d);
    if (i === 4) return writingBox(d);
    const model = [
      comparison(u.q, db.answers[d + "-audio"], u.answer) +
        drop("Transcript & বাংলা", esc(t.lines.join(" ")) + '<p lang="bn">' + esc(t.bn) + "</p>"),
      l.questions.map((q, j) => comparison(q, db.answers[d + "-read" + j], l.solutions[j])).join(""),
      l.build.map(([ans, q], j) => comparison(q, db.answers[d + "-build" + j], ans)).join(""),
      '<p lang="bn">নিজের ভাষায় কাজটি শেষ করলে ১। স্পষ্ট করে ' + esc(l.need) + " জানালে আরও ১।</p>",
      compareEssay(d) +
        '<p lang="bn">প্রয়োজনীয় তথ্য দিলে ১। সময় অনুযায়ী ক্রিয়া, বড় হাতের অক্ষর ও বিরামচিহ্ন বেশির ভাগ ঠিক থাকলে আরও ১।</p>',
    ];
    return (
      '<h3>Score your review</h3><p lang="bn">প্রথম তিনটি অংশে প্রতিটি সঠিক উত্তরে ১। নিজের ভাষায় অর্থ ঠিক থাকলেও নম্বর দাও। প্রতিটি অংশে ০, ১ অথবা ২ বেছে নাও।</p>' +
      model
        .map(
          (text, j) =>
            '<div class="scorepart"><div class="between"><h4>' +
            reviewSteps[j] +
            '</h4><div class="speeds">' +
            [0, 1, 2]
              .map((n) =>
                act(n, "score:" + d + ":" + j + ":" + n, "speed " + (db.marks[d]?.[j] === n ? "chosen" : "")),
              )
              .join("") +
            "</div></div>" +
            text +
            "</div>",
        )
        .join("") +
      '<div class="rule" id="scoreText">' +
      scoreMsg(d) +
      "</div>" +
      a("How to improve your score", "guide/scores", "textlink", "lightbulb")
    );
  }
  function scoreMsg(d) {
    const ar = db.marks[d] || {};
    return Object.keys(ar).length === 5
      ? "<b>" + Object.values(ar).reduce((a, x) => a + x, 0) + " / 10</b> · সেভ করতে নিচে Finish review চাপো।"
      : "Scored " + Object.keys(ar).length + " of 5 sections";
  }
  function lesson(d, i) {
    const l = days[d],
      stepsList = stepNames(d),
      u = units[l.unit],
      last = stepsList.length - 1;
    if (!(Number.isInteger(i) && i >= 0 && i <= last)) i = 0;
    db.resume[d] = i;
    if (!done(d)) db.current = d;
    store();
    const buttons = stepsList
      .map((t, j) =>
        a(
          (db.steps[d]?.[j] ? icon("circle-check", 17) : "<span>" + (j + 1) + "</span>") + t,
          "lesson/" + d + "/" + j,
          "step " + (i === j ? "on" : "") + (db.steps[d]?.[j] ? " complete" : ""),
        ),
      )
      .join("");
    return (
      '<div class="lessonwrap"><div class="between crumb">' +
      a(
        "Unit " + (l.unit + 1) + " · " + esc(u.title),
        "lessons/" + Math.ceil(d / 30),
        "textlink",
        "book-open",
      ) +
      goSelect(d, "lesson") +
      "</div>" +
      header("Day " + pad(d) + " · " + (l.decks ? "Lesson" : "Review"), l.name, l.goal) +
      '<div class="steps">' +
      buttons +
      "</div>" +
      '<section class="paper lessonbody">' +
      (l.decks ? normalContent(d, i) : reviewContent(d, i)) +
      '<div class="stepFoot">' +
      (i > 0 ? a("Previous", "lesson/" + d + "/" + (i - 1), "btn") : "<span></span>") +
      act(
        i === last ? (l.decks ? "Finish lesson" : "Finish review") : "Done & continue",
        "complete:" + d + ":" + i,
        "btn primary",
        "check",
      ) +
      '</div></section><p class="small center muted">Day ' +
      pad(d) +
      " · " +
      steps(d) +
      " of " +
      stepsList.length +
      " steps complete</p></div>"
    );
  }
  function mark(d, i) {
    const l = days[d],
      last = stepNames(d).length - 1;
    if (!l.decks && i === last) {
      if (Object.keys(db.marks[d] || {}).length !== 5) {
        toast("Choose a score for each of the five sections.");
        return;
      }
    }
    if (!db.steps[d]) db.steps[d] = {};
    db.steps[d][i] = true;
    db.current = d;
    db.resume[d] = i === last ? nextStep(d) : i + 1;
    active();
    if (!done(d)) {
      if (i === last) {
        toast("Finish the remaining steps to complete the day.");
        db.resume[d] = nextStep(d);
        store();
      }
      goto("lesson/" + d + "/" + db.resume[d]);
      return;
    }
    if (!l.decks) db.tests[d] = Object.values(db.marks[d]).reduce((v, x) => v + x, 0);
    db.current = nextDay();
    store();
    shell();
    const end = count() === 90;
    openDialog(
      '<div class="celebrate">' +
        icon("trophy", 50) +
        "<h2>" +
        (end ? "90 days complete!" : "Day " + pad(d) + " complete!") +
        "</h2><p>" +
        (l.decks ? "You finished all five activities." : "Your review score is " + db.tests[d] + " / 10.") +
        "</p>" +
        line((100 * count()) / 90) +
        "<p>" +
        count() +
        ' of 90 days complete</p><div class="row">' +
        a(
          end ? "See progress" : "Next lesson",
          end ? "progress" : where(db.current),
          "btn primary",
          "book-open",
        ) +
        a("Overview", "home", "btn") +
        "</div></div>",
    );
  }
  function practice() {
    const d = currentDay(),
      rep = Object.keys(db.again).length,
      saved = Object.keys(db.saved).length;
    return (
      titleWith(
        "Practice by skill",
        "দিন বদলাতে প্রতিটি অনুশীলনের ওপরের তালিকা থেকে পাঠ বেছে নাও।",
        pill("Day " + pad(d)),
      ) +
      practiceGrid(d) +
      '<div class="sectionTitle between"><h2>Review your words</h2>' +
      a("Word bank", "words", "textlink") +
      '</div><div class="split duo">' +
      [
        ["Saved words", "bookmark", saved, "saved"],
        ["Try again", "rotate-ccw", rep, "again"],
      ]
        .map(
          ([t, ic, ct, k]) =>
            '<a class="panel actionpanel" href="#' +
            (ct ? "cards/" + wordDay(d) + "/" + k : "words/" + k) +
            '">' +
            icon(ic, 24) +
            "<span><b>" +
            t +
            "</b><small>" +
            ct +
            " cards</small></span></a>",
        )
        .join("") +
      "</div>" +
      '<div class="sectionTitle between"><h2>Listening library</h2><small>12 audio tracks</small></div>' +
      trackList() +
      '<div class="sectionTitle between"><h2>Check your skills</h2><small>15 reviews</small></div><div class="linkgrid">' +
      reviews
        .map(
          (l) =>
            '<a class="shortlink" href="#' +
            where(l.day) +
            '">' +
            icon("clipboard-check") +
            "<div><b>" +
            esc(l.name) +
            "</b><small>Day " +
            pad(l.day) +
            (db.tests[l.day] != null ? " · " + db.tests[l.day] + "/10" : "") +
            "</small></div></a>",
        )
        .join("") +
      "</div>"
    );
  }
  function trackList() {
    return (
      '<div class="linkgrid">' +
      tracks
        .map(
          (x, i) =>
            '<a class="shortlink" href="#listen/' +
            (i + 1) * 6 +
            '">' +
            icon(db.heard[i + 1] ? "circle-check" : "circle-play", 24) +
            "<div><b>" +
            esc(x.title) +
            "</b><small>Track " +
            pad(i + 1) +
            "</small></div></a>",
        )
        .join("") +
      "</div>"
    );
  }
  function speak(d) {
    return (
      secTop(d, "speak") +
      '<div class="lessonwrap">' +
      header("Day " + pad(d) + " · Speaking", days[d].name, days[d].goal) +
      '<section class="paper lessonbody">' +
      speakingBox(d) +
      a("Open daily lesson", where(d), "btn", "book-open") +
      "</section></div>"
    );
  }
  function listen(d) {
    return (
      secTop(d, "listen") +
      '<div class="lessonwrap"><div class="paper lessonbody">' +
      trackBox(d) +
      '<p class="small muted" lang="bn">প্রতি ইউনিটের একটি অডিও। ১৩–১৫ নম্বর ইউনিটে আগের অডিও দিয়ে নতুন প্রশ্ন। কয়েকটি অনুশীলনে কৃত্রিম কণ্ঠ বদলাতে পারে।</p></div></div><div class="between sectionTitle"><h2>All tracks</h2></div>' +
      trackList()
    );
  }
  function write(d) {
    return (
      secTop(d, "write") +
      '<div class="lessonwrap">' +
      header("Day " + pad(d) + " · Writing", days[d].name) +
      '<div class="paper lessonbody">' +
      writingBox(d, true) +
      tip(days[d].edit || "তথ্য, ক্রিয়ার কাল ও বিরামচিহ্ন মিলিয়ে নাও।") +
      "</div></div>"
    );
  }
  function flashStart(d, group) {
    const wd = wordDay(d),
      mode = ["saved", "again", "all", "known"].includes(group) ? group : "day";
    const list = nouns.filter((w) => mode === "all" || (mode === "day" ? w.d === wd : db[mode][w.id]));
    flash = { d: wd, mode, list, queue: [...list], back: false, flip: false, goal: list.length };
    return (
      '<div class="lessonwrap">' +
      (mode === "day" ? secTop(wd, "cards", true) : a("Word bank", "words", "textlink", "book-a")) +
      header(
        "Flashcards",
        mode === "day"
          ? days[wd].name
          : { again: "Try again", saved: "Saved words", known: "Learned words", all: "All words" }[mode],
        "আগে নিজে উত্তর বলো। তারপর সঠিক উত্তর দেখে ঠিক করো কোনটি আবার পড়তে হবে।",
      ) +
      '<div class="paper carddesk" id="flash">' +
      cardFace() +
      "</div></div>"
    );
  }
  function cardFace() {
    const { d, queue, goal, flip, back, mode } = flash,
      w = queue[0],
      n = goal - queue.length;
    if (!w)
      return (
        '<div class="celebrate">' +
        icon("circle-check", 48) +
        "<h2>" +
        (goal ? "All " + goal + " cards reviewed" : "No cards yet") +
        '</h2><div class="row">' +
        (goal ? act("Practice again", "redo", "btn", "rotate-ccw") : "") +
        a("Word bank", "words", "btn", "book-a") +
        a("Open lesson", where(d), "btn primary", "book-open") +
        "</div></div>"
      );
    return (
      '<div class="between"><b>' +
      n +
      " / " +
      goal +
      " mastered</b>" +
      act(flip ? "English to বাংলা" : "বাংলা to English", "flip", "textlink", "languages") +
      "</div>" +
      line((100 * n) / goal) +
      '<div class="face"><div class="between"><small>DAY ' +
      pad(w.d) +
      "</small>" +
      ib(
        "bookmark",
        "bookmark:" + w.id,
        db.saved[w.id] ? "Unsave word" : "Save word",
        db.saved[w.id] ? "marked" : "",
      ) +
      '</div><div class="bigword">' +
      esc(flip ? w.en : w.bn) +
      '</div><div class="backword" aria-live="polite">' +
      (back ? esc(flip ? w.bn : w.en) : bn(flip ? "বাংলা অর্থ বলো" : "ইংরেজিতে বলো")) +
      '</div></div><div class="row center">' +
      (back
        ? act("Try again", "again", "btn", "rotate-ccw") + act("Got it", "got", "btn primary", "check")
        : act("Show answer", "reveal", "btn primary", "eye")) +
      "</div>"
    );
  }
  function grade(good) {
    const w = flash.queue.shift();
    if (!w) return;
    if (good) {
      db.known[w.id] = true;
      delete db.again[w.id];
    } else {
      db.again[w.id] = true;
      delete db.known[w.id];
      flash.queue.push(w);
    }
    flash.back = false;
    active();
    shell();
    $("#flash").innerHTML = cardFace();
  }
  function wordbank() {
    const g = ["all", "saved", "again", "known"].includes(params[0]) ? params[0] : "all";
    const list = nouns.filter((w) => g === "all" || db[g][w.id]);
    return (
      titleWith(
        "Your words & phrases",
        "বাংলা বা ইংরেজি দিয়ে খোঁজো। বুকমার্ক করলে পরে একসঙ্গে অনুশীলন করতে পারবে।",
        list.length
          ? a(
              "Practice cards",
              "cards/" + wordDay(currentDay()) + "/" + (g === "known" ? "known" : g),
              "btn primary",
              "layers",
            )
          : "",
      ) +
      '<div class="between filters"><div class="seg">' +
      [
        ["all", "All"],
        ["saved", "Saved"],
        ["again", "Try again"],
        ["known", "Learned"],
      ]
        .map(([id, l]) => a(l, "words/" + id, g === id ? "on" : ""))
        .join("") +
      '</div><label class="find">' +
      icon("search", 18) +
      '<input id="wordsearch" aria-label="Filter words" placeholder="Search words"></label></div>' +
      '<div class="paper" id="wordtable" data-group="' +
      g +
      '">' +
      wordTable(g) +
      "</div>"
    );
  }
  function wordTable(g, q = "") {
    let list = nouns.filter(
      (w) => (g === "all" || db[g][w.id]) && (w.en + " " + w.bn).toLowerCase().includes(q.trim().toLowerCase()),
    );
    return (
      '<div class="between"><b>' +
      list.length +
      ' entries</b><small>Includes repeated practice</small></div><div class="wordlist">' +
      (list.map((w) => wordRow(w, true)).join("") ||
        '<div class="empty">' +
          (q
            ? "No matching words."
            : g === "saved"
              ? "Use the bookmark next to a word to save it."
              : g === "again"
                ? "Cards marked “Try again” will appear here."
                : "Mark a card “Got it” to keep it here.") +
          '<div class="row center">' +
          a("All words", "words/all", "btn") +
          a("Flashcards", "cards/" + wordDay(currentDay()), "btn", "layers") +
          "</div></div>") +
      "</div>"
    );
  }
  function journal() {
    const idx = Math.min(90, Math.max(1, parseInt(params[0]) || currentDay()));
    const logs = days.slice(1).filter((l) => [db.notes, db.essays, db.revised].some((t) => t[l.day]?.trim()));
    return (
      titleWith(
        "Your saved work",
        "নির্দিষ্ট দিন বেছে লেখা ও ভুলের নোট দেখে নাও। যা লিখবে তা এই ব্রাউজারে নিজে থেকেই সেভ হবে।",
        act("Export notes", "notesexport", "btn", "download"),
      ) +
      '<div class="journal"><div class="paper lessonbody"><div class="between">' +
      goSelect(idx, "journal") +
      "</div>" +
      writingBox(idx, true) +
      savedField("Warm-up & personal notes", "notes", idx, "Write your thoughts…") +
      savedField("Mistakes and corrections", "revised", idx, "My mistake …  /  Correction …") +
      '</div><section class="panel prev"><h3>Saved days</h3><div id="prevLogs">' +
      (logs.length
        ? logs
            .map((l) =>
              a(
                "<span>Day " + pad(l.day) + "</span> " + esc(l.name),
                "journal/" + l.day,
                "loglink " + (l.day === idx ? "chosen" : ""),
              ),
            )
            .join("")
        : '<p class="muted" lang="bn">প্রথম লেখা সেভ করলে দিনটি এখানে দেখা যাবে।</p>') +
      "</div></section></div>"
    );
  }
  function guidesHome() {
    const seen = params[0] === "book";
    return (
      titleWith("Course library", "ব্যাকরণ, উচ্চারণ, লেখা ও পড়ার নিয়ম বাংলায় দেখে নাও।") +
      '<div class="paper bookcta"><div class="row">' +
      icon("book-marked", 36) +
      '<div><h3>English in 90 Days</h3><small>207 pages · PDF · 12 audio attachments</small></div></div><div class="row"><a class="btn" href="#book" data-book target="_blank" rel="noopener">Open PDF</a><a class="btn primary" href="#book" data-book download="' +
      esc(profile.book) +
      '">' +
      icon("download", 18) +
      " Download</a></div></div>" +
      (seen
        ? '<p class="muted small" lang="bn">ফাইল খুললে ডাউনলোড চিহ্নে চাপ দাও। অডিও সরাসরি শুনতে Practice বেছে নাও।</p>'
        : "") +
      [
        ["Getting started", 0, 7],
        ["Grammar essentials", 7, 16],
        ["Speak & write", 16, 21],
        ["Self-assessment", 21, 23],
      ]
        .map(
          ([title, i, j]) =>
            '<div class="sectionTitle"><h2>' +
            title +
            '</h2></div><div class="linkgrid">' +
            guides
              .slice(i, j)
              .map((g, k) =>
                a(
                  "<b>" + esc(g.title) + '<small lang="bn">' + guidelabels[i + k] + "</small></b>",
                  "guide/" + g.id,
                  "shortlink",
                  "book-open-text",
                ),
              )
              .join("") +
            "</div>",
        )
        .join("")
    );
  }
  function guide(id) {
    const g = guides.find((x) => x.id === id) || guides[0];
    return (
      '<div class="lessonwrap"><div class="between practiceTitle">' +
      a("All guides", "guides", "textlink", "library-big") +
      '<select id="chooseGuide" aria-label="Select a guide">' +
      guides
        .map(
          (v) =>
            '<option value="' +
            v.id +
            '" ' +
            (g.id === v.id ? "selected" : "") +
            ">" +
            esc(v.title) +
            "</option>",
        )
        .join("") +
      '</select></div><div class="paper bookbody"><h2>' +
      esc(g.title) +
      "</h2>" +
      g.body +
      (g.id === "listen" ? a("Listening practice", "listen/" + currentDay(), "btn", "headphones") : "") +
      savedField("My notes", "guideNotes", g.id, "Write your own examples…") +
      a("Back to my lesson", where(currentDay()), "btn primary", "book-open") +
      "</div></div>"
    );
  }
  function stats() {
    let total = count(),
      sc = Object.values(db.tests);
    let ar = [
      ["Days complete", total + " / 90", "calendar-days"],
      ["Learned cards", Object.keys(db.known).length, "book-a"],
      ["Words written", Object.values(db.essays).reduce((s, x) => s + words(x), 0), "pen-line"],
      ["Study streak", streak() + " days", "flame"],
    ];
    return (
      titleWith(
        "Your learning record",
        "পড়া, লেখা আর রিভিউয়ের ফল এখানেই থাকবে।",
        act("Back up", "export", "btn", "download"),
      ) +
      '<div class="grid4 stats">' +
      ar
        .map(
          ([t, v, i]) =>
            '<div class="panel">' + icon(i, 23) + "<strong>" + v + "</strong><small>" + t + "</small></div>",
        )
        .join("") +
      '</div><div class="sectionTitle between"><h2>90-day tracker</h2>' +
      pill(total + " complete") +
      '</div><div class="paper tracker">' +
      months
        .map(
          (m, i) =>
            "<div><h3>Month " +
            (i + 1) +
            " · " +
            m +
            '</h3><div class="matrix">' +
            days
              .slice(i * 30 + 1, i * 30 + 31)
              .map(
                (l) =>
                  '<a href="#' +
                  where(l.day) +
                  '" class="' +
                  (done(l.day)
                    ? "finished"
                    : steps(l.day)
                      ? "started"
                      : currentDay() === l.day
                        ? "chosen"
                        : "") +
                  '" title="' +
                  esc(l.name) +
                  '">' +
                  pad(l.day) +
                  "</a>",
              )
              .join("") +
            "</div></div>",
        )
        .join("") +
      '<div class="row legend"><span><i></i> Complete</span><span><i></i> In progress</span><span><i></i> Current</span></div></div>' +
      '<div class="between sectionTitle"><h2>Review scores</h2><small>' +
      sc.length +
      ' / 15</small></div><div class="paper reviewList">' +
      reviews
        .map(
          (l) =>
            '<a href="#' +
            where(l.day) +
            '" class="reviewRow"><small>Day ' +
            pad(l.day) +
            "</small><b>" +
            esc(l.name) +
            "</b><span>" +
            ((db.tests[l.day] ?? "—") + " / 10") +
            "</span></a>",
        )
        .join("") +
      "</div>" +
      '<div class="between sectionTitle"><h2>Milestone notes</h2></div><div class="paper lessonbody"><p lang="bn">একই প্রশ্নে নিজের পরিচয় দাও। কত সেকেন্ড বললে, কটি শব্দ লিখলে আর কতবার থামলে তা রেখে দাও।</p>' +
      [1, 30, 60, 90]
        .map((d) => savedField("Day " + pad(d), "guideNotes", "day" + d, "Seconds, words, pauses, next goal…"))
        .join("") +
      "</div>"
    );
  }
  function settings() {
    return (
      '<div class="lessonwrap">' +
      header("Preferences", "Study settings", "নিজের সময় অনুযায়ী রুটিন ঠিক করো।") +
      '<div class="paper lessonbody"><h3>Daily goal</h3><p lang="bn">সাধারণ দিন ৪৫ মিনিট। ব্যস্ত দিনে ১৫ মিনিটের রুটিনে একই পাঠ অল্প অল্প করে করো। পরীক্ষা ৪৫ মিনিট।</p><div class="seg">' +
      [15, 45].map((n) => act(n + " minutes", "goal:" + n, db.goal === n ? "on" : "")).join("") +
      "</div>" +
      a("View study routine", "guide/routine", "textlink", "clock") +
      '<hr><h3>Progress & privacy</h3><p lang="bn">তোমার লেখা, নম্বর ও সেভ করা শব্দ এই ডিভাইসের ব্রাউজারে থাকে। ব্রাউজারের ডেটা মুছে ফেললে এগুলো হারিয়ে যেতে পারে। ডিভাইস পাল্টাতে আগে ব্যাকআপ নিয়ে অন্যটিতে Import করো। ভয়েস রেকর্ডিং ব্যাকআপে থাকে না।</p><div class="row">' +
      act("Export backup", "export", "btn primary", "download") +
      act("Import backup", "import", "btn", "upload") +
      "</div>" +
      act("Download my notes", "notesexport", "btn", "file-down") +
      '<hr><h3>Course access</h3><p lang="bn">এই ব্রাউজার থেকে প্রবেশ কোড সরাতে লক করো। তোমার অগ্রগতি থাকবে। আবার ঢুকতে ব্যক্তিগত লিংক বা কোড লাগবে।</p><button type="button" class="btn" id="lockCourse">Lock course</button>' +
      "</div></div>"
    );
  }
  function saveFile(name, body, type) {
    const link = document.createElement("a"),
      url = URL.createObjectURL(new Blob([body], { type }));
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function exportNotes() {
    const items = days
      .slice(1)
      .map((l) => {
        let d = l.day;
        let txt = [
          ["Warm-up", db.notes[d]],
          ["My writing", db.essays[d]],
          ["Correction", db.revised[d]],
        ]
          .filter((x) => x[1])
          .map(([t, v]) => t + "\n" + v)
          .join("\n\n");
        return txt ? "Day " + pad(d) + " · " + l.name + "\n\n" + txt : "";
      })
      .filter(Boolean);
    for (const [k, v] of Object.entries(db.guideNotes))
      if (v) items.push((guides.find((g) => g.id === k)?.title || k) + "\n" + v);
    if (!items.length) return toast("Write a note or a draft first.");
    saveFile(
      "Daymark-notes-" + dateKey() + ".txt",
      items.join("\n\n----------------\n\n"),
      "text/plain;charset=utf-8",
    );
  }
  function openDialog(body) {
    modal.innerHTML = '<div class="modalInner">' + ib("x", "close", "Close", "xclose") + body + "</div>";
    if (!modal.open) modal.showModal();
  }
  let incoming = null;
  function validBackup(v) {
    if (
      !v ||
      v.v !== 1 ||
      ![15, 45].includes(v.goal) ||
      !Number.isInteger(v.current) ||
      !days[v.current] ||
      typeof v.start !== "string"
    )
      return false;
    const ids = new Set(nouns.map((w) => w.id)),
      gk = new Set([...guides.map((g) => g.id), "day1", "day30", "day60", "day90"]);
    const isDay = (n) => /^[1-9]\d?$/.test(n) && +n <= 90;
    const isMap = (t) => t && Object.getPrototypeOf(t) === Object.prototype;
    for (const [k, val] of Object.entries(blank())) {
      if (typeof val !== "object") continue;
      if (!isMap(v[k])) return false;
      for (const [j, y] of Object.entries(v[k])) {
        if (["saved", "known", "again"].includes(k)) {
          if (!ids.has(j) || y !== true) return false;
        } else if (k === "marks" || k === "steps") {
          if (
            !isDay(j) ||
            !isMap(y) ||
            Object.entries(y).some(
              ([q, x]) => !/^[0-5]$/.test(q) || (k === "marks" ? ![0, 1, 2].includes(x) || +q > 4 : x !== true),
            )
          )
            return false;
        } else if (k === "history") {
          if (!/^\d{4}-\d\d-\d\d$/.test(j) || y !== true) return false;
        } else if (k === "answers") {
          if (!/^\d{1,2}-(audio|read[01]|build[01]|[012])$/.test(j) || typeof y !== "string") return false;
        } else if (k === "guideNotes") {
          if (!gk.has(j) || typeof y !== "string") return false;
        } else if (!isDay(j)) return false;
        else if (k === "tests" || k === "resume") {
          if (!Number.isInteger(y) || y < 0 || y > (k === "tests" ? 10 : 5)) return false;
        } else if (k === "heard") {
          if (y !== true) return false;
        } else if (typeof y !== "string") return false;
      }
    }
    return true;
  }
  $("#import").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      if (f.size > 5000000) throw Error();
      let data = JSON.parse(await f.text());
      if (!validBackup(data)) throw Error();
      incoming = Object.fromEntries(Object.keys(blank()).map((k) => [k, data[k]]));
      openDialog(
        '<h2>Restore backup?</h2><p lang="bn">এই ব্রাউজারের বর্তমান অগ্রগতি ও লেখা বদলে ফাইলের তথ্য বসবে।</p><div class="row">' +
          act("Cancel", "close", "btn") +
          act("Restore", "restore", "btn primary", "upload") +
          "</div>",
      );
    } catch {
      toast("Choose a valid Daymark JSON backup.");
    } finally {
      e.target.value = "";
    }
  };
  function searchResults(q) {
    q = q.trim().toLowerCase();
    const has = (s) => s.toLowerCase().includes(q);
    if (!q)
      return (
        '<p class="muted small">Suggested</p>' +
        [
          a("90-day course", "lessons", "result", "calendar-days"),
          a("Your daily routine", "guide/routine", "result", "clock"),
          a("Letters and spelling", "guide/abc", "result", "book-a"),
          a("Listening library", "practice", "result", "headphones"),
        ].join("")
      );
    let parts = [];
    for (const l of days.slice(1))
      if (has(l.name + " " + l.goal + " day " + pad(l.day)))
        parts.push(a("Day " + pad(l.day) + " · " + esc(l.name), where(l.day), "result", "book-open"));
    for (const [i, g] of guides.entries())
      if (has(g.title + " " + guidelabels[i]))
        parts.push(a(esc(g.title), "guide/" + g.id, "result", "library-big"));
    for (const w of nouns)
      if (has(w.en + " " + w.bn))
        parts.push(
          a(
            esc(w.en) + " · " + esc(w.bn) + " &nbsp; <small>Day " + pad(w.d) + "</small>",
            "lesson/" + w.d + "/1",
            "result",
            "book-a",
          ),
        );
    for (const l of days.slice(1)) {
      const i = has(l.rule || "")
        ? 1
        : has(l.write)
          ? l.decks
            ? 3
            : 4
          : has(l.passage || "")
            ? 1
            : has([l.speak, ...(l.decks?.[1].flat() || [])].join(" "))
              ? l.decks
                ? 2
                : 3
              : -1;
      if (i >= 0)
        parts.push(
          a(
            esc(l.name) + " · Day " + pad(l.day) + " · " + stepNames(l.day)[i],
            "lesson/" + l.day + "/" + i,
            "result",
            "message-circle",
          ),
        );
    }
    return parts.slice(0, 60).join("") || '<p class="muted">No results. Try a day, word or topic.</p>';
  }
  function search() {
    openDialog(
      '<h2>Search your course</h2><input type="search" id="lookup" aria-label="Search lessons, words and guides" placeholder="Try coffee, lesson, প্রশ্ন…" autocomplete="off"><div id="results">' +
        searchResults("") +
        "</div>",
    );
    $("#lookup").oninput = (e) => ($("#results").innerHTML = searchResults(e.target.value));
    $("#lookup").focus();
  }
  function initControls() {
    const choose = $("#chooseDay");
    if (choose)
      choose.onchange = (e) =>
        goto(
          e.target.dataset.mode === "lesson"
            ? where(+e.target.value)
            : e.target.dataset.mode + "/" + e.target.value,
        );
    const guideChoice = $("#chooseGuide");
    if (guideChoice) guideChoice.onchange = (e) => goto("guide/" + e.target.value);
    if ($("#wordsearch"))
      $("#wordsearch").oninput = (e) =>
        ($("#wordtable").innerHTML = wordTable($("#wordtable").dataset.group, e.target.value));
    let aud = $(".trackAudio");
    if (aud) {
      loadTrack(aud);
      aud.onended = () => {
        db.heard[+aud.dataset.track] = true;
        active();
        shell();
      };
      aud.onerror = () => toast("Audio could not load. Read the transcript or retry.");
    }
  }
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.dataset.prop) return;
    const prop = el.dataset.prop,
      id = el.dataset.id;
    db[prop][id] = el.value;
    active();
    if (prop === "essays") {
      $("#count").textContent = words(el.value) + " words";
      $(".savedmsg").textContent = hasStorage ? "Saved on this browser" : "Not saved";
      if ($("#feedback")) $("#feedback").innerHTML = "";
    }
    if (route === "journal" && $("#prevLogs")) {
      const d = +id;
      let logs = days.slice(1).filter((l) => [db.notes, db.essays, db.revised].some((t) => t[l.day]?.trim()));
      $("#prevLogs").innerHTML =
        logs
          .map((l) =>
            a(
              "<span>Day " + pad(l.day) + "</span> " + esc(l.name),
              "journal/" + l.day,
              "loglink " + (l.day === d ? "chosen" : ""),
            ),
          )
          .join("") || "<p>No saved days yet.</p>";
    }
  });
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link?.hash === "#main") {
      e.preventDefault();
      $("#main").focus();
      return;
    }
    if (link) {
      menu(true);
      if (modal.open) modal.close();
      if (link.hash === location.hash && link.hash !== "#main") {
        e.preventDefault();
        render();
      }
      return;
    }
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const [op, x, y, z] = btn.dataset.action.split(":");
    const d = Number(params[0]) || currentDay();
    switch (op) {
      case "menu":
        menu();
        break;
      case "settings":
        goto("settings");
        break;
      case "close":
        modal.close();
        break;
      case "search":
        search();
        break;
      case "goal":
        db.goal = +x;
        store();
        render();
        break;
      case "export":
        saveFile("Daymark-backup-" + dateKey() + ".json", JSON.stringify(db), "application/json");
        break;
      case "notesexport":
        exportNotes();
        break;
      case "import":
        $("#import").click();
        break;
      case "restore":
        if (incoming) {
          db = incoming;
          incoming = null;
          store();
          goto("home");
          toast("Backup restored");
        }
        break;
      case "complete":
        mark(+x, +y);
        break;
      case "bookmark": {
        if (db.saved[x]) delete db.saved[x];
        else db.saved[x] = true;
        store();
        btn.classList.toggle("marked", !!db.saved[x]);
        btn.title = db.saved[x] ? "Unsave word" : "Save word";
        btn.setAttribute("aria-label", btn.title);
        toast(db.saved[x] ? "Saved to Word bank" : "Removed from saved words");
        if (route === "words")
          $("#wordtable").innerHTML = wordTable($("#wordtable").dataset.group, $("#wordsearch").value);
        break;
      }
      case "score":
        db.marks[x] ??= {};
        db.marks[x][y] = +z;
        btn.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("chosen", b === btn));
        $("#scoreText").innerHTML = scoreMsg(+x);
        active();
        break;
      case "checkdraft":
        draftHints(d);
        break;
      case "hideEN":
        $(".dialogue").classList.toggle("masked");
        btn.innerHTML = $(".dialogue").classList.contains("masked")
          ? icon("eye", 17) + "Show English"
          : icon("eye-off", 17) + "Hide English";
        break;
      case "time":
        if (mic) stopMic();
        else startTimer();
        break;
      case "resetclock":
        if (mic) stopMic();
        resetTimer();
        break;
      case "record":
        record();
        break;
      case "replay": {
        let a = $(".trackAudio");
        a.currentTime = 0;
        a.play().catch(() => toast("Press play to start."));
        break;
      }
      case "rate":
        $(".trackAudio").playbackRate = +x;
        $$(".speed").forEach((b) => b.classList.toggle("chosen", b === btn));
        break;
      case "reveal":
        flash.back = true;
        $("#flash").innerHTML = cardFace();
        break;
      case "flip":
        flash.flip = !flash.flip;
        flash.back = false;
        $("#flash").innerHTML = cardFace();
        break;
      case "again":
        grade(false);
        break;
      case "got":
        grade(true);
        break;
      case "redo":
        flash.queue = [...flash.list];
        flash.back = false;
        $("#flash").innerHTML = cardFace();
        break;
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.open) menu(true);
    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !modal.open &&
      !["TEXTAREA", "INPUT", "SELECT"].includes(e.target.tagName)
    ) {
      e.preventDefault();
      search();
    }
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
  window.addEventListener("hashchange", render);
  window.addEventListener("pagehide", clean);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) render();
  });
  render();
}
