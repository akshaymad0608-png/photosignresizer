/*
 * The resizer that sits inside the "resize to N KB" guide pages.
 *
 * Those pages are plain HTML, outside the React app, and used to send people
 * to the homepage to do the one thing they came for. This is the same job in
 * one small file with no dependencies. Nothing is uploaded.
 *
 *   <div class="kbr" data-kb="20" data-min="10"
 *        data-presets='[{"l":"Signature","kb":20,"min":10,"w":140,"h":60}]'></div>
 *   <script src="/kb-resizer.js" defer></script>
 */
(function () {
  'use strict';
  var CSS =
    '.kbr{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;margin:0 0 28px;box-shadow:var(--shadow)}' +
    '.kbr *{box-sizing:border-box}' +
    '.kbr-drop{display:block;border:2px dashed var(--line);border-radius:14px;padding:26px 16px;text-align:center;cursor:pointer}' +
    '.kbr-drop:hover,.kbr-drop.on,.kbr-drop:focus-within{border-color:var(--brand)}' +
    '.kbr-drop b{display:block;font-size:17px}.kbr-drop span{font-size:14px;color:var(--muted);overflow-wrap:anywhere}' +
    '.kbr input[type=file]{position:absolute;width:1px;height:1px;opacity:0}' +
    '.kbr-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;align-items:flex-end}' +
    '.kbr-row label{font-size:13px;color:var(--muted);flex:1 1 110px;min-width:0}' +
    '.kbr-row input,.kbr-row select{display:block;width:100%;height:44px;margin-top:4px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font:inherit;font-size:16px}' +
    '.kbr-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}' +
    '.kbr-chips button{min-height:44px;border:1px solid var(--line);background:var(--chip);color:var(--text);border-radius:10px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer;text-align:left}' +
    '.kbr-chips button[aria-pressed=true]{border-color:var(--brand);box-shadow:inset 0 0 0 1px var(--brand)}' +
    '.kbr-out{display:flex;flex-wrap:wrap;gap:18px;align-items:center;margin-top:18px;border-top:1px solid var(--line);padding-top:18px}' +
    '.kbr-out[hidden]{display:none}' +
    '.kbr-out img{max-width:160px;max-height:180px;border:1px solid var(--line);border-radius:8px;background:#fff}' +
    '.kbr-out div{flex:1 1 220px;min-width:0}.kbr-size{font-size:24px;font-weight:800;margin:0}' +
    '.kbr-info{font-size:14px;color:var(--muted);margin:4px 0 10px}' +
    '.kbr-msg{font-size:14px;margin:12px 0 0;min-height:1.7em}.kbr .btn{min-height:44px;margin-top:0}';

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'text') n.textContent = props[k];
      else if (k in n && k !== 'list') n[k] = props[k];
      else n.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  function load(file) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { ok({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('decode')); };
      img.src = url;
    });
  }

  // Shrinking a phone photo to 200 px in one step leaves jagged edges, so
  // halve it until the last step is a small one.
  function draw(img, sx, sy, sw, sh, w, h, box) {
    var src = img, cx = sx, cy = sy, cw = sw, ch = sh;
    while (cw > box.w * 2 && ch > box.h * 2) {
      var half = document.createElement('canvas');
      half.width = Math.round(cw / 2); half.height = Math.round(ch / 2);
      var hc = half.getContext('2d');
      hc.fillStyle = '#fff'; hc.fillRect(0, 0, half.width, half.height);
      hc.imageSmoothingQuality = 'high';
      hc.drawImage(src, cx, cy, cw, ch, 0, 0, half.width, half.height);
      src = half; cx = 0; cy = 0; cw = half.width; ch = half.height;
    }
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, cx, cy, cw, ch, box.x, box.y, box.w, box.h);
    return c;
  }

  function jpeg(canvas, q) {
    return new Promise(function (ok, no) {
      canvas.toBlob(function (b) { if (b) ok(b); else no(new Error('encode')); }, 'image/jpeg', q);
    });
  }

  // Highest quality that stays under the limit, or null if even `low` is over.
  async function fit(canvas, limit, low) {
    var best = await jpeg(canvas, 1);
    if (best.size <= limit) return best;
    best = await jpeg(canvas, low);
    if (best.size > limit) return null;
    var a = low, b = 1;
    for (var i = 0; i < 7; i++) {
      var mid = (a + b) / 2, t = await jpeg(canvas, mid);
      if (t.size <= limit) { a = mid; if (t.size > best.size) best = t; } else b = mid;
    }
    return best;
  }

  async function resize(img, o) {
    var W = img.naturalWidth, H = img.naturalHeight;
    // Some portals count 1 KB as 1000 bytes. Staying under that passes both.
    var limit = o.kb * 1000;
    if (o.w && o.h) {
      var r = o.mode === 'crop' ? Math.max(o.w / W, o.h / H) : Math.min(o.w / W, o.h / H);
      var box, sx = 0, sy = 0, sw = W, sh = H;
      if (o.mode === 'crop') {
        sw = o.w / r; sh = o.h / r; sx = (W - sw) / 2; sy = (H - sh) / 2;
        box = { x: 0, y: 0, w: o.w, h: o.h };
      } else {
        box = { w: W * r, h: H * r };
        box.x = (o.w - box.w) / 2; box.y = (o.h - box.h) / 2;
      }
      var fixed = draw(img, sx, sy, sw, sh, o.w, o.h, box);
      var b = await fit(fixed, limit, 0.05);
      return b && { blob: b, w: o.w, h: o.h };
    }
    var s = Math.min(1, (o.kb > 500 ? 4000 : 2400) / Math.max(W, H));
    for (;;) {
      var w = Math.max(1, Math.round(W * s)), h = Math.max(1, Math.round(H * s));
      var last = Math.max(w, h) < 60;
      var blob = await fit(draw(img, 0, 0, W, H, w, h, { x: 0, y: 0, w: w, h: h }), limit, last ? 0.05 : 0.6);
      if (blob) return { blob: blob, w: w, h: h };
      if (last) return null;
      s *= 0.85;
    }
  }

  var kb = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : (n / 1000).toFixed(1) + ' KB'; };

  function mount(root) {
    var presets = JSON.parse(root.dataset.presets || '[]');
    var min = Number(root.dataset.min) || 0;
    var current = null, run = 0, timer = 0, outUrl = '';
    root.textContent = '';

    var input = el('input', { type: 'file', accept: 'image/*' });
    var title = el('b', { text: 'Choose a photo or signature' });
    var hint = el('span', { text: 'JPG, PNG or WebP. Your file is not uploaded.' });
    var drop = el('label', { className: 'kbr-drop' }, [input, title, hint]);
    var size = el('input', { type: 'number', min: '3', max: '5000', value: root.dataset.kb || '20', inputMode: 'decimal' });
    var width = el('input', { type: 'number', min: '10', max: '5000', placeholder: 'Auto', inputMode: 'numeric' });
    var height = el('input', { type: 'number', min: '10', max: '5000', placeholder: 'Auto', inputMode: 'numeric' });
    var mode = el('select', {}, [
      el('option', { value: 'crop', text: 'Crop to fit' }),
      el('option', { value: 'pad', text: 'White borders' }),
    ]);
    function field(t, n) { return el('label', { text: t }, [n]); }
    var fields = el('div', { className: 'kbr-row' }, [
      field('Maximum KB', size), field('Width in px', width), field('Height in px', height), field('If the shape differs', mode),
    ]);
    var chips = el('div', { className: 'kbr-chips', role: 'group', 'aria-label': 'Ready-made sizes' });
    var pic = el('img', { alt: 'Resized result' });
    var big = el('p', { className: 'kbr-size' });
    var info = el('p', { className: 'kbr-info' });
    var link = el('a', { className: 'btn', text: 'Download JPG' });
    var out = el('div', { className: 'kbr-out', hidden: true }, [pic, el('div', {}, [big, info, link])]);
    var msg = el('p', { className: 'kbr-msg', role: 'status' });

    presets.forEach(function (p) {
      var b = el('button', { type: 'button', text: p.l, 'aria-pressed': 'false' });
      b.onclick = function () {
        size.value = p.kb; width.value = p.w || ''; height.value = p.h || '';
        mode.value = p.mode || 'crop'; min = p.min || 0;
        press(b); go();
      };
      chips.appendChild(b);
    });
    function press(b) {
      [].forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); });
    }

    async function go() {
      var id = ++run;
      out.hidden = true;
      if (!current) { msg.textContent = ''; return; }
      var o = { kb: Number(size.value), w: Math.round(Number(width.value)), h: Math.round(Number(height.value)), mode: mode.value };
      if (!(o.kb >= 3 && o.kb <= 5000)) { msg.textContent = 'Enter a size between 3 and 5000 KB.'; return; }
      if (!!o.w !== !!o.h) { msg.textContent = 'Enter both width and height, or leave both empty.'; return; }
      if (o.w && (o.w < 10 || o.h < 10 || o.w > 5000 || o.h > 5000)) { msg.textContent = 'Width and height must be between 10 and 5000 px.'; return; }
      msg.textContent = 'Resizing…';
      var res;
      try { res = await resize(current.img, o); } catch { res = null; }
      if (id !== run) return;
      if (!res) {
        msg.textContent = 'This picture does not fit in ' + o.kb + ' KB at that size. Use a smaller width and height, or a higher KB.';
        return;
      }
      if (outUrl) URL.revokeObjectURL(outUrl);
      outUrl = URL.createObjectURL(res.blob);
      pic.src = outUrl; link.href = outUrl;
      link.download = current.name.replace(/\.[^.]*$/, '') + '-' + o.kb + 'kb.jpg';
      big.textContent = kb(res.blob.size);
      info.textContent = res.w + ' × ' + res.h + ' px, JPG. Original: ' + kb(current.size) + '.';
      msg.textContent = min && res.blob.size < min * 1024
        ? 'This is below the ' + min + ' KB minimum. Use a larger original, or a larger width and height if your form allows it.'
        : '';
      out.hidden = false;
    }
    function custom() { min = 0; press(null); clearTimeout(timer); timer = setTimeout(go, 400); }
    size.oninput = width.oninput = height.oninput = custom;
    mode.onchange = go;

    var pick = 0;
    async function take(file) {
      if (!file) return;
      var id = ++pick;
      clearTimeout(timer); run++; out.hidden = true; msg.textContent = 'Opening…';
      try {
        var got = await load(file);
        if (id !== pick) { URL.revokeObjectURL(got.url); return; }
        if (current) URL.revokeObjectURL(current.url);
        current = { img: got.img, url: got.url, name: file.name, size: file.size };
        title.textContent = 'Choose a different picture';
        hint.textContent = file.name;
        go();
      } catch {
        if (id === pick) msg.textContent = 'This file could not be opened. Use a JPG, PNG or WebP picture.';
      }
    }
    input.onchange = function () { take(input.files[0]); input.value = ''; };
    drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('on'); };
    drop.ondragleave = function () { drop.classList.remove('on'); };
    drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('on'); take(e.dataTransfer.files[0]); };

    root.appendChild(drop);
    if (presets.length) root.appendChild(chips);
    [fields, msg, out].forEach(function (n) { root.appendChild(n); });
  }

  document.head.appendChild(el('style', { text: CSS }));
  [].forEach.call(document.querySelectorAll('.kbr'), mount);
})();
