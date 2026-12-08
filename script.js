/* =====================================================
   EDIT THIS PART: your names, note and photos
   ===================================================== */
const CONFIG = {
  title: "Happy Anniversary",
  name: "Godhuli & Arnab",

  noteTitle: "My dearest Godhuli,",
  // Each item is one paragraph. Paste your note here.
  note: [
    "Happy 3rd Anniversary, my love! ❤️ ",
    "Three years, and you still make my heart feel full. We are far apart, but you never make me feel it. You never miss anything, and you always give 100%. I see it every day.",
    "Thank you for your love, your patience, and your beautiful heart.",
    "I can't wait for the day when I don't have to say goodbye at the end of a call. Until then, know that I love you more than words can say."
  ],
  signature: "Forever yours, Arnab",


  // Funny trick: the candle lights itself again this many times before it really goes out.
  tricks: 2,
  trickMessages: [
    "Hehe... trick candle! It lit itself again. Blow harder!",
    "Still burning! Maybe your love is too hot to blow out."
  ],

  // Optional: use your own audio files (put them in a "sounds" folder). Leave "" to use built-in sounds.
  clapSound: "",   // e.g. "sounds/clap.mp3"
  music: "",       // e.g. "sounds/soft-music.mp3"

  // Put your pictures in the "photos" folder and list them here.
  photos: [
    { src: "photos/img(4).jpeg", caption: "Our first day" },
    { src: "photos/img(2).jpeg", caption: "Sweet moment" },
    { src: "photos/img(1).jpeg", caption: "Together" },
    { src: "photos/img(3).jpeg", caption: "My favorite" }
  ]
};
(function () {
  const $ = (id) => document.getElementById(id);
  const cake = $("cake"), hint = $("hint"), note = $("note"), memories = $("memories");
  const cat = $("cat"), bubble = $("catBubble");
  const colors = ["#c1121f", "#e8c36a", "#fff3d6", "#ff4d5e", "#b8892b"];
  let ready = false, blown = false;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ----- fill the text ----- */
  $("titleTop").textContent = CONFIG.title;
  $("name").textContent = CONFIG.name;
  $("noteTitle").textContent = CONFIG.noteTitle;
  CONFIG.note.forEach((text, i) => {
    const p = document.createElement("p");
    p.textContent = text;
    p.style.transitionDelay = 0.4 + i * 0.7 + "s";
    $("noteBody").appendChild(p);
  });
  $("noteSign").textContent = CONFIG.signature;
  $("noteSign").style.transitionDelay = 0.6 + CONFIG.note.length * 0.7 + "s";

  /* ----- build the photo cards ----- */
  CONFIG.photos.forEach((ph, i) => {
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.style.setProperty("--r", (i % 2 ? 1 : -1) * (2 + Math.random() * 4) + "deg");
    fig.style.setProperty("--d", 0.9 + i * 0.3 + "s");
    fig.innerHTML = '<div class="ph"><img alt=""></div><figcaption></figcaption>';
    const img = fig.querySelector("img");
    img.src = ph.src;
    img.onerror = () => img.remove(); // shows a heart if the photo is missing
    fig.querySelector("figcaption").textContent = ph.caption || "";
    $("grid").appendChild(fig);
  });

  /* ----- soft hearts floating in the background ----- */
  setInterval(() => {
    const h = document.createElement("span");
    h.className = "floater";
    h.textContent = "♥";
    h.style.left = Math.random() * 100 + "vw";
    h.style.fontSize = 12 + Math.random() * 16 + "px";
    h.style.color = Math.random() > 0.5 ? "#c1121f" : "#e8c36a";
    const dur = 9 + Math.random() * 6;
    h.style.animationDuration = dur + "s";
    $("floaters").appendChild(h);
    setTimeout(() => h.remove(), dur * 1000);
  }, 700);

  /* ----- when the cake is ready ----- */
  setTimeout(() => {
    ready = true;
    hint.classList.add("show");
    note.classList.add("show");
    cat.classList.add("show");                 // the cat arrives
    setTimeout(() => catBlow(false), 2200);    // and tries to blow the candle
  }, 6200);

  /* ----- sounds (made in the browser, no files needed) ----- */
  let AC, master, muted = false, musicEl = null, clapEl = null, audioOn = false;

  function audio() {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain();
      master.connect(AC.destination);
    }
    if (AC.state === "suspended") AC.resume();
    return AC;
  }

  function noiseBuffer() {
    const ctx = audio();
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  // soft "fff" when blowing
  function puff() {
    const ctx = audio(), t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer();
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    src.connect(lp); lp.connect(g); g.connect(master);
    src.start(t); src.stop(t + 0.5);
  }

  // funny "boing-pop" when the trick candle lights again
  function boing() {
    const ctx = audio(), t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = "triangle";
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(820, t + 0.16);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.4);
  }

  // crowd clapping for about 4.5 seconds
  function claps() {
    if (CONFIG.clapSound) {
      clapEl = new Audio(CONFIG.clapSound);
      clapEl.muted = muted;
      clapEl.play().catch(() => {});
      return;
    }
    const ctx = audio(), now = ctx.currentTime, buf = noiseBuffer();
    for (let i = 0; i < 260; i++) {
      const at = Math.random() * 4.4;
      const env = at < 1 ? at : at > 3 ? (4.4 - at) / 1.4 : 1;
      if (Math.random() > env) continue;
      const t = now + at;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.value = 1000 + Math.random() * 1800; bp.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35 * env + 0.05, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07 + Math.random() * 0.04);
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t, Math.random() * 0.8, 0.15);
    }
  }

  // soft music box style loop (original tune)
  const CHORDS = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 64]];
  const BASS = [36, 33, 29, 31];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function startMusic() {
    if (CONFIG.music) {
      musicEl = new Audio(CONFIG.music);
      musicEl.loop = true; musicEl.volume = 0; musicEl.muted = muted;
      musicEl.play().catch(() => {});
      let v = 0;
      const f = setInterval(() => { v = Math.min(0.6, v + 0.03); musicEl.volume = v; if (v >= 0.6) clearInterval(f); }, 200);
      return;
    }
    const ctx = audio();
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 4);
    const echo = ctx.createDelay(); echo.delayTime.value = 0.43;
    const fb = ctx.createGain(); fb.gain.value = 0.38;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400;
    bus.connect(master); bus.connect(echo); echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(master);

    function tone(m, t, dur, vol, type) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(m);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(bus);
      o.start(t); o.stop(t + dur + 0.05);
    }

    const eighth = 60 / 68 / 2;
    let step = 0, next = ctx.currentTime + 0.1;
    setInterval(() => {
      while (next < ctx.currentTime + 0.8) {
        const bar = Math.floor(step / 8) % 4, pos = step % 8, chord = CHORDS[bar];
        if (pos === 0) tone(BASS[bar] + 12, next, 3, 0.5, "sine");
        tone(chord[[0, 1, 2, 3, 2, 1, 2, 3][pos]] + 12, next, 1.5, 0.3, "triangle");
        if (pos === 4) tone(chord[2] + 24, next, 1.8, 0.14, "sine");
        next += eighth; step++;
      }
    }, 200);
  }

  /* ----- sound button ----- */
  const soundBtn = $("soundBtn");
  function applyMute() {
    if (master) master.gain.value = muted ? 0 : 1;
    if (musicEl) musicEl.muted = muted;
    if (clapEl) clapEl.muted = muted;
    soundBtn.classList.toggle("off", muted);
  }
  soundBtn.addEventListener("click", (e) => { e.stopPropagation(); muted = !muted; applyMute(); });

  /* ----- the cat tries to blow the candle ----- */
  const catFails = ["Mew... too tiny", "Pfff... still burning", "Mrrp! Not strong enough"];
  let catBusy = false, catN = 0;
  function say(t) { bubble.textContent = t; bubble.classList.add("talk"); }
  function hush() { bubble.classList.remove("talk"); }

  function catBlow(fast) {
    if (catBusy || done) return;
    catBusy = true;
    if (!fast) { cat.classList.add("inhale"); say("Hnnng..."); }
    setTimeout(() => {
      cat.classList.remove("inhale");
      cat.classList.add("blowing");
      say("Fffffff!");
      setTimeout(() => { if (!cake.classList.contains("out")) cake.classList.add("windy"); }, 350);
    }, fast ? 0 : 900);
    setTimeout(() => {
      cat.classList.remove("blowing");
      cake.classList.remove("windy");
      if (!done) say(catFails[catN++ % catFails.length]);
    }, fast ? 1500 : 2500);
    setTimeout(() => { if (!done) hush(); catBusy = false; }, fast ? 3000 : 4000);
  }
  const catTimer = setInterval(() => { if (ready && !busy && !done) catBlow(false); }, 9000);

  /* ----- blow the candle ----- */
  let blowCount = 0, busy = false, done = false;

  function blow() {
    if (!ready || busy || done) return;
    busy = true; blowCount++;
    if (!audioOn) { audioOn = true; audio(); soundBtn.classList.add("show"); }

    cake.classList.add("out");
    cake.classList.remove("shake"); void cake.offsetWidth; cake.classList.add("shake");
    hint.classList.remove("show");
    puff();
    makeSmoke();
    catBlow(true); // the cat helps

    // the funny trick: the candle lights itself again
    if (blowCount <= CONFIG.tricks) {
      setTimeout(() => {
        cake.classList.remove("out");
        cake.classList.add("relit");
        boing();
        burstHearts(10, "✦");
        hint.textContent = CONFIG.trickMessages[blowCount - 1] || "Hehe... try again!";
        hint.classList.add("show");
        busy = false;
      }, 1500);
      return;
    }

    // real blow out: party time
    done = true;
    clearInterval(catTimer);
    cat.classList.remove("inhale", "blowing");
    cake.classList.remove("windy");
    setTimeout(() => { cat.classList.add("happy"); say("Meow! Happy anniversary!"); }, 900);
    burstHearts(26, "♥");
    confetti();
    claps();
    setTimeout(() => {
      memories.classList.add("show");
      memories.scrollIntoView({ behavior: "smooth" });
    }, 1400);
    setTimeout(startMusic, 5000); // soft music after the clapping
  }
  cake.addEventListener("click", blow);

  function makeSmoke() {
    for (let i = 0; i < 6; i++) {
      const s = document.createElement("div");
      s.className = "smoke";
      s.style.setProperty("--dx", (Math.random() * 50 - 25) + "px");
      s.style.animationDelay = i * 0.15 + "s";
      $("candle").appendChild(s);
      setTimeout(() => s.remove(), 3000);
    }
  }

  function burstHearts(count, glyph) {
    const r = $("candle").getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + 10;
    for (let i = 0; i < count; i++) {
      const h = document.createElement("span");
      h.className = "burst-heart";
      h.textContent = glyph;
      h.style.left = x + "px";
      h.style.top = y + "px";
      h.style.fontSize = 14 + Math.random() * 20 + "px";
      h.style.color = colors[Math.floor(Math.random() * colors.length)];
      const angle = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 170;
      h.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      h.style.setProperty("--dy", Math.sin(angle) * dist - 60 + "px");
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1800);
    }
  }

  function confetti() {
    for (let i = 0; i < 100; i++) {
      const c = document.createElement("div");
      c.className = "confetti";
      const size = 6 + Math.random() * 6;
      c.style.width = size + "px";
      c.style.height = size * 1.6 + "px";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colors[Math.floor(Math.random() * colors.length)];
      c.style.setProperty("--dx", Math.random() * 160 - 80 + "px");
      const dur = 2.5 + Math.random() * 2.5;
      c.style.animationDuration = dur + "s";
      c.style.animationDelay = Math.random() * 0.6 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), (dur + 1) * 1000);
    }
  }

  /* ----- replay ----- */
  $("replay").addEventListener("click", () => {
    window.scrollTo(0, 0);
    location.reload();
  });
})();
