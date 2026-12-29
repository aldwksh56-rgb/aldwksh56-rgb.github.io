/* ===========================================================
   منطق الموقع — منصة نغم التعليمية
   مفيش أي مكتبات. كل صفحة بتشتغل من data.js + games.js
   =========================================================== */
(function () {
  var AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function qs(name) { return new URLSearchParams(location.search).get(name); }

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
    star:'<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/>'
  };
  function ic(name, cls) { return '<svg viewBox="0 0 24 24" class="' + (cls || "") + '" aria-hidden="true">' + ICONS[name] + "</svg>"; }

  /* ---------- تقدّم الطالب ---------- */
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
  function trackOf(subjectId) {
    for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].subjects.indexOf(subjectId) > -1) return TRACKS[i];
    return TRACKS[0];
  }
  function nextLessonOf(l) {
    var sib = lessonsOf(l.subject), i = sib.indexOf(l);
    return i > -1 && i < sib.length - 1 ? sib[i + 1] : null;
  }
  function allDone() { return LESSONS.filter(function (l) { return !l.soon && starsOf(l.id) > 0; }).length; }
  function totalLessons() { return LESSONS.filter(function (l) { return !l.soon; }).length; }

  /* ---------- الصفحة الرئيسية ---------- */
  function initHome() {
    var box = $("tracks");
    if (!box) return;

    $("statLessons").textContent = ar(totalLessons());
    $("statGames").textContent = ar(Object.keys(GAMES || {}).length);
    $("statSubjects").textContent = ar(SUBJECTS.length);

    var last = lastId(), cont = $("continueBox");
    var target = last ? lessonById(last) : null;
    if (!target) {
      target = LESSONS.filter(function (l) { return !l.soon && starsOf(l.id) === 0; })[0] || LESSONS[0];
    }
    if (target) {
      var s = subjectById(target.subject);
      var isLast = last && target.id === last;
      cont.innerHTML = '<a class="cont" href="lesson.html?id=' + target.id + '">' +
        '<span class="c-ic">' + ic("play") + "</span>" +
        '<span class="c-b"><small>' + (isLast ? "كمّل من حيث وقفت" : "ابدأ من هنا") + "</small>" +
        "<strong>" + esc(target.title) + "</strong></span>" +
        '<span class="c-go">‹</span></a>';
    }

    box.innerHTML = TRACKS.map(function (t) {
      var subs = t.subjects.map(subjectById).filter(Boolean);
      if (!subs.length) return "";
      return '<section class="track">' +
        '<div class="track-head"><span class="t-dot" style="background:' + subs[0].color + '"></span>' +
        "<h2>" + t.name + "</h2><small>" + t.hint + " · " + ar(subs.length) + " مواد</small></div>" +
        '<div class="subs">' + subs.map(subCard).join("") + "</div></section>";
    }).join("");
  }

  function subCard(s) {
    var all = lessonsOf(s.id).length, done = doneIn(s.id);
    var pct = all ? Math.round((done / all) * 100) : 0;
    return '<a class="sub" href="subject.html?id=' + s.id + '" style="--sc:' + s.color + ";--soft:" + s.soft + '">' +
      '<span class="sub-top"><span class="ic">' + ic(s.icon) + "</span>" +
      '<span class="st"><strong>' + s.name + "</strong><small>" + s.hint + " · " + ar(all) + " دروس</small></span>" +
      '<span class="go">‹</span></span>' +
      '<span class="bar"><i style="width:' + pct + '%"></i></span>' +
      '<span class="sub-meta"><span>خلّصت <b>' + ar(done) + "</b> من " + ar(all) + "</span><span>" + ar(pct) + "٪</span></span>" +
      "</a>";
  }

  /* ---------- البحث ---------- */
  function searchIndex() {
    var rows = [];
    SUBJECTS.forEach(function (s) {
      rows.push({ kind: "مادة", title: s.name, href: "subject.html?id=" + s.id, sub: s.name });
    });
    LESSONS.forEach(function (l) {
      if (l.soon) return;
      var s = subjectById(l.subject) || {};
      rows.push({ kind: s.name || "درس", title: l.title, href: "lesson.html?id=" + l.id, sub: s.name || "", text: l.title + " " + (l.desc || "") + " " + (l.learn || []).join(" ") });
    });
    return rows;
  }
  function norm(s) { return String(s || "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[ًٌٍَُِّْ]/g, "").toLowerCase(); }

  function renderResults(host, query) {
    if (!host) return;
    var nq = norm(query).trim();
    if (!nq) { host.innerHTML = ""; return; }
    var hits = searchIndex().filter(function (r) { return norm(r.title + " " + (r.text || "")).indexOf(nq) > -1; }).slice(0, 8);
    if (!hits.length) { host.innerHTML = '<div class="empty">مفيش حاجة بالاسم ده. جرّب كلمة تانية زي «حرف» أو «جمع».</div>'; return; }
    host.innerHTML = hits.map(function (r) {
      return '<a class="res" href="' + r.href + '"><span class="r-sub">' + esc(r.sub || r.kind) + '</span>' +
        '<span class="r-t">' + esc(r.title) + '</span><span class="go" style="color:#C3BBAD">‹</span></a>';
    }).join("");
  }

  function wireSearch() {
    var input = $("q"), out = $("results");
    if (!input) return;
    var start = qs("q");
    if (start) input.value = start;
    renderResults(out, input.value);
    input.addEventListener("input", function () { renderResults(out, input.value); });
    if ($("searchPage")) {
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { var v = input.value.trim(); history.replaceState(null, "", "search.html?q=" + encodeURIComponent(v)); }
      });
      if (start) document.title = "بحث: " + start + " — " + PLATFORM.name;
    }
  }

  /* ---------- صفحة المادة ---------- */
  function initSubject() {
    var head = $("subHead");
    if (!head) return;
    var s = subjectById(qs("id")) || SUBJECTS[0];
    var all = lessonsOf(s.id);
    var done = doneIn(s.id);
    var pct = all.length ? Math.round((done / all.length) * 100) : 0;
    var next = all.filter(function (l) { return starsOf(l.id) === 0; })[0];

    document.title = s.name + " — " + PLATFORM.name;
    head.style.setProperty("--sc", s.color);
    head.style.setProperty("--soft", s.soft);
    head.innerHTML = '<span class="ic">' + ic(s.icon) + "</span><div><h1>" + s.name + "</h1>" +
      "<small>" + PLATFORM.grade + " · " + PLATFORM.term + " · " + ar(all.length) + " دروس</small></div>";

    var t = trackOf(s.id);
    var bc = $("backText"); if (bc) bc.textContent = t.name;

    var pc = $("progressCard");
    pc.style.setProperty("--sc", s.color);
    pc.innerHTML = '<div class="p-top"><span>خلّصت <b>' + ar(done) + "</b> من " + ar(all.length) + " دروس</span><span>" + ar(pct) + "٪</span></div>" +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>';

    $("list").innerHTML = all.map(function (l, i) {
      var st = starsOf(l.id), isNext = next && next.id === l.id;
      var cls = st > 0 ? "row done" : (isNext ? "row next" : "row");
      var badge = st > 0 ? '<span class="badge gold">⭐ ' + ar(st) + "</span>" : (isNext ? '<span class="badge">كمّل</span>' : '<span class="go">‹</span>');
      return '<a class="' + cls + '" href="lesson.html?id=' + l.id + '">' +
        '<span class="n">' + (st > 0 ? ic("check") : ar(i + 1)) + "</span>" +
        '<span class="b"><strong>' + l.title + "</strong><small>فيديو · " + ar(l.minutes) + " دقايق · لعبة ٣ أسئلة</small></span>" +
        badge + "</a>";
    }).join("");

    var g = $("gameSlot");
    if (g) {
      var games = all.filter(function (l) { return GAMES && GAMES[l.id]; }).length;
      g.innerHTML = '<div class="sec"><h2>ألعاب المادة</h2><span class="sec-note">لعبة بعد كل درس</span></div>' +
        '<a class="sub" href="game.html?subject=' + s.id + '" style="--sc:' + s.color + ";--soft:" + s.soft + '">' +
        '<span class="sub-top"><span class="ic">' + ic("star") + "</span>" +
        '<span class="st"><strong>ألعاب ' + s.name + "</strong><small>" + ar(games) + " لعبة · خلّصت " + ar(done) + "</small></span>" +
        '<span class="go">‹</span></span></a>';
    }
  }

  /* ---------- صفحة الدرس ---------- */
  function initLesson() {
    var player = $("player");
    if (!player) return;
    var l = lessonById(qs("id")) || LESSONS[0];
    var s = subjectById(l.subject) || SUBJECTS[0];
    var prev = null, next = nextLessonOf(l);
    var sib = lessonsOf(l.subject), i = sib.indexOf(l);
    if (i > 0) prev = sib[i - 1];

    visit(l.id);
    document.title = l.title + " — " + s.name;
    $("backLink").href = "subject.html?id=" + s.id;
    $("backText").textContent = s.name;

    if (l.video) {
      player.innerHTML = '<iframe src="https://www.youtube.com/embed/' + l.video + '" title="' + esc(l.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    } else {
      player.innerHTML = '<div class="inner"><span class="play">' + ic("play") + '</span><span class="label">مكان الفيديو</span>' +
        '<span class="hint">الفيديو هيتحمّل من يوتيوب لما الدرس يترفع</span></div>';
    }

    $("lessonTitle").textContent = l.title;
    $("chips").innerHTML = '<span class="chip brand">' + s.name + '</span><span class="chip">' + ar(l.minutes) + " دقايق</span>" +
      '<span class="chip">' + PLATFORM.grade + "</span>" + (starsOf(l.id) ? '<span class="chip">⭐ ' + ar(starsOf(l.id)) + "</span>" : "");
    $("desc").textContent = l.desc;
    $("learnList").innerHTML = (l.learn || []).map(function (t) { return "<li>" + ic("check") + "<span>" + t + "</span></li>"; }).join("");

    var nav = $("nav"), html = "";
    if (next) html += '<a class="btn primary" href="lesson.html?id=' + next.id + '">الدرس اللي بعده: ' + next.title + ic("chevL") + "</a>";
    else html += '<a class="btn primary" href="subject.html?id=' + s.id + '">' + ic("chevL") + "خلّصت دروس المادة</a>";
    if (prev) html += '<a class="btn" href="lesson.html?id=' + prev.id + '">' + ic("chevR") + "الدرس اللي قبله</a>";
    html += '<a class="btn ghost" href="game.html?id=' + l.id + '">العب لعبة الدرس</a>';
    nav.innerHTML = html;

    var g = $("gameSlot");
    if (g && GAMES && GAMES[l.id]) {
      var st = starsOf(l.id), total = GAMES[l.id].qs.length;
      g.innerHTML = '<a class="sub" href="game.html?id=' + l.id + '" style="--sc:' + s.color + ";--soft:" + s.soft + '">' +
        '<span class="sub-top"><span class="ic">' + ic("star") + "</span>" +
        '<span class="st"><strong>' + (st ? "العب اللعبة تاني" : "جرّب لعبة الدرس") + "</strong><small>" +
        (st ? "أحسن نتيجة: " + ar(st) + " من " + ar(total) + " نجوم" : "٣ أسئلة على الدرس · نجمة لكل سؤال") +
        '</small></span><span class="go">‹</span></span></a>';
    }
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    document.querySelectorAll("[data-name]").forEach(function (el) { el.textContent = PLATFORM.name; });
    document.querySelectorAll("[data-grade]").forEach(function (el) { el.textContent = PLATFORM.grade; });
    document.querySelectorAll("[data-free]").forEach(function (el) { el.textContent = PLATFORM.freeNote; });
    document.querySelectorAll("[data-tagline]").forEach(function (el) { el.textContent = PLATFORM.tagline || ""; });
    initHome(); initSubject(); initLesson(); wireSearch();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.Nagham = { ar: ar, starsOf: starsOf, setStars: setStars };
})();
