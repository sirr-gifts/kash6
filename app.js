/* «الكشط» — سرّ | SIRR
   المحرّك واحد للاتجاهين. الكلام في HTML. */
(function () {
  var card = document.getElementById('card');
  var canvas = document.getElementById('foil');
  var inside = document.getElementById('inside');
  var skip = document.getElementById('skip');
  var ctx = canvas.getContext('2d');
  var drawing = false;
  var done = false;
  var checked = 0;

  function size() {
    var r = card.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  function paint() {
    var r = card.getBoundingClientRect();
    var g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, '#d9d9d4');
    g.addColorStop(.32, '#f2f2ee');
    g.addColorStop(.5, '#c9c9c4');
    g.addColorStop(.68, '#eeeae4');
    g.addColorStop(1, '#cfcfc9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, r.width, r.height);

    /* نقش خفيف على الغطا */
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 1;
    for (var x = -r.height; x < r.width; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, r.height);
      ctx.lineTo(x + r.height, 0);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(120,120,115,.5)';
    ctx.font = '600 10px Tajawal, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('سرّ', r.width / 2, 22);
  }

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function scratch(p) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 19, 0, Math.PI * 2);
    ctx.fill();
  }

  function ratio() {
    var w = canvas.width, h = canvas.height;
    var data = ctx.getImageData(0, 0, w, h).data;
    var clear = 0, total = 0;
    for (var i = 3; i < data.length; i += 4 * 24) {
      total++;
      if (data[i] < 40) clear++;
    }
    return clear / total;
  }

  function check() {
    if (done) return;
    checked++;
    if (checked % 4 !== 0) return;
    if (ratio() > 0.52) reveal();
  }

  function reveal() {
    if (done) return;
    done = true;
    card.classList.add('is-clear');
    canvas.style.transition = 'opacity .7s ease';
    canvas.style.opacity = '0';
    setTimeout(function () {
      canvas.style.display = 'none';
      inside.hidden = false;
      inside.scrollIntoView({ behavior: 'smooth', block: 'start' });
      startAudio();
    }, 700);
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (done) return;
    drawing = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    scratch(pos(e));
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drawing || done) return;
    scratch(pos(e));
    check();
  });
  canvas.addEventListener('pointerup', function () { drawing = false; check(); });
  canvas.addEventListener('pointerleave', function () { drawing = false; });

  skip.addEventListener('click', reveal);

  window.addEventListener('resize', function () { if (!done) size(); });
  size();

  /* ------------------------------- الأغنية ------------------------------- */
  var audio = document.getElementById('audio');
  var player = document.getElementById('player');
  var plabel = document.getElementById('plabel');

  function startAudio() {
    if (!audio || !audio.paused) return;
    audio.play().then(function () {
      player.setAttribute('aria-pressed', 'true');
      plabel.textContent = 'اقفل الأغنية';
    }).catch(function () {});
  }

  if (player) {
    player.addEventListener('click', function () {
      if (audio.paused) {
        startAudio();
      } else {
        audio.pause();
        player.setAttribute('aria-pressed', 'false');
        plabel.textContent = 'شغّل الأغنية';
      }
    });
  }
})();
