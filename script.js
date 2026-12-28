/* ===================== TETAPAN OWNER =====================
   1. GOOGLE_SHEETS_WEB_APP_URL : ke mana RSVP disimpan
   2. DEADLINE : bila borang RSVP ditutup (tahun-bulan-hari)
   Selebihnya tak perlu diubah.
   ========================================================= */
var GOOGLE_SHEETS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwO4K4XGtKDml-uXeGrEblHnVoMat2VmQPoPVScognZfD3ik1oTovMWQKyqHd3DPrYP/exec";
var DEADLINE = new Date("2027-01-31T23:59:59+08:00");
 var music = new Audio("songs/ssstik.io_1797317016883.mp3");
 music.loop = true;
 music.preload = "auto";

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var pages = [].slice.call(document.querySelectorAll('.page'));
  var current = 0;

  /* ---------- bunyi (dijana dalam browser, tiada fail audio) ---------- */
  var ctx, master, timer, nextAt = 0, step = 0, soundOn = false;
  var C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5;
  var melody = [E5,0,G5,0,A5,G5,E5,0, D5,0,E5,0,G5,0,0,0, E5,0,G5,0,C6,A5,G5,0, E5,D5,C5,0,0,0,0,0];
  var bass = [130.81, 196, 220, 174.61];
  function tone(freq, at, len, vol, type, slideTo) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + len + 0.05);
  }
  function schedule() {
    while (nextAt < ctx.currentTime + 0.35) {
      var f = melody[step % melody.length];
      if (f) { tone(f, nextAt, 0.9, 0.11); tone(f * 3, nextAt, 0.25, 0.018); }   // kotak muzik
      if (step % 8 === 0) tone(bass[(step / 8) % 4], nextAt, 2.2, 0.06);
      if (step % 24 === 13) { tone(2100, nextAt, 0.09, 0.03, 'sine', 2900); tone(2300, nextAt + 0.13, 0.11, 0.03, 'sine', 3200); } // cip cip
      step++; nextAt += 0.3;
    }
  }
  function setSound(on) {
    if (on) {
      music.play().catch(function () {});
    } else {
      music.pause();
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); }
    soundOn = on;
    clearInterval(timer);
    if (on) {
      ctx.resume();
      master.gain.setValueAtTime(0.8, ctx.currentTime);
      nextAt = ctx.currentTime + 0.1;
      timer = setInterval(schedule, 100);
    } else {
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
    }
    $('sound').classList.toggle('on', on);
    $('sound').setAttribute('aria-pressed', String(on));
    $('sound').setAttribute('aria-label', on ? 'Matikan bunyi' : 'Hidupkan bunyi');
  }
  function pop() { if (soundOn) tone(420, ctx.currentTime, 0.14, 0.16, 'triangle', 920); }
  function sparkle() { if (soundOn) [C5, E5, G5, C6, 1318.5].forEach(function (f, i) { tone(f, ctx.currentTime + i * 0.09, 0.8, 0.14); }); }
  $('sound').onclick = function () { setSound(!soundOn); pop(); };
  document.addEventListener('visibilitychange', function () {
    if (!ctx || !soundOn) return;
    if (document.hidden) ctx.suspend(); else { ctx.resume(); nextAt = ctx.currentTime + 0.1; }
  });

  /* ---------- halaman ---------- */
  function go(i) {
    current = Math.max(0, Math.min(pages.length - 1, i));
    pages.forEach(function (p, n) {
      p.classList.toggle('active', n === current);
      p.classList.toggle('before', n < current);
    });
    pages[current].scrollTop = 0;
    [].forEach.call($('dots').children, function (d, n) { d.classList.toggle('on', n === current); });
    $('back').classList.toggle('hide', current === 0);
    $('next').classList.toggle('hide', current === pages.length - 1);
    if (current === pages.length - 1) confetti();
  }
  function confetti() {
    var colors = ['#ffbd24', '#ed574b', '#31a84c', '#65c8ed', '#ff9fc4'];
    for (var i = 0; i < 34; i++) {
      var c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = Math.random() * 96 + '%';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2.2 + Math.random() * 2 + 's';
      c.style.animationDelay = Math.random() * 0.7 + 's';
      c.onanimationend = function () { this.remove(); };
      $('card').appendChild(c);
    }
  }
  $('next').onclick = function () { pop(); go(current + 1); };
  $('back').onclick = function () { pop(); go(current - 1); };
  $('again').onclick = function () { pop(); go(0); };

  /* ---------- sampul ---------- */
  var cover = $('cover');
  [].forEach.call(cover.querySelectorAll('.face'), function (face) {
    face.appendChild($('faceTpl').content.cloneNode(true));
    face.querySelector('.logo').appendChild($('logoTpl').content.cloneNode(true));
  });
  $('openBtn').onclick = function () {
    setSound(true);
    sparkle();
    cover.classList.add('open');
    go(0);
    // main semula animasi masuk halaman pertama
    pages[0].classList.remove('active'); void pages[0].offsetWidth; pages[0].classList.add('active');
    setTimeout(function () { cover.classList.add('gone'); }, 1350);
  };

  /* ---------- RSVP ---------- */
  function say(t) { $('status').textContent = t; }
  if (new Date() > DEADLINE) { $('send').disabled = true; say('Tarikh akhir pengesahan telah tamat.'); }
  $('f').onsubmit = async function (e) {
    e.preventDefault();
    var name = $('n').value.trim();
    var status = document.querySelector('input[name=s]:checked').value;
    var coming = status === 'Hadir';
    if (!name) { say('Sila isi nama tetamu.'); $('n').focus(); return; }
    if (!GOOGLE_SHEETS_WEB_APP_URL) { say('Simpanan RSVP belum disediakan. Sila hubungi tuan rumah.'); return; }
    pop(); say('Menghantar…'); $('send').disabled = true;
    try {
      await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ name: name, count: coming ? Number($('c').value) : 0, status: status })
      });
      say('');
      $('f').reset();
      $('who').textContent = name + '!';
      $('thanks').textContent = coming
        ? 'RSVP anda telah dihantar. Kami tak sabar nak meraikan hari jadi Eidrees bersama anda!'
        : 'RSVP anda telah dihantar. Terima kasih kerana memaklumkan, doakan yang terbaik untuk Eidrees ya!';
      sparkle(); go(3);
    } catch (err) {
      say('Maaf, RSVP gagal dihantar. Sila cuba lagi atau hubungi tuan rumah.');
    }
    $('send').disabled = false;
  };

  /* pautan terus ke halaman, contoh: index.html#rsvp */
  var jump = pages.map(function (p) { return p.dataset.name; }).indexOf(location.hash.slice(1));
  if (jump > -1) { cover.classList.add('gone'); go(jump); }
})();
