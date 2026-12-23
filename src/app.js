(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "House lights" : "Lights down"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("banned-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["la", "#laws"], ["ba", "#banned"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the stamp desk: read the claim, call it, and down comes the stamp */
  var bn = $("bn");
  if (bn) {
    var cards = JSON.parse($("bn-d").textContent), at = 0, hit = 0, seen = 0, ac = null, yes = $("bn-y"), no = $("bn-n"), nx = $("bn-x"), cl = $("bn-c"), st = $("bn-s"), rs = $("bn-r"), tl = $("bn-t"), card = $("bn-card");
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (var i = cards.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cards[i]; cards[i] = cards[j]; cards[j] = t; }
    function audio() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); } catch (e) {} return ac; }
    function hiss(at, f, q, v, d, type) { var n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d * 1.5), ac.sampleRate), x = b.getChannelData(0), k = ac.createBiquadFilter(), g = ac.createGain(); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; n.buffer = b; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0005, at + d); n.connect(k); k.connect(g); g.connect(ac.destination); n.start(at); n.stop(at + d); }
    function thunk() { if (!audio()) return; var t = ac.currentTime + .09, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .13); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + .24); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .26); hiss(t, 900, .6, .5, .07, "lowpass"); hiss(t, 2600, .8, .12, .03, "bandpass"); }
    function slide() { if (!audio()) return; hiss(ac.currentTime + .01, 3800, .5, .07, .16, "bandpass"); }
    function show() {
      var c = cards[at]; card.classList.remove("done", "in"); void card.offsetWidth; if (!calm) card.classList.add("in");
      cl.textContent = c.c; st.textContent = ""; st.className = "bn-s"; rs.textContent = ""; rs.hidden = true; yes.hidden = no.hidden = false; nx.hidden = true;
    }
    function call(v) {
      var c = cards[at]; seen++; if (v === c.r) hit++; thunk();
      st.textContent = c.s; st.className = "bn-s " + (c.r ? "yes" : "no") + (calm ? "" : " hit"); st.style.setProperty("--a", (Math.random() * 14 - 11).toFixed(1) + "deg");
      rs.hidden = false; rs.textContent = (v === c.r ? "Right. " : c.r ? "It's real. " : "No such law. ") + c.w + " "; var a = document.createElement("a"); a.href = c.u; a.textContent = c.k || "Read more"; rs.appendChild(a);
      card.classList.add("done"); yes.hidden = no.hidden = true; nx.hidden = false; nx.textContent = at === cards.length - 1 ? "Shuffle" : "Next"; tl.textContent = hit + " of " + seen; nx.focus({preventScroll: true});
    }
    yes.addEventListener("click", function () { call(true); }); no.addEventListener("click", function () { call(false); });
    nx.addEventListener("click", function () { slide(); at++; if (at >= cards.length) { at = hit = seen = 0; tl.textContent = ""; cards.sort(function () { return Math.random() - .5; }); } show(); yes.focus({preventScroll: true}); });
    show();
  }
  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }
})();
