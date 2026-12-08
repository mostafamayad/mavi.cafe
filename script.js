(() => {
  const ADDRESS_TEXT = "Tanta - End of Qutayni St. with Saeed St., next to Rizk Design";
  const OPENING_TARGET = new Date("2026-12-10T00:00:00+02:00").getTime();

  const welcomeGate = document.getElementById("welcome-gate");
  const mainInvitation = document.getElementById("main-invitation");
  const enterBtn = document.getElementById("enter-btn");
  const replayBtn = document.getElementById("replay-intro-btn");
  const soundToggleBtn = document.getElementById("sound-toggle-btn");
  const gateTimerEl = document.getElementById("gate-timer");
  const mascotImg = document.getElementById("mascot-img");
  const boopBtn = document.getElementById("boop-mascot-btn");
  const moodBanner = document.getElementById("mascot-mood-banner");

  const copyAddressBtn = document.getElementById("copy-address-btn");
  const calendarBtn = document.getElementById("calendar-btn");
  const shareBtn = document.getElementById("share-btn");
  const toastEl = document.getElementById("toast");

  const passForm = document.getElementById("pass-form");
  const guestNameInput = document.getElementById("guest-name");
  const passGuestName = document.getElementById("pass-guest-name");
  const passVibeVal = document.getElementById("pass-vibe-val");
  const passStatus = document.getElementById("pass-status");
  const vipPass = document.getElementById("vip-pass");
  const vibeButtons = document.querySelectorAll(".vibe-btn");

  let gateInterval = null;
  let hasEntered = false;
  let toastTimeout = null;
  let soundEnabled = true;
  let audioCtx = null;

  /* ===========================
     WEB AUDIO SOUND EFFECTS
  =========================== */
  function getAudioContext() {
    if (!soundEnabled) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function unlockAudio() {
    if (!soundEnabled) return;
    getAudioContext();
  }

  window.addEventListener("pointerdown", unlockAudio, { once: true });
  window.addEventListener("keydown", unlockAudio, { once: true });

  function playTone({ freq = 440, endFreq = null, duration = 0.18, type = "sine", gain = 0.12, delay = 0 }) {
    const ctxAudio = getAudioContext();
    if (!ctxAudio || ctxAudio.state !== "running") return;

    const now = ctxAudio.currentTime + delay;
    const osc = ctxAudio.createOscillator();
    const amp = ctxAudio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctxAudio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPopNoise(delay = 0, gain = 0.08) {
    const ctxAudio = getAudioContext();
    if (!ctxAudio || ctxAudio.state !== "running") return;

    const bufferSize = Math.floor(ctxAudio.sampleRate * 0.06);
    const buffer = ctxAudio.createBuffer(1, bufferSize, ctxAudio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = ctxAudio.createBufferSource();
    src.buffer = buffer;

    const filter = ctxAudio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;

    const amp = ctxAudio.createGain();
    const now = ctxAudio.currentTime + delay;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(ctxAudio.destination);
    src.start(now);
  }

  const sfx = {
    enter() {
      // Cozy cafe entrance chime + soft confetti pop
      [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
        playTone({ freq: note, duration: 0.42, type: "triangle", gain: 0.11, delay: idx * 0.075 });
      });
      playPopNoise(0.32, 0.09);
    },
    boop() {
      // Playful mascot rubber-hose bounce + ceramic cup clink
      playTone({ freq: 290, endFreq: 580, duration: 0.14, type: "sine", gain: 0.14 });
      playTone({ freq: 1320, endFreq: 1180, duration: 0.12, type: "triangle", gain: 0.07, delay: 0.06 });
    },
    tap() {
      // Warm wooden UI click
      playTone({ freq: 520, endFreq: 310, duration: 0.07, type: "triangle", gain: 0.09 });
    },
    celebrate() {
      // Grand opening fanfare + celebratory pops
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, idx) => {
        playTone({ freq: note, duration: 0.36, type: "triangle", gain: 0.12, delay: idx * 0.07 });
      });
      playPopNoise(0.12, 0.1);
      playPopNoise(0.28, 0.09);
    }
  };

  function updateSoundButton() {
    soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundToggleBtn.classList.toggle("is-muted", !soundEnabled);
    soundToggleBtn.textContent = soundEnabled ? "🔊 Sound" : "🔇 Muted";
  }

  soundToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundButton();
    if (soundEnabled) {
      getAudioContext();
      sfx.tap();
      showToast("🔊 Sound effects on!");
    } else {
      showToast("🔇 Sound effects muted");
    }
  });

  const mascotLines = [
    "☕ Hot take: Your favorite cup in Tanta is brewing right here!",
    "🎮 Bring your squad — PlayStation under the starlight ceiling awaits!",
    "🎬 Cozy cinema corner + good vibes = Thursday night sorted!",
    "❤️ Can't wait to welcome you at Qutayni & Saeed St.!"
  ];
  let mascotLineIdx = 0;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  /* ===========================
     GATE -> MASCOT ENTRANCE
  =========================== */
  function enterInvitation() {
    if (hasEntered) return;
    hasEntered = true;
    clearInterval(gateInterval);

    welcomeGate.classList.add("is-hidden");
    mainInvitation.classList.add("is-visible");
    mainInvitation.setAttribute("aria-hidden", "false");

    sfx.enter();
    setTimeout(() => launchConfetti(75), 350);
  }

  function startGateCountdown() {
    clearInterval(gateInterval);
    let secondsLeft = 3;
    gateTimerEl.textContent = String(secondsLeft);

    gateInterval = setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft <= 0) {
        enterInvitation();
      } else {
        gateTimerEl.textContent = String(secondsLeft);
      }
    }, 1000);
  }

  enterBtn.addEventListener("click", () => {
    getAudioContext();
    enterInvitation();
  });

  replayBtn.addEventListener("click", () => {
    sfx.tap();
    hasEntered = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    mainInvitation.classList.remove("is-visible");
    mainInvitation.setAttribute("aria-hidden", "true");
    welcomeGate.classList.remove("is-hidden");
    startGateCountdown();
  });

  startGateCountdown();

  /* ===========================
     MASCOT INTERACTION
  =========================== */
  function triggerMascotBoop() {
    sfx.boop();
    mascotImg.classList.remove("is-booped");
    void mascotImg.offsetWidth;
    mascotImg.classList.add("is-booped");

    moodBanner.hidden = false;
    moodBanner.textContent = mascotLines[mascotLineIdx % mascotLines.length];
    mascotLineIdx += 1;
  }

  boopBtn.addEventListener("click", triggerMascotBoop);
  mascotImg.addEventListener("click", triggerMascotBoop);

  /* ===========================
     COUNTDOWN TO THURSDAY 10/12
  =========================== */
  function updateCountdown() {
    const now = Date.now();
    const diff = OPENING_TARGET - now;
    const heading = document.getElementById("countdown-heading");

    if (diff <= 0) {
      heading.textContent = "🎉 MAVI IS OPENING TODAY — SEE YOU IN TANTA!";
      document.getElementById("cd-days").textContent = "00";
      document.getElementById("cd-hours").textContent = "00";
      document.getElementById("cd-mins").textContent = "00";
      document.getElementById("cd-secs").textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ===========================
     QUICK ACTIONS
  =========================== */
  copyAddressBtn.addEventListener("click", async () => {
    sfx.tap();
    try {
      await navigator.clipboard.writeText(ADDRESS_TEXT);
      showToast("📍 Address copied! See you at MAVI!");
    } catch {
      showToast("📍 " + ADDRESS_TEXT);
    }
  });

  calendarBtn.addEventListener("click", () => {
    sfx.tap();
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MAVI Tanta//Opening Invitation//EN",
      "BEGIN:VEVENT",
      "UID:mavi-opening-20261210@mavitanta",
      "DTSTAMP:20261208T180000Z",
      "DTSTART;VALUE=DATE:20261210",
      "DTEND;VALUE=DATE:20261211",
      "SUMMARY:MAVI Grand Opening ❤️",
      "DESCRIPTION:A new spot in Tanta is waiting for you! Cafe | PlayStation | Cinema.",
      "LOCATION:Tanta - End of Qutayni St. with Saeed St., next to Rizk Design",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "MAVI-Opening-10-12.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("🗓️ Calendar reminder downloaded!");
  });

  shareBtn.addEventListener("click", async () => {
    sfx.tap();
    const shareData = {
      title: "Welcome to Mavi's Opening ❤️",
      text: "A new spot in Tanta is waiting for you! ❤️ See you on Thursday 10/12! 👀 📍 Tanta - End of Qutayni St. with Saeed St., next to Rizk Design",
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share unsupported; fall back to copy
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
      showToast("🔗 Invitation copied — ready to share!");
    } catch {
      showToast("🔗 Share this page link with your friends!");
    }
  });

  /* ===========================
     VIP OPENING PASS
  =========================== */
  guestNameInput.addEventListener("input", () => {
    const val = guestNameInput.value.trim();
    passGuestName.textContent = val || "Special Guest";
  });

  vibeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      vibeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      passVibeVal.textContent = btn.dataset.vibe;
    });
  });

  passForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sfx.celebrate();
    const guest = guestNameInput.value.trim() || "Special Guest";
    passGuestName.textContent = guest;
    passStatus.textContent = "CONFIRMED • SEE YOU 10/12 ❤️";
    vipPass.classList.add("is-confirmed");
    launchConfetti(110);
    showToast(`🎉 Welcome ${guest}! Your MAVI Opening Pass is ready!`);
  });

  /* ===========================
     CONFETTI CELEBRATION
  =========================== */
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  const colors = ["#6B0F12", "#B81D24", "#C9242B", "#EFE2D8", "#F4C97A", "#FFFFFF"];
  let particles = [];
  let animId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function launchConfetti(count = 80) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 140,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.5 + Math.random() * 4.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      });
    }

    if (!animId) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter((p) => p.y < canvas.height + 30 && p.life > 0.05);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vRot;
      if (p.y > canvas.height * 0.75) {
        p.life -= 0.025;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (particles.length > 0) {
      animId = requestAnimationFrame(animateConfetti);
    } else {
      animId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
})();
