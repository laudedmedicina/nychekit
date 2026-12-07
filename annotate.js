// annotate.js — NycheKit annotation layer
// Floating pen / highlighter / eraser toolbar on the right edge of the screen.
// Selecting a drawing tool "freezes" the page (locks scroll + captures input) so you
// can draw cleanly over the content. The Cursor tool unfreezes the page again.
// Self-contained: injects its own styles + DOM, no markup changes required.
// DOM is built programmatically (no innerHTML); all icon SVGs are static literals.
(function () {
  'use strict';
  if (window.__nuraAnnotate) return;            // guard against double-load
  window.__nuraAnnotate = true;

  // ── Tool config ──────────────────────────────────────────────────────────
  var PEN_WIDTH = 3;
  var HL_WIDTH = 18;
  var ERASER_WIDTH = 28;
  var HL_ALPHA = 0.35;
  var UNDO_LIMIT = 25;
  var COLORS = ['#1A6FAA', '#E0322E', '#1F9D55', '#E8A317', '#0D2136', '#FFFFFF'];

  // ── State ────────────────────────────────────────────────────────────────
  var tool = 'cursor';            // 'cursor' | 'pen' | 'highlighter' | 'eraser'
  var color = COLORS[1];          // active stroke color
  var frozen = false;             // page frozen for drawing?
  var drawing = false;
  var points = [];
  var undoStack = [];
  var dpr = Math.max(1, window.devicePixelRatio || 1);

  // ── DOM helpers (no innerHTML) ─────────────────────────────────────────────
  var SVGNS = 'http://www.w3.org/2000/svg';
  // Build an <svg> node from a compact spec: { vb, w, sw, paths:[...], ... }
  function svg(spec) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', spec.vb || '0 0 24 24');
    s.setAttribute('width', spec.w || 17);
    s.setAttribute('height', spec.w || 17);
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', spec.sw || 1.8);
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    (spec.el || []).forEach(function (e) {
      var node = document.createElementNS(SVGNS, e[0]);
      for (var k in e[1]) node.setAttribute(k, e[1][k]);
      s.appendChild(node);
    });
    return s;
  }
  function el(tag, props) {
    var n = document.createElement(tag);
    if (props) for (var k in props) {
      if (k === 'class') n.className = props[k];
      else if (k === 'text') n.textContent = props[k];
      else if (k.indexOf('data-') === 0) n.setAttribute(k, props[k]);
      else n[k] = props[k];
    }
    return n;
  }

  // ── Icon specs ─────────────────────────────────────────────────────────────
  var ICON = {
    cursor: { el: [['path', { d: 'm3 3 7.07 17 2.51-7.39L20 10.07z' }]] },
    pen: { el: [
      ['path', { d: 'M12 19l7-7 3 3-7 7-3-3z' }],
      ['path', { d: 'M18 13l-1.5-7.5L2 2l3.5 14.5L13 18z' }],
      ['path', { d: 'M2 2l7.586 7.586' }],
      ['circle', { cx: 11, cy: 11, r: 2 }]
    ] },
    highlighter: { el: [
      ['path', { d: 'm9 11-6 6v3h9l3-3' }],
      ['path', { d: 'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4' }]
    ] },
    eraser: { el: [
      ['path', { d: 'm7 21-4.3-4.3a1 1 0 0 1 0-1.4L13 4.7a2.4 2.4 0 0 1 3.3 0l4 4a2.4 2.4 0 0 1 0 3.3L12.6 19' }],
      ['path', { d: 'M22 21H7' }],
      ['path', { d: 'm5 11 9 9' }]
    ] },
    undo: { w: 16, el: [['path', { d: 'M3 7v6h6' }], ['path', { d: 'M3 13a9 9 0 1 0 3-7.7L3 8' }]] },
    clear: { w: 16, el: [
      ['path', { d: 'M3 6h18' }],
      ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }],
      ['path', { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }]
    ] },
    grip: { w: 16, sw: 2, el: [
      ['circle', { cx: 9, cy: 6, r: 1 }], ['circle', { cx: 15, cy: 6, r: 1 }],
      ['circle', { cx: 9, cy: 12, r: 1 }], ['circle', { cx: 15, cy: 12, r: 1 }],
      ['circle', { cx: 9, cy: 18, r: 1 }], ['circle', { cx: 15, cy: 18, r: 1 }]
    ] },
    chevronLeft: { w: 16, sw: 2.2, el: [['path', { d: 'M15 18l-6-6 6-6' }]] }
  };

  // ── Styles ───────────────────────────────────────────────────────────────
  var css = document.createElement('style');
  css.textContent = [
    '#nura-annot-canvas-wrap{position:fixed;inset:0;z-index:9000;pointer-events:none}',
    '#nura-annot-base,#nura-annot-live{position:absolute;inset:0;width:100%;height:100%}',
    'body.nura-annot-frozen{overflow:hidden!important}',
    'body.nura-annot-drawing #nura-annot-canvas-wrap{pointer-events:auto;cursor:crosshair}',
    '#nura-annot-hint{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:9300;',
    '  background:var(--surface,#fff);color:var(--gold,#1A6FAA);border:0.5px solid var(--border-hover,rgba(26,111,170,.45));',
    '  border-radius:20px;padding:0.3rem 0.9rem;font:500 0.7rem/1 "DM Sans",sans-serif;letter-spacing:0.05em;',
    '  box-shadow:0 6px 24px var(--shadow,rgba(0,0,0,.12));display:none;align-items:center;gap:0.5rem;pointer-events:none}',
    '#nura-annot-hint.show{display:flex;animation:nuraAnnotFade .25s ease}',
    '@keyframes nuraAnnotFade{from{opacity:0;transform:translate(-50%,-6px)}to{opacity:1;transform:translate(-50%,0)}}',
    '#nura-annot-hint .dot{width:6px;height:6px;border-radius:50%;background:var(--gold,#1A6FAA);animation:nuraAnnotPulse 1.4s ease infinite}',
    '@keyframes nuraAnnotPulse{0%,100%{opacity:1}50%{opacity:.25}}',
    '#nura-annot-bar{position:fixed;top:50%;right:0;transform:translateY(-50%);z-index:9200;',
    '  display:flex;flex-direction:column;align-items:center;gap:0.25rem;padding:0.4rem 0.35rem;',
    '  background:var(--surface,#fff);border:0.5px solid var(--border,rgba(26,111,170,.15));border-right:none;',
    '  border-radius:12px 0 0 12px;box-shadow:0 8px 32px var(--shadow,rgba(0,0,0,.12));',
    '  transition:transform .28s cubic-bezier(.4,0,.2,1)}',
    '#nura-annot-bar.collapsed{transform:translateY(-50%) translateX(110%);box-shadow:none;pointer-events:none}',
    // pull-tab: the only thing left on the edge once the bar is hidden
    '#nura-annot-tab{position:fixed;top:50%;right:0;transform:translateY(-50%) translateX(110%);z-index:9200;',
    '  width:22px;height:56px;display:flex;align-items:center;justify-content:center;cursor:pointer;',
    '  background:var(--surface,#fff);border:0.5px solid var(--border,rgba(26,111,170,.15));border-right:none;',
    '  border-radius:10px 0 0 10px;box-shadow:-4px 0 18px var(--shadow,rgba(0,0,0,.12));',
    '  color:var(--text-muted,#4A6E8A);transition:transform .28s cubic-bezier(.4,0,.2,1),color .18s}',
    '#nura-annot-tab.show{transform:translateY(-50%) translateX(0)}',
    '#nura-annot-tab:hover{color:var(--gold,#1A6FAA)}',
    '#nura-annot-tab svg{display:block;pointer-events:none}',
    '.nura-annot-btn{width:34px;height:34px;border:0.5px solid transparent;background:transparent;border-radius:8px;',
    '  color:var(--text-muted,#4A6E8A);cursor:pointer;display:flex;align-items:center;justify-content:center;',
    '  transition:all .18s;flex-shrink:0}',
    '.nura-annot-btn:hover{color:var(--gold,#1A6FAA);border-color:var(--border-hover,rgba(26,111,170,.45))}',
    '.nura-annot-btn.active{color:var(--gold,#1A6FAA);background:rgba(var(--gold-rgb,26,111,170),.1);border-color:var(--border-hover,rgba(26,111,170,.45))}',
    '.nura-annot-btn svg{display:block;pointer-events:none}',
    '.nura-annot-sep{width:20px;height:0.5px;background:var(--border,rgba(26,111,170,.15));margin:0.15rem 0}',
    '#nura-annot-colors{display:flex;flex-direction:column;gap:0.25rem;align-items:center;overflow:hidden;',
    '  max-height:0;opacity:0;transition:max-height .25s ease,opacity .2s ease}',
    '#nura-annot-colors.open{max-height:240px;opacity:1}',
    '.nura-annot-swatch{width:20px;height:20px;border-radius:50%;cursor:pointer;border:1.5px solid rgba(0,0,0,.12);',
    '  transition:transform .15s,box-shadow .15s}',
    '.nura-annot-swatch:hover{transform:scale(1.15)}',
    '.nura-annot-swatch.active{box-shadow:0 0 0 2px var(--surface,#fff),0 0 0 3.5px var(--gold,#1A6FAA)}'
  ].join('');
  document.head.appendChild(css);

  // ── Canvas layer ───────────────────────────────────────────────────────────
  var wrap = el('div', { id: 'nura-annot-canvas-wrap' });
  var base = el('canvas', { id: 'nura-annot-base' });
  var live = el('canvas', { id: 'nura-annot-live' });
  wrap.appendChild(base); wrap.appendChild(live);
  document.body.appendChild(wrap);
  var bctx = base.getContext('2d');
  var lctx = live.getContext('2d');

  function sizeCanvas() {
    var w = window.innerWidth, h = window.innerHeight;
    var saved = null;
    if (base.width) { try { saved = bctx.getImageData(0, 0, base.width, base.height); } catch (e) {} }
    [base, live].forEach(function (c) {
      c.width = w * dpr; c.height = h * dpr;
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    if (saved) { try { bctx.putImageData(saved, 0, 0); } catch (e) {} }
  }
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);

  // ── Hint banner ────────────────────────────────────────────────────────────
  var hint = el('div', { id: 'nura-annot-hint' });
  hint.appendChild(el('span', { class: 'dot' }));
  var hintTxt = el('span', { id: 'nura-annot-hint-txt', text: 'Drawing — page frozen' });
  hint.appendChild(hintTxt);
  document.body.appendChild(hint);

  // ── Toolbar ────────────────────────────────────────────────────────────────
  var bar = el('div', { id: 'nura-annot-bar' });
  function toolBtn(opts) {
    var b = el('button', { class: 'nura-annot-btn' + (opts.active ? ' active' : ''), title: opts.title });
    if (opts.tool) b.setAttribute('data-tool', opts.tool);
    if (opts.act) b.setAttribute('data-act', opts.act);
    b.appendChild(svg(ICON[opts.icon]));
    return b;
  }
  function sep() { return el('div', { class: 'nura-annot-sep' }); }

  bar.appendChild(toolBtn({ act: 'collapse', icon: 'grip', title: 'Hide toolbar' }));
  bar.appendChild(sep());
  bar.appendChild(toolBtn({ tool: 'cursor', icon: 'cursor', title: 'Cursor (unfreeze) — Esc', active: true }));
  bar.appendChild(toolBtn({ tool: 'pen', icon: 'pen', title: 'Pen — P' }));
  bar.appendChild(toolBtn({ tool: 'highlighter', icon: 'highlighter', title: 'Highlighter — H' }));
  bar.appendChild(toolBtn({ tool: 'eraser', icon: 'eraser', title: 'Eraser — E' }));
  bar.appendChild(sep());
  var colorsBox = el('div', { id: 'nura-annot-colors' });
  bar.appendChild(colorsBox);
  bar.appendChild(sep());
  bar.appendChild(toolBtn({ act: 'undo', icon: 'undo', title: 'Undo — Ctrl+Z' }));
  bar.appendChild(toolBtn({ act: 'clear', icon: 'clear', title: 'Clear all' }));
  document.body.appendChild(bar);

  COLORS.forEach(function (c) {
    var s = el('div', { class: 'nura-annot-swatch' + (c === color ? ' active' : '') });
    s.style.background = c;
    s.setAttribute('data-color', c);
    colorsBox.appendChild(s);
  });

  // ── Pull-tab (reopens the bar after it slides off the edge) ─────────────────
  var tab = el('div', { id: 'nura-annot-tab', title: 'Show annotation tools' });
  tab.appendChild(svg(ICON.chevronLeft));
  document.body.appendChild(tab);

  function setCollapsed(on) {
    bar.classList.toggle('collapsed', on);
    tab.classList.toggle('show', on);
  }
  tab.addEventListener('click', function () { setCollapsed(false); });

  // Start hidden: only the pull-tab shows until the user opens the toolbar.
  setCollapsed(true);

  // ── Tool selection ─────────────────────────────────────────────────────────
  function setTool(t) {
    tool = t;
    bar.querySelectorAll('[data-tool]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tool') === t);
    });
    colorsBox.classList.toggle('open', t === 'pen' || t === 'highlighter');
    setFrozen(t !== 'cursor');
  }

  function setFrozen(on) {
    frozen = on;
    document.body.classList.toggle('nura-annot-frozen', on);
    document.body.classList.toggle('nura-annot-drawing', on);
    if (on) {
      hintTxt.textContent = (tool === 'eraser' ? 'Erasing' : 'Drawing') + ' — page frozen · Esc to exit';
      hint.classList.add('show');
    } else {
      hint.classList.remove('show');
    }
  }

  function setColor(c) {
    color = c;
    colorsBox.querySelectorAll('.nura-annot-swatch').forEach(function (s) {
      s.classList.toggle('active', s.getAttribute('data-color') === c);
    });
  }

  // ── Toolbar events ─────────────────────────────────────────────────────────
  bar.addEventListener('click', function (e) {
    var sw = e.target.closest('.nura-annot-swatch');
    if (sw) { setColor(sw.getAttribute('data-color')); return; }
    var btn = e.target.closest('[data-tool],[data-act]');
    if (!btn) return;
    if (btn.getAttribute('data-tool')) { setTool(btn.getAttribute('data-tool')); return; }
    switch (btn.getAttribute('data-act')) {
      case 'collapse': setCollapsed(true); break;
      case 'undo': undo(); break;
      case 'clear': clearAll(); break;
    }
  });

  // ── Drawing ────────────────────────────────────────────────────────────────
  function pos(e) {
    var r = base.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function strokeStyleFor(ctx) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'pen') {
      ctx.strokeStyle = color; ctx.lineWidth = PEN_WIDTH;
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = color; ctx.lineWidth = HL_WIDTH; ctx.lineCap = 'butt';
    } else if (tool === 'eraser') {
      ctx.lineWidth = ERASER_WIDTH;
    }
  }

  function drawPath(ctx) {
    if (points.length < 1) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length - 1; i++) {
      var mx = (points[i].x + points[i + 1].x) / 2;
      var my = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
    }
    var last = points[points.length - 1];
    if (points.length === 1) ctx.lineTo(last.x + 0.1, last.y + 0.1); // a dot
    else ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }

  function pushUndo() {
    try { undoStack.push(bctx.getImageData(0, 0, base.width, base.height)); } catch (e) { return; }
    if (undoStack.length > UNDO_LIMIT) undoStack.shift();
  }

  function onDown(e) {
    if (!frozen || tool === 'cursor') return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    drawing = true;
    points = [pos(e)];
    pushUndo();
    if (tool === 'eraser') {
      bctx.globalCompositeOperation = 'destination-out';
      strokeStyleFor(bctx);
      drawPath(bctx);
    }
    try { live.setPointerCapture(e.pointerId); } catch (err) {}
  }

  function onMove(e) {
    if (!drawing) return;
    e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (evs && evs.length) { for (var i = 0; i < evs.length; i++) points.push(pos(evs[i])); }
    else points.push(pos(e));

    if (tool === 'eraser') {
      bctx.globalCompositeOperation = 'destination-out';
      strokeStyleFor(bctx);
      drawPath(bctx);
    } else {
      lctx.clearRect(0, 0, live.width, live.height);
      lctx.globalCompositeOperation = 'source-over';
      lctx.globalAlpha = tool === 'highlighter' ? HL_ALPHA : 1;
      strokeStyleFor(lctx);
      drawPath(lctx);
    }
  }

  function onUp() {
    if (!drawing) return;
    drawing = false;
    if (tool === 'eraser') {
      bctx.globalCompositeOperation = 'source-over';
    } else {
      // commit the live stroke onto the base layer at its own alpha (one flat layer
      // → no darkened overlaps where a highlighter stroke crosses itself)
      bctx.globalAlpha = tool === 'highlighter' ? HL_ALPHA : 1;
      bctx.globalCompositeOperation = 'source-over';
      bctx.drawImage(live, 0, 0, live.width / dpr, live.height / dpr);
      bctx.globalAlpha = 1;
      lctx.clearRect(0, 0, live.width, live.height);
    }
    points = [];
  }

  live.addEventListener('pointerdown', onDown);
  live.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  live.addEventListener('pointercancel', onUp);
  wrap.addEventListener('contextmenu', function (e) { if (frozen) e.preventDefault(); });
  wrap.addEventListener('touchstart', function (e) { if (frozen) e.preventDefault(); }, { passive: false });

  // ── Undo / clear ───────────────────────────────────────────────────────────
  function undo() {
    if (!undoStack.length) return;
    var img = undoStack.pop();
    bctx.globalCompositeOperation = 'source-over';
    bctx.globalAlpha = 1;
    try { bctx.putImageData(img, 0, 0); } catch (e) {}
  }
  function clearAll() {
    pushUndo();
    bctx.clearRect(0, 0, base.width, base.height);
    lctx.clearRect(0, 0, live.width, live.height);
  }

  // ── Keyboard shortcuts ─────────────────────────────────────────────────────
  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '') || e.target.isContentEditable;
    if (typing) return;
    if (e.key === 'Escape' && tool !== 'cursor') { setTool('cursor'); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key.toLowerCase()) {
      case 'p': setTool('pen'); break;
      case 'h': setTool('highlighter'); break;
      case 'e': setTool('eraser'); break;
      case 'c': setTool('cursor'); break;
    }
  });
})();
