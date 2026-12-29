/* ===========================================================
   منطق الموقع — منصة نغم التعليمية
   كل صفحة بتقرا data.js + games.js وترسم اللي يخصها.
   =========================================================== */
(function () {
  var AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function qs(n) { return new URLSearchParams(location.search).get(n); }
  function page() { return document.body.getAttribute("data-page") || ""; }

  var ICONS = {
    pen:'<path d="M4 20h4L20 8l-4-4L4 16v4z"/><path d="M14 6l4 4"/>',
    globe:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4c2.6 2.6 2.6 13.4 0 16M12 4c-2.6 2.6-2.6 13.4 0 16"/>',
    calc:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 8h7"/><path d="M9 12.5h.01M12 12.5h.01M15 12.5h.01M9 16.5h.01M12 16.5h.01M15 16.5h.01"/>',
    book:'<path d="M12 6.5C10.3 5 8 4.4 5.5 4.4v12.9c2.5 0 4.8.6 6.5 2.1 1.7-1.5 4-2.1 6.5-2.1V4.4C16 4.4 13.7 5 12 6.5z"/><path d="M12 6.5v12.9"/>',
    check:'<path d="M4 12.5l5 5 11-11"/>',
    play:'<path d="M8 5l11 7-11 7z"/>',
    chevL:'<path d="M15 6l-6 6 6 6"/>',
    chevR:'<path d="M9 6l6 6-6 6"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    star:'<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/>',
    bank:'<path d="M4 8h16M4 12h16M4 16h10"/>',
    notes:'<path d="M6 4h9l4 4v12H6z"/><path d="M9 12h6M9 16h4"/>',
    cal:'<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    chart:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
    info:'<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/>',
    grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    award:'<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>'
  };
  function ic(n, cls) { return '<svg viewBox="0 0 24 24" class="' + (cls || "") + '">' + (ICONS[n] || "") + "</svg>"; }

  /* ---------- التقدّم ---------- */
  var KEY = "nagham.progress.v1";
  function readStore() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function writeStore(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function starsOf(id) { var s = readStore()[id]; return s && s.s ? s.s : 0; }
  function setStars(id, s) {
    var o = readStore(), cur = o[id] && o[id].s ? o[id].s : 0;
    if (s > cur) { o[id] = { s: s, t: Date.now() }; writeStore(o); }
  }
  function visit(id) { var o = readStore(); o.__last = { id: id, t: Date.now() }; writeStore(o); }
  function lastId() { var o = readStore(); return o.__last && o.__last.id ? o.__last.id : null; }

  function subjectById(id) { return SUBJECTS.filter(function (s) { return s.id === id; })[0]; }
  function lessonsOf(id) { return LESSONS.filter(function (l) { return l.subject === id && !l.soon; }); }
  function lessonById(id) { return LESSONS.filter(function (l) { return l.id === id; })[0]; }
  function doneIn(id) { return lessonsOf(id).filter(function (l) { return starsOf(l.id) > 0; }).length; }
  function trackOf(sid) { for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].subjects.indexOf(sid) > -1) return TRACKS[i]; return TRACKS[0]; }
  function nextLessonOf(l) { var s = lessonsOf(l.subject), i = s.indexOf(l); return i > -1 && i < s.length - 1 ? s[i + 1] : null; }
  function allLessons() { return LESSONS.filter(function (l) { return !l.soon; }); }
  function totalStars() { return allLessons().reduce(function (n, l) { return n + (starsOf(l.id) ? 1 : 0); }, 0); }
  function gameCount() { return Object.keys(GAMES || {}).length; }

  function subCard(s) {
    var all = lessonsOf(s.id).length, done = doneIn(s.id);
    var pct = all ? Math.round((done / all) * 100) : 0;
    return '<a class="sub" href="subject.html?id=' + s.id + '" style="--sc:' + s.color + ";--soft:" + s.soft + '">' +
      '<span class="sub-top"><span class="ic">' + ic(s.icon) + "</span>" +
      '<span class="st"><strong>' + s.name + "</strong><small>" + s.hint + " · " + ar(all) + " دروس</small></span>" +
      '<span class="go">‹</span></span>' +
      '<span class="bar"><i style="width:' + pct + '%"></i></span>' +
      '<span class="sub-meta"><span>خلّصت <b>' + ar(done) + "</b> من " + ar(all) + "</span><span>" + ar(pct) + "٪</span></span></a>";
  }
  function tracksHtml() {
    return TRACKS.map(function (t) {
      var subs = t.subjects.map(subjectById).filter(Boolean);
      if (!subs.length) return "";
      return '<section style="margin-top:22px">' +
        '<div class="sec" style="margin:0 0 12px"><h2 style="font-size:17px">' + t.name + '</h2><span class="sec-note">' + t.hint + " · " + ar(subs.length) + ' مواد</span></div>' +
        '<div class="subs">' + subs.map(subCard).join("") + "</div></section>";
    }).join("");
  }
  function lessonRow(l, i) {
    var st = starsOf(l.id);
    var badge = st > 0 ? '<span class="badge gold">⭐ ' + ar(st) + "</span>" : '<span class="go">‹</span>';
    return '<a class="row' + (st > 0 ? " done" : "") + '" href="lesson.html?id=' + l.id + '">' +
      '<span class="n">' + (st > 0 ? ic("check") : ar(i + 1)) + "</span>" +
      '<span class="b"><strong>' + l.title + "</strong><small>" + ar(l.minutes) + " دقايق · تدريب ٣ أسئلة</small></span>" +
      badge + "</a>";
  }

  /* ---------- الرئيسية ---------- */
  function initHome() {
    if (!$("homeSubs")) return;
    $("statLessons").textContent = ar(allLessons().length);
    $("statSubjects").textContent = ar(SUBJECTS.length);
    $("statGames").textContent = ar(gameCount());

    var last = lastId(), target = last ? lessonById(last) : null;
    if (!target) target = allLessons().filter(function (l) { return starsOf(l.id) === 0; })[0] || allLessons()[0];
    if (target) {
      var isLast = last && target.id === last;
      $("continueBox").innerHTML = '<a class="cont" href="lesson.html?id=' + target.id + '">' +
        '<span class="c-ic">' + ic("play") + "</span>" +
        '<span class="c-b"><small>' + (isLast ? "كمّل من حيث وقفت" : "ابدأ من هنا") + "</small><strong>" + esc(target.title) + "</strong></span>" +
        '<span class="c-go">‹</span></a>';
    }

    var subs = SUBJECTS.slice(0, 4).map(subCard).join("");
    $("homeSubs").innerHTML = '<div class="subs">' + subs + "</div>";

    $("homeLessons").innerHTML = allLessons().slice(0, 5).map(lessonRow).join("");

    var flat = [];
    catalogue().forEach(function (g) { flat = flat.concat(g.items); });
    var tiles = flat.filter(function (x) { return x.href !== "search.html"; }).slice(0, 8);
    $("sectionsGrid").innerHTML = tiles.map(tileHtml).join("");
  }

  /* ---------- المواد ---------- */
  function initSubjects() { if ($("tracks")) $("tracks").innerHTML = tracksHtml(); }

  /* ---------- كل الدروس ---------- */
  function initLessons() {
    var box = $("allLessons");
    if (!box) return;
    var state = { sub: "all", q: "" };
    var chips = '<button class="fchip on" data-s="all" type="button">كل المواد</button>' +
      SUBJECTS.map(function (s) { return '<button class="fchip" data-s="' + s.id + '" type="button">' + s.name + "</button>"; }).join("");
    $("subjectFilter").innerHTML = chips;

    function draw() {
      var rows = allLessons().filter(function (l) {
        if (state.sub !== "all" && l.subject !== state.sub) return false;
        if (state.q && norm(l.title + " " + (l.desc || "")).indexOf(norm(state.q)) === -1) return false;
        return true;
      });
      $("lessonsCount").textContent = ar(rows.length) + " درس";
      if (!rows.length) { box.innerHTML = '<div class="empty">مفيش دروس بالفلتر ده.</div>'; return; }
      var out = "", cur = null, n = 0;
      rows.forEach(function (l) {
        if (l.subject !== cur) {
          cur = l.subject; n = 0;
          var s = subjectById(l.subject);
          out += '<div class="sec" style="margin:18px 0 10px"><h2 style="font-size:16px;color:' + s.color + '">' + s.name + "</h2></div>";
        }
        n++;
        out += lessonRow(l, n);
      });
      box.innerHTML = out;
    }
    $("subjectFilter").addEventListener("click", function (e) {
      var b = e.target.closest(".fchip"); if (!b) return;
      state.sub = b.getAttribute("data-s");
      [].forEach.call(this.querySelectorAll(".fchip"), function (x) { x.classList.toggle("on", x === b); });
      draw();
    });
    $("lessonFilter").addEventListener("input", function () { state.q = this.value; draw(); });
    draw();
  }

  /* ---------- بنك الأسئلة ---------- */
  function initQuestions() {
    var box = $("qBank");
    if (!box) return;
    var total = 0;
    SUBJECTS.forEach(function (s) { lessonsOf(s.id).forEach(function (l) { total += (GAMES[l.id] ? GAMES[l.id].qs.length : 0); }); });
    $("qCount").textContent = ar(total) + " سؤال";
    var state = SUBJECTS[0] ? SUBJECTS[0].id : "all";
    $("qFilter").innerHTML = SUBJECTS.map(function (s, i) {
      return '<button class="fchip' + (i === 0 ? " on" : "") + '" data-s="' + s.id + '" type="button">' + s.name + "</button>";
    }).join("");

    function answerText(s) {
      if (s.kind === "pick") return s.answer;
      if (s.kind === "count") return ar(s.n);
      if (s.kind === "sum") {
        var t = [s.a, s.b]; if (typeof s.c === "number") t.push(s.c);
        return ar(s.op === "−" ? t[0] - t[1] : t.reduce(function (a, b) { return a + b; }, 0));
      }
      if (s.kind === "compare") return s.answer === "equal" ? "المجموعتين متساويين" : "المجموعة اللي فيها " + ar((s.answer === "right" ? s.right : s.left).n);
      if (s.kind === "order") return s.items.join(" ← ");
      if (s.kind === "match") return s.pairs.map(function (p) { return p[0] + " ← " + p[1]; }).join(" · ");
      return "";
    }
    function opts(s) {
      if (s.kind === "pick") return s.options;
      if (s.kind === "compare") return ["المجموعة الأولى (" + s.left.n + ")", "المجموعة التانية (" + s.right.n + ")", "متساويين"];
      return [];
    }
    function draw() {
      var out = "";
      lessonsOf(state).forEach(function (l) {
        var g = GAMES[l.id]; if (!g) return;
        out += '<div class="sec" style="margin:20px 0 10px"><h2 style="font-size:15.5px">' + l.title + "</h2><span class=\"sec-note\">" + ar(g.qs.length) + " أسئلة</span></div>";
        g.qs.forEach(function (s, i) {
          var ans = answerText(s), os = opts(s);
          out += '<details class="q"><summary><span class="q-n">' + ar(i + 1) + "</span><span>" + esc(s.q || "كام الناتج؟") + "</span></summary>" +
            (os.length ? '<ul class="opts">' + os.map(function (o) { return '<li class="' + (String(o) === String(ans) ? "right" : "") + '">' + esc(o) + "</li>"; }).join("") + "</ul>" : "") +
            '<div style="margin-top:10px;font-size:13px;color:var(--sage);font-weight:700">الإجابة: ' + esc(ans) + "</div></details>";
        });
      });
      box.innerHTML = out || '<div class="empty">مفيش أسئلة في المادة دي.</div>';
    }
    $("qFilter").addEventListener("click", function (e) {
      var b = e.target.closest(".fchip"); if (!b) return;
      state = b.getAttribute("data-s");
      [].forEach.call(this.querySelectorAll(".fchip"), function (x) { x.classList.toggle("on", x === b); });
      draw();
    });
    draw();
  }

  /* ---------- تقدّمي ---------- */
  function initProgress() {
    if (!$("progressSubjects")) return;
    var done = totalStars(), total = allLessons().length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    $("progressSummary").innerHTML = '<div class="pcard"><div class="ph"><span class="ic" style="--sc:var(--navy);--soft:var(--navy-soft)">' + ic("chart") + "</span>" +
      '<span><strong>خلّصت ' + ar(done) + " من " + ar(total) + " درس</strong><small>النجوم بتتحفظ على الجهاز ده لوحده</small></span></div>" +
      '<div class="bar" style="--sc:var(--navy)"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sub-meta"><span>' + ar(pct) + "٪ من المنهج</span><span>⭐ " + ar(done) + " درس</span></div></div>";

    $("progressSubjects").innerHTML = SUBJECTS.map(function (s) {
      var all = lessonsOf(s.id).length, d = doneIn(s.id), p = all ? Math.round((d / all) * 100) : 0;
      var lastL = lessonsOf(s.id).filter(function (l) { return starsOf(l.id) === 0; })[0];
      return '<div class="pcard" style="--sc:' + s.color + ";--soft:" + s.soft + '">' +
        '<div class="ph"><span class="ic">' + ic(s.icon) + "</span>" +
        "<span><strong>" + s.name + "</strong><small>خلّصت " + ar(d) + " من " + ar(all) + " دروس</small></span></div>" +
        '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        '<div class="sub-meta"><span>' + ar(p) + "٪</span>" +
        (lastL ? '<a href="lesson.html?id=' + lastL.id + '" style="color:var(--navy);font-weight:700">كمّل: ' + esc(lastL.title) + " ‹</a>" : "<span>خلصت المادة 🎉</span>") +
        "</div></div>";
    }).join("");
  }

  /* ---------- صفحة المادة ---------- */
  function initSubject() {
    var head = $("subHead");
    if (!head) return;
    var s = subjectById(qs("id")) || SUBJECTS[0];
    var all = lessonsOf(s.id), done = doneIn(s.id);
    var pct = all.length ? Math.round((done / all.length) * 100) : 0;
    var next = all.filter(function (l) { return starsOf(l.id) === 0; })[0];

    document.title = s.name + " — " + PLATFORM.name;
    head.style.setProperty("--sc", s.color); head.style.setProperty("--soft", s.soft);
    head.innerHTML = '<span class="ic">' + ic(s.icon) + "</span><div><h1>" + s.name + "</h1><small>" +
      PLATFORM.grade + " · " + PLATFORM.term + " · " + ar(all.length) + " دروس</small></div>";
    var t = trackOf(s.id); if ($("backText")) $("backText").textContent = t.name;

    $("progressCard").innerHTML = '<div class="p-top"><span>خلّصت <b>' + ar(done) + "</b> من " + ar(all.length) + " دروس</span><span>" + ar(pct) + "٪</span></div>" +
      '<div class="bar" style="--sc:' + s.color + '"><i style="width:' + pct + '%"></i></div>';

    $("list").innerHTML = all.map(function (l, i) {
      var st = starsOf(l.id), isNext = next && next.id === l.id;
      var cls = st > 0 ? "row done" : (isNext ? "row next" : "row");
      var badge = st > 0 ? '<span class="badge gold">⭐ ' + ar(st) + "</span>" : (isNext ? '<span class="badge">كمّل</span>' : '<span class="go">‹</span>');
      return '<a class="' + cls + '" href="lesson.html?id=' + l.id + '"><span class="n">' + (st > 0 ? ic("check") : ar(i + 1)) + "</span>" +
        '<span class="b"><strong>' + l.title + "</strong><small>فيديو · " + ar(l.minutes) + " دقايق · تدريب</small></span>" + badge + "</a>";
    }).join("");

    var g = $("gameSlot");
    if (g) {
      var games = all.filter(function (l) { return GAMES && GAMES[l.id]; }).length;
      g.innerHTML = '<div class="sec"><h2>التدريبات</h2><span class="sec-note">تدريب بعد كل درس</span></div>' +
        '<a class="sub" href="games.html" style="--sc:' + s.color + ";--soft:" + s.soft + '">' +
        '<span class="sub-top"><span class="ic">' + ic("star") + '</span><span class="st"><strong>تدريبات ' + s.name + "</strong><small>" +
        ar(games) + " تدريب · خلّصت " + ar(done) + '</small></span><span class="go">‹</span></span></a>';
    }
  }

  /* ---------- صفحة الدرس ---------- */
  function initLesson() {
    var player = $("player");
    if (!player) return;
    var l = lessonById(qs("id")) || allLessons()[0];
    var s = subjectById(l.subject) || SUBJECTS[0];
    var sib = lessonsOf(l.subject), i = sib.indexOf(l);
    var prev = i > 0 ? sib[i - 1] : null, next = nextLessonOf(l);

    visit(l.id);
    document.title = l.title + " — " + s.name;
    $("backLink").href = "subject.html?id=" + s.id;
    $("backText").textContent = s.name;

    if (l.video) {
      player.innerHTML = '<iframe src="https://www.youtube.com/embed/' + l.video + '" title="' + esc(l.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    } else {
      player.innerHTML = '<div class="inner"><span class="play">' + ic("play") + '</span><span class="label">مكان الفيديو</span><span class="hint">الفيديو هيتحمّل من يوتيوب لما الدرس يترفع</span></div>';
    }

    $("lessonTitle").textContent = l.title;
    $("chips").innerHTML = '<span class="chip brand">' + s.name + '</span><span class="chip">' + ar(l.minutes) + " دقايق</span>" +
      '<span class="chip">' + PLATFORM.grade + "</span>" + (starsOf(l.id) ? '<span class="chip">⭐ ' + ar(starsOf(l.id)) + "</span>" : "");
    $("desc").textContent = l.desc;
    $("learnList").innerHTML = (l.learn || []).map(function (t) { return "<li>" + ic("check") + "<span>" + t + "</span></li>"; }).join("");

    var nav = "", nx = "";
    if (next) nav += '<a class="btn primary" href="lesson.html?id=' + next.id + '">الدرس اللي بعده: ' + next.title + ic("chevL") + "</a>";
    else nav += '<a class="btn primary" href="subject.html?id=' + s.id + '">' + ic("chevL") + "خلّصت دروس المادة</a>";
    if (prev) nav += '<a class="btn" href="lesson.html?id=' + prev.id + '">' + ic("chevR") + "الدرس اللي قبله</a>";
    nav += '<a class="btn ghost" href="games.html">كل التدريبات</a>';
    $("nav").innerHTML = nav;

    var g = $("gameSlot");
    if (g && GAMES && GAMES[l.id]) {
      var st = starsOf(l.id), total = GAMES[l.id].qs.length;
      g.innerHTML = '<div class="block" style="display:flex;align-items:center;gap:13px">' +
        '<span class="ic" style="width:40px;height:40px;border-radius:11px;background:var(--gold-soft);display:grid;place-items:center;color:var(--gold);flex:0 0 auto">' + ic("star") + "</span>" +
        '<div style="flex:1;min-width:0"><strong style="font-size:14.5px;display:block">' + (st ? "العب التدريب تاني" : "جرّب تدريب الدرس") + "</strong>" +
        '<small style="color:var(--muted);font-size:12px">' + (st ? "أحسن نتيجة: " + ar(st) + " من " + ar(total) + " نجوم" : "٣ أسئلة على الدرس · نجمة لكل سؤال") + "</small></div>" +
        '<a class="btn" href="game.html?id=' + l.id + '" style="min-height:40px;padding:8px 14px;font-size:13px">العب</a></div>';
    }
  }

  /* ---------- فهرس التدريبات ---------- */
  function initGamesHub() {
    var box = $("hubRoot");
    if (!box || page() !== "games") return;
    var html = "";
    SUBJECTS.forEach(function (s) {
      var list = lessonsOf(s.id).filter(function (l) { return GAMES && GAMES[l.id]; });
      if (!list.length) return;
      html += '<div class="sec" style="margin:24px 0 10px"><h2 style="font-size:16.5px;color:' + s.color + '">' + s.name + '</h2><span class="sec-note">' + ar(list.length) + ' تدريب</span></div><div class="list">';
      list.forEach(function (l, i) {
        var st = starsOf(l.id);
        var badge = st > 0 ? '<span class="badge gold">⭐ ' + ar(st) + "</span>" : '<span class="go">‹</span>';
        html += '<a class="row' + (st > 0 ? " done" : "") + '" href="game.html?id=' + l.id + '">' +
          '<span class="n" style="background:' + s.soft + ";color:" + s.color + '">' + ar(i + 1) + "</span>" +
          '<span class="b"><strong>' + l.title + "</strong><small>" + GAMES[l.id].title + "</small></span>" + badge + "</a>";
      });
      html += "</div>";
    });
    box.innerHTML = html;
  }

  /* ---------- البحث ---------- */
  function norm(s) { return String(s || "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[ًٌٍَُِّْ]/g, "").toLowerCase(); }
  function searchIndex() {
    var rows = SUBJECTS.map(function (s) { return { sub: "مادة", title: s.name, href: "subject.html?id=" + s.id }; });
    allLessons().forEach(function (l) {
      var s = subjectById(l.subject) || {};
      rows.push({ sub: s.name || "درس", title: l.title, href: "lesson.html?id=" + l.id, text: l.title + " " + (l.desc || "") + " " + (l.learn || []).join(" ") });
    });
    return rows;
  }
  function renderResults(host, q) {
    if (!host) return;
    var nq = norm(q).trim();
    if (!nq) { host.innerHTML = ""; return; }
    var hits = searchIndex().filter(function (r) { return norm(r.title + " " + (r.text || "")).indexOf(nq) > -1; }).slice(0, 10);
    host.innerHTML = hits.length
      ? hits.map(function (r) { return '<a class="res" href="' + r.href + '"><span class="r-sub">' + esc(r.sub) + '</span><span class="r-t">' + esc(r.title) + '</span><span class="go" style="color:var(--line-2)">‹</span></a>'; }).join("")
      : '<div class="empty">مفيش حاجة بالاسم ده. جرّب كلمة تانية زي «حرف» أو «جمع».</div>';
  }
  function wireSearch() {
    var input = $("q"); if (!input) return;
    var start = qs("q"); if (start) input.value = start;
    renderResults($("results"), input.value);
    input.addEventListener("input", function () { renderResults($("results"), input.value); });
    if (start) document.title = "بحث: " + start + " — " + PLATFORM.name;
  }

  function tileHtml(x) {
    return '<a class="tile' + (x.soon ? " soon" : "") + '" href="' + x.href + '">' +
      '<span class="t-ic">' + ic(x.icon) + "</span><strong>" + x.t + "</strong><small>" + x.s + "</small>" +
      (x.soon ? '<span class="t-tag">قريبًا</span>' : "") + "</a>";
  }
  function catalogue() {
    return [
      { t: "التعلّم", items: [
        { href: "subjects.html", icon: "grid", t: "المواد والمناهج", s: ar(SUBJECTS.length) + " مواد · عربي ولغات" },
        { href: "lessons.html", icon: "book", t: "كل الدروس", s: ar(allLessons().length) + " درس بالترتيب" },
        { href: "grades.html", icon: "chart", t: "الصفوف والمسارات", s: "الصفوف المتاحة والمسارات" },
        { href: "reviews.html", icon: "notes", t: "المراجعات والملخصات", s: "قريبًا", soon: true }
      ] },
      { t: "التدريب والتقييم", items: [
        { href: "questions.html", icon: "bank", t: "بنك الأسئلة", s: "كل أسئلة التدريبات" },
        { href: "games.html", icon: "star", t: "التدريبات والألعاب", s: ar(gameCount()) + " تدريب قصير" },
        { href: "progress.html", icon: "chart", t: "تقدّمي", s: ar(totalStars()) + " درس خلصته" },
        { href: "certificate.html", icon: "award", t: "شهادة التقدّم", s: "تطبعها بعد ما يخلص" }
      ] },
      { t: "المتابعة والمساعدة", items: [
        { href: "schedule.html", icon: "cal", t: "الجداول والمواعيد", s: "قريبًا", soon: true },
        { href: "study.html", icon: "info", t: "دليل المذاكرة", s: "٧ نصايح عملية" },
        { href: "faq.html", icon: "info", t: "أسئلة شائعة", s: "أهم اللي بيتسأل" },
        { href: "parents.html", icon: "info", t: "دليل ولي الأمر", s: "إزاي تتابع التقدّم" }
      ] },
      { t: "المنصة", items: [
        { href: "about.html", icon: "info", t: "عن المنصة", s: "إزاي بتحسب وتترتّب" },
        { href: "search.html", icon: "search", t: "بحث", s: "دوّر على درس" }
      ] }
    ];
  }
  function initSections() {
    var host = $("sectionsAll"); if (!host) return;
    host.innerHTML = catalogue().map(function (g) {
      return '<div class="sec"><h2>' + g.t + '</h2><span class="sec-note">' + ar(g.items.length) + ' أقسام</span></div>' +
        '<div class="grid">' + g.items.map(tileHtml).join("") + "</div>";
    }).join("");
  }
  function initGrades() {
    var host = $("gradesList");
    if (host) {
      host.innerHTML = GRADES.map(function (x) {
        return '<div class="g-row"><span class="g-ic">' + ic("book") + '</span><span class="g-t"><strong>' + esc(x.name) + '</strong><small>' +
          (x.current ? ar(SUBJECTS.length) + " مواد · " + ar(allLessons().length) + " درس" : "لسه مش مفتوح") +
          '</small></span><span class="tag ' + (x.current ? "on" : "soon") + '">' + (x.current ? "مفتوح" : "قريبًا") + "</span></div>";
      }).join("");
      if ($("gCount")) $("gCount").textContent = ar(GRADES.length) + " صف";
    }
    var tl = $("tracksList");
    if (tl) {
      tl.innerHTML = TRACKS.map(function (tr) {
        var names = tr.subjects.map(function (id) { var sb = subjectById(id); return sb ? sb.name : ""; }).join(" · ");
        var n = tr.subjects.reduce(function (a, id) { return a + lessonsOf(id).length; }, 0);
        return '<a class="g-row" href="subjects.html"><span class="g-ic">' + ic("grid") + '</span><span class="g-t"><strong>' + esc(tr.name) +
          '</strong><small>' + esc(names) + " · " + ar(n) + ' درس</small></span><span class="chip">' + esc(tr.hint) + "</span></a>";
      }).join("");
    }
  }
  function initCertificate() {
    var host = $("certRoot"); if (!host) return;
    var NKEY = "nagham.name.v1", inp = $("certName");
    function getName() { try { return localStorage.getItem(NKEY) || ""; } catch (e) { return ""; } }
    function setName(v) { try { localStorage.setItem(NKEY, v); } catch (e) {} }
    function draw() {
      var done = totalStars(), all = allLessons().length;
      var d = new Date();
      var date = ar(d.getDate()) + " / " + ar(d.getMonth() + 1) + " / " + ar(d.getFullYear());
      var nm = getName().trim();
      host.innerHTML = '<div class="cert"><div class="c-badge">' + ic("award") + "</div>" +
        '<h3>شهادة تقدّم</h3><div class="c-name">' + esc(nm || "اسم الطالب") + "</div>" +
        '<p class="c-line">أتمّ <span class="c-big">' + ar(done) + " من " + ar(all) + "</span> درس في " + esc(PLATFORM.grade) + "</p>" +
        '<p class="c-line">' + esc(PLATFORM.name) + " · " + esc(PLATFORM.term) + "</p>" +
        '<div class="c-foot"><span>' + date + "</span><span>" + (all && done >= all ? "المنهج كامل" : "كمّل للآخر") + "</span></div></div>";
    }
    if (inp) { inp.value = getName(); inp.addEventListener("input", function () { setName(inp.value); draw(); }); }
    var pb = $("certPrint"); if (pb) pb.addEventListener("click", function () { window.print(); });
    draw();
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    [].forEach.call(document.querySelectorAll("[data-name]"), function (el) { el.textContent = PLATFORM.name; });
    [].forEach.call(document.querySelectorAll("[data-grade]"), function (el) { el.textContent = PLATFORM.grade; });
    [].forEach.call(document.querySelectorAll("[data-free]"), function (el) { el.textContent = PLATFORM.freeNote; });
    initHome(); initSubjects(); initLessons(); initQuestions(); initProgress();
    initSubject(); initLesson(); initGamesHub(); initSections(); initGrades(); initCertificate(); wireSearch();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.Nagham = { ar: ar, starsOf: starsOf, setStars: setStars };
})();
