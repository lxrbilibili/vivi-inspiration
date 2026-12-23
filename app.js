(function () {
  "use strict";
  var DATA = window.LIBRARY_DATA || { categories: [], entries: [] };
  var entries = DATA.entries.slice().sort(function (a, b) { return a.id.localeCompare(b.id); });
  var TYPE_LABEL = { video: "视频", carousel: "轮播", image: "单图" };
  var state = { cat: "全部", q: "", current: null, slide: 0 };

  var $ = function (id) { return document.getElementById(id); };
  var grid = $("grid"), filters = $("filters"), overlay = $("overlay"), detail = $("detail");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function coverOf(e) {
    var m = e.media || {};
    if (m.type === "video") return m.poster || null;
    return (m.images && m.images[0]) || null;
  }
  function typeLabel(e) {
    var m = e.media || {};
    if (m.type === "carousel") return "轮播 · " + m.images.length + " 张";
    return TYPE_LABEL[m.type] || "";
  }
  function inCat(e, cat) { return cat === "全部" || (e.categories || []).indexOf(cat) !== -1; }
  function matches(e, q) {
    if (!q) return true;
    q = q.trim().toLowerCase();
    if (!q) return true;
    if (/^\d{1,2}$/.test(q)) {
      var n = q.length === 1 ? "0" + q : q;
      if (e.id === n) return true;
    }
    var hay = [e.id, e.title, e.account, e.handle, e.caption, (e.categories || []).join(" "), e.visual, e.use].join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  }
  function visible() { return entries.filter(function (e) { return inCat(e, state.cat) && matches(e, state.q); }); }

  function renderFilters() {
    var cats = ["全部"].concat(DATA.categories || []);
    filters.innerHTML = cats.map(function (c) {
      var n = entries.filter(function (e) { return inCat(e, c); }).length;
      return '<button class="chip' + (state.cat === c ? " active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + '<span class="n">' + n + "</span></button>";
    }).join("");
  }

  function renderGrid() {
    var list = visible();
    $("count").textContent = "共 " + list.length + " 条" + (list.length !== entries.length ? " / 全部 " + entries.length + " 条" : "");
    if (!list.length) { grid.innerHTML = '<div class="empty">没有符合条件的条目</div>'; return; }
    grid.innerHTML = list.map(function (e) {
      var cover = coverOf(e);
      var mediaHtml = cover ? '<img loading="lazy" src="' + esc(cover) + '" alt="' + esc(e.id + " " + e.title) + '">' : "";
      var cats = (e.categories || []).map(function (c, i) { return '<span class="tag' + (i ? " secondary" : "") + '">' + esc(c) + "</span>"; }).join("");
      var date = e.date ? esc(e.date) : '<span class="unknown">发布日期未知</span>';
      var cap = e.caption ? esc(e.caption.replace(/^\.[\s\n]*/, "")) : '<span class="unknown">无 caption</span>';
      return '<button class="card" data-id="' + esc(e.id) + '">' +
        '<div class="cover">' + mediaHtml +
          '<span class="num">' + esc(e.id) + "</span>" +
          '<span class="badge">' + esc(typeLabel(e)) + "</span>" +
          (e.type === "video" ? '<span class="play"></span>' : "") +
        "</div>" +
        '<div class="meta"><h2>' + esc(e.title) + "</h2>" +
          '<div class="row"><span>' + esc(e.account || "") + "</span><span>" + date + "</span></div>" +
          '<div class="cap-preview">' + cap + "</div>" +
          '<div class="cats">' + cats + "</div>" +
        "</div></button>";
    }).join("");
  }

  function block(title, text, cls) {
    if (!text) return "";
    return '<section class="block ' + (cls || "") + '"><h3>' + esc(title) + '</h3><div class="text">' + esc(text) + "</div></section>";
  }

  function stageHtml(e) {
    var m = e.media || {};
    if (m.type === "video") {
      return '<video controls playsinline preload="metadata"' + (m.poster ? ' poster="' + esc(m.poster) + '"' : "") + ' src="' + esc(m.video) + '"></video>';
    }
    var imgs = m.images || [];
    if (m.type === "carousel") {
      var i = state.slide;
      return '<img id="slideImg" src="' + esc(imgs[i]) + '" alt="第 ' + (i + 1) + ' 张">' +
        '<button class="car-nav prev" data-slide="-1" aria-label="上一张">‹</button>' +
        '<button class="car-nav next" data-slide="1" aria-label="下一张">›</button>' +
        '<span class="car-count">' + (i + 1) + " / " + imgs.length + "</span>" +
        '<div class="dots">' + imgs.map(function (_, k) { return '<span class="' + (k === i ? "on" : "") + '"></span>'; }).join("") + "</div>" +
        '<div class="thumbs">' + imgs.map(function (s, k) { return '<img data-goto="' + k + '" src="' + esc(s) + '" class="' + (k === i ? "on" : "") + '" alt="">'; }).join("") + "</div>";
    }
    return imgs.length ? '<img src="' + esc(imgs[0]) + '" alt="' + esc(e.title) + '">' : '<span style="color:#fff">没有画面文件</span>';
  }

  function renderDetail() {
    var e = state.current;
    if (!e) return;
    var cats = (e.categories || []).map(function (c, i) { return '<span class="tag' + (i ? " secondary" : "") + '">' + esc(c) + "</span>"; }).join("");
    var acct = esc(e.account || "未知") + (e.handle && e.account && e.account.indexOf(e.handle) === -1 ? ' <span style="color:var(--muted)">@' + esc(e.handle) + "</span>" : "");
    var dateHtml = e.date ? esc(e.date) : '<span class="unknown">发布日期未知</span>' + (e.dateNote ? '<div class="note">' + esc(e.dateNote) + "</div>" : "");
    var capHtml = e.caption ? '<div class="caption">' + esc(e.caption) + "</div>" : '<div class="caption unknown">无 caption</div>';
    if (e.captionNote) capHtml += '<div class="note">' + esc(e.captionNote) + "</div>";
    var link = e.url ? '<a class="linkbtn" href="' + esc(e.url) + '" target="_blank" rel="noopener">打开原帖 ↗</a>' : '<span class="unknown">无原帖链接（Sherry 直接发的截图）</span>';
    var tr = e.transcript && e.transcript.text ? '<details class="transcript"><summary>' + esc(e.transcript.label || "原文") + '</summary><div class="caption">' + esc(e.transcript.text) + "</div></details>" : "";
    detail.innerHTML =
      '<button class="close" id="closeBtn" aria-label="关闭">×</button>' +
      '<div class="stage" id="stage">' + stageHtml(e) + "</div>" +
      '<div class="info">' +
        '<div class="head"><span class="big">' + esc(e.id) + "</span><h2>" + esc(e.title) + "</h2></div>" +
        '<dl class="facts">' +
          "<dt>账号</dt><dd>" + acct + "</dd>" +
          "<dt>发布日期</dt><dd>" + dateHtml + "</dd>" +
          "<dt>形式</dt><dd>" + esc(typeLabel(e)) + "</dd>" +
          '<dt>分类</dt><dd><div class="cats">' + cats + "</div></dd>" +
        "</dl>" +
        '<section class="block"><h3>原帖 CAPTION</h3>' + capHtml + "</section>" +
        block("画面说明", e.visual) +
        block("SHERRY 的用途 / 说明", e.use) +
        block("注意", e.caution, "caution") +
        block("补充", e.extra) +
        tr +
        '<section class="block"><h3>原帖链接</h3>' + link + "</section>" +
      "</div>";
    bindStage();
  }

  function goSlide(delta, abs) {
    var e = state.current;
    if (!e || e.media.type !== "carousel") return;
    var n = e.media.images.length;
    state.slide = abs != null ? abs : (state.slide + delta + n) % n;
    var stage = $("stage");
    var v = stage; // re-render stage only
    stage.innerHTML = stageHtml(e);
    bindStage();
  }

  function bindStage() {
    var stage = $("stage");
    if (!stage) return;
    stage.querySelectorAll("[data-slide]").forEach(function (b) {
      b.onclick = function (ev) { ev.stopPropagation(); goSlide(parseInt(b.getAttribute("data-slide"), 10)); };
    });
    stage.querySelectorAll("[data-goto]").forEach(function (b) {
      b.onclick = function (ev) { ev.stopPropagation(); goSlide(0, parseInt(b.getAttribute("data-goto"), 10)); };
    });
    stage.querySelectorAll("img").forEach(function (img) {
      if (img.closest(".thumbs")) return;
      img.onclick = function () { var lb = $("lightbox"); lb.querySelector("img").src = img.src; lb.classList.add("open"); };
    });
    var x0 = null;
    stage.ontouchstart = function (ev) { x0 = ev.touches[0].clientX; };
    stage.ontouchend = function (ev) {
      if (x0 == null) return;
      var dx = ev.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) goSlide(dx < 0 ? 1 : -1);
    };
  }

  function openDetail(id, push) {
    var e = entries.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    state.current = e; state.slide = 0;
    renderDetail();
    overlay.classList.add("open");
    overlay.scrollTop = 0;
    document.body.style.overflow = "hidden";
    if (push !== false) { try { history.replaceState(null, "", "#" + id); } catch (err) {} }
  }
  function closeDetail() {
    overlay.querySelectorAll("video").forEach(function (v) { v.pause(); });
    overlay.classList.remove("open");
    document.body.style.overflow = "";
    state.current = null;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (err) {}
  }
  function step(d) {
    if (!state.current) return;
    var list = visible();
    if (list.indexOf(state.current) === -1) list = entries;
    var i = list.indexOf(state.current);
    var nx = list[(i + d + list.length) % list.length];
    openDetail(nx.id);
  }

  filters.addEventListener("click", function (ev) {
    var b = ev.target.closest(".chip"); if (!b) return;
    state.cat = b.getAttribute("data-cat");
    renderFilters(); renderGrid();
  });
  $("search").addEventListener("input", function (ev) { state.q = ev.target.value; renderGrid(); });
  grid.addEventListener("click", function (ev) {
    var c = ev.target.closest(".card"); if (c) openDetail(c.getAttribute("data-id"));
  });
  overlay.addEventListener("click", function (ev) {
    if (ev.target === overlay || ev.target.id === "closeBtn") closeDetail();
  });
  $("stepPrev").onclick = function () { step(-1); };
  $("stepNext").onclick = function () { step(1); };
  $("lightbox").onclick = function () { $("lightbox").classList.remove("open"); };
  document.addEventListener("keydown", function (ev) {
    if ($("lightbox").classList.contains("open")) { if (ev.key === "Escape") $("lightbox").classList.remove("open"); return; }
    if (!state.current) return;
    if (ev.key === "Escape") closeDetail();
    else if (ev.key === "ArrowRight") { if (state.current.media.type === "carousel") goSlide(1); }
    else if (ev.key === "ArrowLeft") { if (state.current.media.type === "carousel") goSlide(-1); }
  });

  window.addEventListener("hashchange", function () {
    var hh = (location.hash || "").replace("#", "");
    if (/^\d{1,2}$/.test(hh)) openDetail(hh.length === 1 ? "0" + hh : hh, false);
  });
  renderFilters();
  renderGrid();
  var h = (location.hash || "").replace("#", "");
  if (/^\d{1,2}$/.test(h)) openDetail(h.length === 1 ? "0" + h : h, false);
})();
