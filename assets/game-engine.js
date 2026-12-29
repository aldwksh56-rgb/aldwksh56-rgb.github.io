/* ===========================================================
   محرّك اللعبة — منصة نغم التعليمية
   بيقرا الأسئلة من assets/games.js (window.GAMES) ويرسم اللعبة.
   الاستخدام:  NaghamGame.mount(element, { lesson, game, next, backHref, backText })
   ملف عادي، مش محتاج أي مكتبة ولا إنترنت.
   =========================================================== */
(function () {
  var ROOT = (typeof window !== "undefined") ? window : (typeof globalThis !== "undefined" ? globalThis : {});
  var AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- الحفظ (نجوم كل درس) ---------- */
  var KEY = "nagham_games_v1";
  function readStore() {
    try { return JSON.parse(ROOT.localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function writeStore(o) {
    try { ROOT.localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function starsOf(id) { return readStore()[id] || 0; }

  /* ---------- الصوت (اختياري) ---------- */
  var soundOn = true;
  try { if (ROOT.localStorage.getItem("nagham_sound") === "0") soundOn = false; } catch (e) {}
  var actx = null;
  function tone(freq, dur, type, delay) {
    if (!soundOn) return;
    try {
      var AC = ROOT.AudioContext || ROOT.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      var t0 = actx.currentTime + (delay || 0);
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) {}
  }
  function goodSound() { tone(660, 0.12); tone(880, 0.16, "sine", 0.1); }
  function winSound() { tone(660, 0.12); tone(880, 0.12, "sine", 0.11); tone(1050, 0.22, "sine", 0.22); }
  function badSound() { tone(220, 0.18, "triangle"); }
  function say(text) {
    try {
      if (!ROOT.speechSynthesis) return;
      ROOT.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      var latin = /^[\x00-\x7F\s]+$/.test(text);
      u.lang = latin ? "en-US" : "ar-EG";
      u.rate = latin ? 0.85 : 0.9;
      ROOT.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- بناء الاختيارات ---------- */
  function numberOptions(answer, max) {
    var set = [answer], guard = 0;
    while (set.length < 4 && guard++ < 60) {
      var d = [-2, -1, 1, 2, 3][Math.floor(Math.random() * 5)];
      var v = answer + d;
      if (v >= 0 && v <= max && set.indexOf(v) === -1) set.push(v);
    }
    var g = 0;
    while (set.length < 4 && g++ < 40) { var w = Math.floor(Math.random() * (max + 1)); if (set.indexOf(w) === -1) set.push(w); }
    return shuffle(set);
  }

  /* ---------- المحرّك ---------- */
  function mount(root, opts) {
    opts = opts || {};
    var game = opts.game;
    var lesson = opts.lesson || { id: "", title: "" };
    var qs = (game && game.qs) || [];
    var total = qs.length;

    root.className = (root.className + " ng-app").trim();
    root.setAttribute("dir", "rtl");
    root.innerHTML = "";

    if (!total) {
      var empty = el("div", "ng-card");
      empty.appendChild(el("p", "ng-count", "اللعبة دي هتتضاف قريب."));
      root.appendChild(empty);
      return { destroy: function () { root.innerHTML = ""; } };
    }

    var card = el("div", "ng-card");
    root.appendChild(card);

    var state = { qi: 0, stars: 0, tries: 0, locked: false, done: false, timers: [] };
    var cleanup = [];

    function later(fn, ms) { var t = setTimeout(fn, ms); state.timers.push(t); return t; }
    function clearTimers() { state.timers.forEach(clearTimeout); state.timers = []; }

    /* ----- رأس البطاقة ----- */
    var top = el("div", "ng-top");
    var countEl = el("span", "ng-count");
    var rightBox = el("div", "ng-right");
    var starsEl = el("div", "ng-stars");
    for (var i = 0; i < total; i++) starsEl.appendChild(el("span", null, "⭐"));
    var soundBtn = el("button", "ng-sound", soundOn ? "🔊" : "🔇");
    soundBtn.type = "button";
    soundBtn.setAttribute("aria-label", "الصوت");
    soundBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      soundBtn.textContent = soundOn ? "🔊" : "🔇";
      try { ROOT.localStorage.setItem("nagham_sound", soundOn ? "1" : "0"); } catch (e) {}
      if (soundOn) goodSound();
    });
    rightBox.appendChild(starsEl);
    rightBox.appendChild(soundBtn);
    top.appendChild(countEl);
    top.appendChild(rightBox);
    card.appendChild(top);

    var dots = el("div", "ng-dots");
    for (var d = 0; d < total; d++) dots.appendChild(el("i"));
    card.appendChild(dots);

    var body = el("div", "ng-body");
    card.appendChild(body);

    function paintChrome() {
      countEl.textContent = "سؤال " + ar(Math.min(state.qi + 1, total)) + " من " + ar(total);
      var ds = dots.querySelectorAll("i");
      for (var i = 0; i < ds.length; i++) {
        ds[i].className = i < state.qi ? "win" : (i === state.qi ? "on" : "");
      }
      var ss = starsEl.querySelectorAll("span");
      for (var k = 0; k < ss.length; k++) ss[k].className = k < state.stars ? "on" : "";
    }

    function feedback(text, bad) {
      var fb = body.querySelector(".ng-fb");
      if (!fb) { fb = el("div", "ng-fb"); body.appendChild(fb); }
      fb.textContent = text || "";
      fb.className = "ng-fb" + (bad ? " bad" : "");
      return fb;
    }

    function head(text, sub) {
      var q = el("div", "ng-q");
      q.appendChild(el("h2", null, text));
      if (sub) q.appendChild(el("div", "ng-sub", sub));
      var b = el("button", "ng-say", "🔊 اسمع السؤال");
      b.type = "button";
      b.addEventListener("click", function () { say(text); });
      q.appendChild(b);
      body.appendChild(q);
      return q;
    }

    /* ----- سؤال اختيار ----- */
    function renderPick(s) {
      head(s.q);
      var opts_ = s.options.slice();
      var letters = opts_.every(function (o) { return o.length <= 2; });
      var layout = letters ? ("cols" + opts_.length) : (opts_.length === 2 ? "g2" : "g3");
      var grid = el("div", "ng-opts " + layout);
      opts_.forEach(function (o) {
        var b = el("button", "ng-opt " + (letters ? "ng-letter" : "ng-word"), o);
        b.type = "button";
        b.addEventListener("click", function () { judge(b, o === s.answer, s.answer, grid); });
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }

    /* ----- سؤال عدّ ----- */
    function renderCount(s) {
      head(s.q);
      var shapes = el("div", "ng-shapes");
      for (var i = 0; i < s.n; i++) shapes.appendChild(el("span", null, s.icon || "⭐"));
      body.appendChild(shapes);
      var grid = el("div", "ng-opts row");
      numberOptions(s.n, 10).forEach(function (v) {
        var b = el("button", "ng-opt", ar(v));
        b.type = "button";
        b.addEventListener("click", function () { judge(b, v === s.n, ar(s.n), grid); });
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }

    /* ----- سؤال جمع/طرح ----- */
    function renderSum(s) {
      var terms = [s.a, s.b];
      if (typeof s.c === "number") terms.push(s.c);
      var res = s.op === "−" ? terms[0] - terms[1] : terms.reduce(function (x, y) { return x + y; }, 0);
      head(s.q || "كام الناتج؟");
      var eq = el("div", "ng-eq");
      terms.forEach(function (t, i) {
        if (i) eq.appendChild(el("span", "ng-op", s.op === "−" ? "−" : "+"));
        eq.appendChild(el("span", "ng-num", ar(t)));
      });
      eq.appendChild(el("span", "ng-op", "="));
      eq.appendChild(el("span", "ng-num ng-qm", "؟"));
      body.appendChild(eq);

      var row = el("div", "ng-dotsrow");
      terms.forEach(function (t, i) {
        if (i) return;
        for (var k = 0; k < t; k++) row.appendChild(el("span", null, "●"));
      });
      if (s.op === "−") {
        for (var k2 = 0; k2 < s.b; k2++) {
          var dot = el("span", null, "●");
          dot.style.opacity = "0.18";
          row.appendChild(dot);
        }
      } else if (terms.length > 1) {
        for (var k3 = 0; k3 < terms[1]; k3++) row.appendChild(el("span", null, "○"));
      }
      body.appendChild(row);

      var grid = el("div", "ng-opts row");
      numberOptions(res, 20).forEach(function (v) {
        var b = el("button", "ng-opt", ar(v));
        b.type = "button";
        b.addEventListener("click", function () { judge(b, v === res, ar(res), grid); });
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }

    /* ----- مقارنة مجموعتين ----- */
    function renderCompare(s) {
      head(s.q);
      var wrap = el("div", "ng-two");
      var panels = {};
      var eq = el("button", "ng-equal", "المجموعتين متساويين");
      eq.type = "button";

      var answerPanel = function () {
        if (s.answer === "equal") return eq;
        return panels[s.answer] || panels.left;
      };
      var answerLabel = function () {
        if (s.answer === "equal") return "المجموعتين متساويين";
        var d = s.answer === "right" ? s.right : s.left;
        return "المجموعة اللي فيها " + ar(d.n) + " " + (d.icon || "");
      };
      var reveal = function () { answerPanel().classList.add("right"); };

      var mk = function (side, data) {
        var p = el("button", "ng-panel");
        p.type = "button";
        for (var i = 0; i < data.n; i++) p.appendChild(el("span", null, data.icon || "⭐"));
        panels[side] = p;
        p.addEventListener("click", function () {
          judge(p, s.answer === side, answerLabel(), null, reveal);
        });
        return p;
      };
      wrap.appendChild(mk("left", s.left));
      wrap.appendChild(mk("right", s.right));
      body.appendChild(wrap);

      eq.addEventListener("click", function () {
        judge(eq, s.answer === "equal", answerLabel(), null, reveal);
      });
      body.appendChild(eq);
    }

    /* ----- ترتيب ----- */
    function renderOrder(s) {
      head(s.q);
      var slots = el("div", "ng-slots");
      s.items.forEach(function () { slots.appendChild(el("div", "ng-slot", "؟")); });
      body.appendChild(slots);
      var pool = el("div", "ng-tray");
      var items = s.items.map(function (v, i) { return { v: v, i: i }; });
      var mixed = shuffle(items.slice());
      if (mixed.every(function (o, k) { return o.i === k; }) && mixed.length > 1) mixed.push(mixed.shift());
      var placed = 0;
      mixed.forEach(function (o) {
        var b = el("button", "ng-chip", o.v);
        b.type = "button";
        b.addEventListener("click", function () {
          if (state.locked || b.classList.contains("done")) return;
          if (o.i === placed) {
            var slot = slots.children[placed];
            slot.textContent = o.v;
            slot.className = "ng-slot full";
            b.classList.add("done");
            placed++;
            goodSound();
            feedback("تمام! " + ar(placed) + " من " + ar(s.items.length));
            if (placed === s.items.length) {
              state.locked = true;
              feedback("ترتيب صح! ⭐");
              award();
              later(next, 900);
            }
          } else {
            state.tries++;
            badSound();
            b.classList.add("ng-shake");
            setTimeout(function () { b.classList.remove("ng-shake"); }, 400);
            feedback("مش ده اللي بعده — فكّر تاني", true);
          }
        });
        pool.appendChild(b);
      });
      body.appendChild(pool);
    }

    /* ----- وصّل ----- */
    function renderMatch(s) {
      head(s.q);
      var grid = el("div", "ng-match");
      var colA = el("div", "ng-col"), colB = el("div", "ng-col");
      var selA = null, selB = null, matched = 0;
      var totalPairs = s.pairs.length;

      function makeBtn(text, side) {
        var b = el("button", "ng-mitem", text);
        b.type = "button";
        b.addEventListener("click", function () {
          if (state.locked || b.classList.contains("matched")) return;
          if (side === "a") {
            if (selA) selA.classList.remove("sel");
            selA = b; b.classList.add("sel");
          } else {
            if (selB) selB.classList.remove("sel");
            selB = b; b.classList.add("sel");
          }
          if (selA && selB) check();
        });
        return b;
      }
      function check() {
        var a = selA, b = selB;
        selA = null; selB = null;
        var ok = false;
        for (var i = 0; i < s.pairs.length; i++) {
          if (s.pairs[i][0] === a.textContent && s.pairs[i][1] === b.textContent) ok = true;
        }
        a.classList.remove("sel"); b.classList.remove("sel");
        if (ok) {
          a.classList.add("matched"); b.classList.add("matched");
          matched++;
          goodSound();
          feedback("صح! " + ar(matched) + " من " + ar(totalPairs));
          if (matched === totalPairs) {
            state.locked = true;
            feedback("وصّلت كلهم ⭐");
            award();
            later(next, 900);
          }
        } else {
          state.tries++;
          badSound();
          a.classList.add("ng-shake"); b.classList.add("ng-shake");
          setTimeout(function () { a.classList.remove("ng-shake"); b.classList.remove("ng-shake"); }, 400);
          feedback("مش دول مع بعض — جرّب تاني", true);
        }
      }
      var lefts = shuffle(s.pairs.map(function (p) { return p[0]; }));
      var rights = shuffle(s.pairs.map(function (p) { return p[1]; }));
      lefts.forEach(function (t) { colA.appendChild(makeBtn(t, "a")); });
      rights.forEach(function (t) { colB.appendChild(makeBtn(t, "b")); });
      grid.appendChild(colA); grid.appendChild(colB);
      body.appendChild(grid);
    }

    /* ----- الحكم على إجابة ----- */
    function award() {
      if (state.tries === 0) state.stars++;
      paintChrome();
    }
    function judge(btn, correct, rightText, grid, reveal) {
      if (state.locked) return;
      if (correct) {
        state.locked = true;
        if (btn) btn.classList.add("right");
        goodSound();
        feedback(state.tries === 0 ? "صح! ⭐" : "صح!");
        award();
        later(next, 850);
      } else {
        state.tries++;
        badSound();
        if (btn) {
          btn.classList.add("wrong");
          btn.classList.add("ng-shake");
          setTimeout(function () { btn.classList.remove("ng-shake"); }, 400);
        }
        if (state.tries >= 2) {
          state.locked = true;
          if (reveal) reveal();
          if (grid) {
            var bs = grid.querySelectorAll(".ng-opt");
            for (var i = 0; i < bs.length; i++) if (bs[i].textContent === rightText) bs[i].classList.add("right");
          }
          feedback("الإجابة الصح: " + rightText, true);
          later(next, 1500);
        } else {
          feedback("قربت… جرّب تاني", true);
        }
      }
    }

    /* ----- بين الأسئلة ----- */
    function next() {
      clearTimers();
      state.qi++;
      state.tries = 0;
      state.locked = false;
      if (state.qi >= total) return finish();
      renderQuestion();
    }

    function renderQuestion() {
      body.innerHTML = "";
      paintChrome();
      var s = qs[state.qi];
      if (!s) return finish();
      if (s.kind === "pick") renderPick(s);
      else if (s.kind === "count") renderCount(s);
      else if (s.kind === "sum") renderSum(s);
      else if (s.kind === "compare") renderCompare(s);
      else if (s.kind === "order") renderOrder(s);
      else if (s.kind === "match") renderMatch(s);
      else renderPick({ q: s.q || "سؤال", options: ["تمام"], answer: "تمام" });
      body.appendChild(el("div", "ng-fb"));
    }

    /* ----- الشاشة الأخيرة ----- */
    function finish() {
      state.done = true;
      var best = Math.max(starsOf(lesson.id), state.stars);
      var store = readStore();
      store[lesson.id] = best;
      writeStore(store);

      body.innerHTML = "";
      countEl.textContent = "خلصت اللعبة";
      var ds = dots.querySelectorAll("i");
      for (var i = 0; i < ds.length; i++) ds[i].className = "win";

      var box = el("div", "ng-done");
      var conf = el("div", "ng-confetti");
      var colors = ["#0E6B5B", "#B4661F", "#2C5F8A", "#5B4B8A", "#E0A33E"];
      for (var c = 0; c < 22; c++) {
        var p = el("i");
        p.style.left = Math.round(Math.random() * 96) + "%";
        p.style.background = colors[c % colors.length];
        p.style.animationDelay = (Math.random() * 0.5).toFixed(2) + "s";
        p.style.animationDuration = (1.2 + Math.random() * 0.9).toFixed(2) + "s";
        conf.appendChild(p);
      }
      box.appendChild(conf);

      box.appendChild(el("div", "ng-stamp", "خلصت الدرس"));
      var stars = el("div", "ng-bigstars");
      for (var s2 = 0; s2 < total; s2++) stars.appendChild(el("span", null, s2 < state.stars ? "⭐" : "☆"));
      box.appendChild(stars);
      box.appendChild(el("h3", null, "جاوبت " + ar(state.stars) + " من " + ar(total) + " صح"));

      var msg = "خلّينا نجرّب تاني، وخلّي ماما أو بابا يسألك السؤال بصوت عالي.";
      if (state.stars === total) msg = "ممتاز! إنت فهمت الدرس كله.";
      else if (state.stars >= Math.ceil(total / 2)) msg = "حلو أوي! جرّب تاني وتطلع كلها صح.";
      box.appendChild(el("p", null, msg));
      if (best > 0) box.appendChild(el("p", null, "أحسن نتيجة ليك في الدرس: " + ar(best) + " من " + ar(total)));

      var actions = el("div", "ng-actions");
      var again = el("button", "ng-btn primary", "العب تاني");
      again.type = "button";
      again.addEventListener("click", function () { reset(); });
      actions.appendChild(again);

      if (opts.next && opts.next.id) {
        var nb = el("a", "ng-btn", "الدرس اللي بعده: " + opts.next.title);
        nb.href = "lesson.html?id=" + encodeURIComponent(opts.next.id);
        if (opts.onNext) { nb.addEventListener("click", function (ev) { ev.preventDefault(); opts.onNext(); }); }
        actions.appendChild(nb);
      }
      if (opts.backHref) {
        var bb = el("a", "ng-btn ghost", opts.backText || "رجوع للدروس");
        bb.href = opts.backHref;
        actions.appendChild(bb);
      }
      box.appendChild(actions);
      body.appendChild(box);
      winSound();
    }

    function reset() {
      clearTimers();
      state.qi = 0; state.stars = 0; state.tries = 0; state.locked = false; state.done = false;
      paintChrome();
      renderQuestion();
    }

    paintChrome();
    renderQuestion();

    return {
      destroy: function () { clearTimers(); try { ROOT.speechSynthesis && ROOT.speechSynthesis.cancel(); } catch (e) {} root.innerHTML = ""; }
    };
  }

  /* ---------- كارت اللعبة في صفحة الدرس وصفحة المادة ---------- */
  function lessonCard(lessonId, lessonTitle) {
    var s = starsOf(lessonId);
    var game = ROOT.GAMES && ROOT.GAMES[lessonId];
    var total = game ? game.qs.length : 3;
    var meta = s > 0 ? ("خلصتها · " + ar(s) + " من " + ar(total) + " نجوم") : "٣ أسئلة قصيرة بعد الدرس";
    var a = document.createElement("a");
    a.className = "card";
    a.href = "game.html?id=" + encodeURIComponent(lessonId);
    a.style.cssText = "--sc:#0E6B5B;--soft:#E6F0EB";
    a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:#0E6B5B;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><path d="M7 4h10a2 2 0 0 1 2 2v14l-7-3-7 3V6a2 2 0 0 1 2-2z"/><path d="M9.5 9.5l1.7 1.7 3.3-3.4"/></svg></span>' +
      '<span class="body"><strong>لعبة الدرس</strong><small>' + meta + '</small></span>' +
      '<span class="go">‹</span>';
    return a;
  }

  function autoWire() {
    var slot = document.getElementById("gameSlot");
    if (!slot) return;
    var m = location.search.match(/[?&]id=([^&]+)/);
    var id = m ? decodeURIComponent(m[1]) : "";
    var list = (typeof LESSONS !== "undefined" && LESSONS) ? LESSONS : [];
    var lesson = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) lesson = list[i];

    if (lesson && ROOT.GAMES && ROOT.GAMES[lesson.id]) {
      slot.innerHTML = "";
      var title = document.createElement("div");
      title.className = "sec-title";
      title.innerHTML = "<h2>جرّب اللعبة</h2><span>٣ أسئلة على الدرس</span>";
      slot.appendChild(title);
      slot.appendChild(lessonCard(lesson.id, lesson.title));
      return;
    }

    /* صفحة المادة: كارت لكل ألعاب المادة */
    var subs = (typeof SUBJECTS !== "undefined" && SUBJECTS) ? SUBJECTS : [];
    for (var k = 0; k < subs.length; k++) {
      if (subs[k].id !== id) continue;
      var s = subs[k];
      var games = list.filter(function (l) { return l.subject === s.id && ROOT.GAMES && ROOT.GAMES[l.id]; });
      if (!games.length) return;
      var done = games.filter(function (l) { return starsOf(l.id) > 0; }).length;
      var a = document.createElement("a");
      a.className = "card";
      a.href = "game.html?subject=" + encodeURIComponent(s.id);
      a.style.cssText = "--sc:" + s.color + ";--soft:" + s.soft;
      a.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:' + s.color + ';stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><path d="M7 4h10a2 2 0 0 1 2 2v14l-7-3-7 3V6a2 2 0 0 1 2-2z"/><path d="M9.5 9.5l1.7 1.7 3.3-3.4"/></svg></span>' +
        '<span class="body"><strong>ألعاب ' + s.name + '</strong><small>لعبة قصيرة بعد كل درس · خلّصت ' + ar(done) + ' من ' + ar(games.length) + '</small></span>' +
        '<span class="go">‹</span>';
      slot.innerHTML = "";
      var t2 = document.createElement("div");
      t2.className = "sec-title";
      t2.innerHTML = "<h2>الألعاب</h2><span>لعبة بعد كل درس</span>";
      slot.appendChild(t2);
      slot.appendChild(a);
      return;
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", autoWire);
    else autoWire();
  }

  ROOT.NaghamGame = { mount: mount, stars: starsOf, has: function (id) { return !!(ROOT.GAMES && ROOT.GAMES[id]); }, ar: ar };
})();
