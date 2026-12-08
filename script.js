(() => {
  const ADDRESS_TEXT = "Tanta - End of Qutayni St. with Saeed St., next to Rizk Design";
  const OPENING_TARGET = new Date("2026-12-10T00:00:00+02:00").getTime();

  const welcomeGate = document.getElementById("welcome-gate");
  const mainInvitation = document.getElementById("main-invitation");
  const enterBtn = document.getElementById("enter-btn");
  const replayBtn = document.getElementById("replay-intro-btn");
  const soundToggleBtn = document.getElementById("sound-toggle-btn");
  const mascotImg = document.getElementById("mascot-img");
  const boopBtn = document.getElementById("boop-mascot-btn");
  const moodBanner = document.getElementById("mascot-mood-banner");

  const tourBanner = document.getElementById("tour-banner");
  const tourProgressFill = document.getElementById("tour-progress-fill");
  const tourGuide = document.getElementById("tour-guide");
  const tourGuideMsg = document.getElementById("tour-guide-msg");
  const tourGuideImg = document.getElementById("tour-guide-img");
  const tourGuideClose = document.getElementById("tour-guide-close");
  const cornerCards = document.querySelectorAll(".corner-card");
  const cornersSection = document.querySelector(".corners-section");
  const rsvpSection = document.querySelector(".rsvp-section");
  const countdownFinale = document.getElementById("countdown-finale");
  const countdownFinaleCard = document.querySelector(".countdown-finale-card");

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

  let hasEntered = false;
  let toastTimeout = null;
  let soundEnabled = true;
  let audioCtx = null;

  let isScrollLocked = true;
  let tourTimeouts = [];
  let tourRafId = null;
  let tourProgressTimer = null;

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
    toastTimeout = setTimeout(() => toastEl.classList.remove("show"), 3000);
  }

  /* ===========================
     SCROLL LOCK (VIDEO TOUR)
  =========================== */
  function preventUserScroll(e) {
    if (!isScrollLocked) return;
    e.preventDefault();
  }

  function preventScrollKeys(e) {
    if (!isScrollLocked) return;
    const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
    if (keys.includes(e.key)) {
      e.preventDefault();
    }
  }

  window.addEventListener("wheel", preventUserScroll, { passive: false });
  window.addEventListener("touchmove", preventUserScroll, { passive: false });
  window.addEventListener("keydown", preventScrollKeys, { passive: false });

  function lockScroll() {
    isScrollLocked = true;
    document.body.classList.add("is-scroll-locked");
  }

  function unlockScroll() {
    isScrollLocked = false;
    document.body.classList.remove("is-scroll-locked");
  }

  lockScroll();

  function animateScrollTo(targetY, durationMs) {
    cancelAnimationFrame(tourRafId);
    const startY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedTarget = Math.min(Math.max(0, targetY), maxScroll);
    const distance = clampedTarget - startY;
    const startTime = performance.now();

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      window.scrollTo(0, startY + distance * easeInOutCubic(progress));
      if (progress < 1) {
        tourRafId = requestAnimationFrame(step);
      }
    }

    tourRafId = requestAnimationFrame(step);
  }

  function showTourGuide(message) {
    tourGuideMsg.textContent = message;
    tourGuide.hidden = false;
    requestAnimationFrame(() => tourGuide.classList.add("is-visible"));
  }

  function hideTourGuide() {
    tourGuide.classList.remove("is-visible");
    tourGuide.hidden = true;
    tourGuideClose.hidden = true;
  }

  tourGuideClose.addEventListener("click", () => {
    sfx.tap();
    hideTourGuide();
  });

  tourGuideImg.addEventListener("click", () => {
    sfx.boop();
    tourGuideMsg.textContent = mascotLines[mascotLineIdx % mascotLines.length];
    mascotLineIdx += 1;
  });

  function clearTourTimers() {
    tourTimeouts.forEach((id) => clearTimeout(id));
    tourTimeouts = [];
    clearInterval(tourProgressTimer);
    cancelAnimationFrame(tourRafId);
    cornerCards.forEach((card) => card.classList.remove("is-spotlight"));
    if (countdownFinaleCard) countdownFinaleCard.classList.remove("is-spotlight");
    hideTourGuide();
    tourBanner.hidden = true;
    tourProgressFill.style.width = "0%";
  }

  function playGuidedTour() {
    clearTourTimers();
    lockScroll();
    window.scrollTo(0, 0);

    const totalMs = 23500;
    const startedAt = performance.now();
    tourBanner.hidden = false;
    tourProgressFill.style.width = "0%";

    tourProgressTimer = setInterval(() => {
      const pct = Math.min(100, ((performance.now() - startedAt) / totalMs) * 100);
      tourProgressFill.style.width = `${pct.toFixed(1)}%`;
    }, 90);

    // Step 2: Speech bubble pops out after mascot settles + confetti burst
    tourTimeouts.push(
      setTimeout(() => {
        sfx.boop();
        launchConfetti(75);
      }, 1350)
    );

    // Step 4: Slow, unhurried glide down to Cafe / PlayStation / Cinema corners
    // Companion mascot joins in to walk you through each stop!
    tourTimeouts.push(
      setTimeout(() => {
        showTourGuide("Come with me! Let me show you our cozy Café corner ☕");
        const y = cornersSection.getBoundingClientRect().top + window.scrollY - 72;
        animateScrollTo(y, 3200);
      }, 6800)
    );

    const cornerGuideLines = [
      "First stop — artisan coffee & warm sunlit vibes! ☕",
      "Over here — PlayStation nights under the starlight ceiling! 🎮",
      "And our private Cinema room for unforgettable nights! 🎬"
    ];

    // Spotlight each experience card gently one by one
    cornerCards.forEach((card, idx) => {
      tourTimeouts.push(
        setTimeout(() => {
          cornerCards.forEach((c) => c.classList.remove("is-spotlight"));
          card.classList.add("is-spotlight");
          showTourGuide(cornerGuideLines[idx]);
        }, 10200 + idx * 1450)
      );
    });

    // Step 5: Slow glide down to MAVI Opening Pass
    tourTimeouts.push(
      setTimeout(() => {
        cornerCards.forEach((c) => c.classList.remove("is-spotlight"));
        showTourGuide("Write your name & grab your personal MAVI Opening Pass! 🎟️");
        const y = rsvpSection.getBoundingClientRect().top + window.scrollY - 76;
        animateScrollTo(y, 2800);
      }, 14800)
    );

    // Step 6: Grand Closing Finale — Glide down to the Countdown at the very bottom
    tourTimeouts.push(
      setTimeout(() => {
        showTourGuide("Counting every second — see you on Thursday 10/12! ❤️");
        const y = countdownFinale.getBoundingClientRect().top + window.scrollY - 76;
        animateScrollTo(y, 2800);
      }, 19200)
    );

    tourTimeouts.push(
      setTimeout(() => {
        if (countdownFinaleCard) countdownFinaleCard.classList.add("is-spotlight");
      }, 21800)
    );

    // End of showcase: unlock free scrolling & let visitor dismiss or tap the guide
    tourTimeouts.push(
      setTimeout(() => {
        clearInterval(tourProgressTimer);
        tourProgressFill.style.width = "100%";
        if (countdownFinaleCard) countdownFinaleCard.classList.remove("is-spotlight");
        tourBanner.hidden = true;
        tourGuideClose.hidden = false;
        showTourGuide("All yours! Scroll freely or tap me anytime ❤️");
        unlockScroll();
        showToast("✨ Tour complete — feel free to scroll & explore!");
      }, totalMs)
    );
  }

  /* ===========================
     WEB AUDIO: SFX + LOUNGE MUSIC
  =========================== */
  let loungeMaster = null;
  let loungeFilter = null;
  let loungeLoopTimer = null;
  let loungePlaying = false;
  let barIndex = 0;

  // Upscale Restaurant Bossa-Lounge Rhodes Progression (Fmaj9 -> Em7 -> Dm9 -> Cmaj9/G13sus4)
  const loungeBars = [
    { bass: 87.31, chord: [174.61, 220.0, 261.63, 329.63, 392.0] }, // Fmaj9
    { bass: 82.41, chord: [164.81, 196.0, 246.94, 293.66, 392.0] }, // Em7
    { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63, 329.63] }, // Dm9
    { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94, 293.66] }  // Cmaj9
  ];

  function getAudioContext() {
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

  function ensureLoungeBus(ctxAudio) {
    if (loungeMaster) return;

    loungeFilter = ctxAudio.createBiquadFilter();
    loungeFilter.type = "lowpass";
    loungeFilter.frequency.value = 1950;
    loungeFilter.Q.value = 0.7;

    loungeMaster = ctxAudio.createGain();
    loungeMaster.gain.value = 0.0001;

    // Gentle room echo for warm restaurant ambience
    const delay = ctxAudio.createDelay(0.6);
    delay.delayTime.value = 0.32;
    const feedback = ctxAudio.createGain();
    feedback.gain.value = 0.24;
    const wetGain = ctxAudio.createGain();
    wetGain.gain.value = 0.28;

    loungeFilter.connect(loungeMaster);
    loungeFilter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wetGain);
    wetGain.connect(loungeMaster);

    loungeMaster.connect(ctxAudio.destination);
  }

  function playRhodesNote(ctxAudio, freq, startTime, duration, peakGain) {
    const osc = ctxAudio.createOscillator();
    const harm = ctxAudio.createOscillator();
    const noteGain = ctxAudio.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle bell-tine shimmer on attack
    harm.type = "triangle";
    harm.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = ctxAudio.createGain();
    harmGain.gain.setValueAtTime(peakGain * 0.22, startTime);
    harmGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.45, duration));

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(noteGain);
    harm.connect(harmGain);
    harmGain.connect(noteGain);
    noteGain.connect(loungeFilter);

    osc.start(startTime);
    harm.start(startTime);
    osc.stop(startTime + duration + 0.05);
    harm.stop(startTime + duration + 0.05);
  }

  function playWarmBass(ctxAudio, freq, startTime, duration) {
    const osc = ctxAudio.createOscillator();
    const bassGain = ctxAudio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    bassGain.gain.setValueAtTime(0.0001, startTime);
    bassGain.gain.linearRampToValueAtTime(0.14, startTime + 0.05);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(bassGain);
    bassGain.connect(loungeFilter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function playSoftBrush(ctxAudio, startTime) {
    const len = Math.floor(ctxAudio.sampleRate * 0.045);
    const buf = ctxAudio.createBuffer(1, len, ctxAudio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }

    const src = ctxAudio.createBufferSource();
    src.buffer = buf;

    const hp = ctxAudio.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 5200;

    const brushGain = ctxAudio.createGain();
    brushGain.gain.setValueAtTime(0.02, startTime);
    brushGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.045);

    src.connect(hp);
    hp.connect(brushGain);
    brushGain.connect(loungeMaster);
    src.start(startTime);
  }

  function scheduleLoungeBar() {
    if (!loungePlaying || !soundEnabled || !audioCtx || audioCtx.state !== "running") return;

    const beat = 60 / 74; // Relaxed 74 BPM fine-dining tempo
    const barDuration = beat * 4;
    const now = audioCtx.currentTime + 0.05;
    const bar = loungeBars[barIndex % loungeBars.length];
    barIndex += 1;

    // Warm upright bass pulse (beat 1 & syncopated beat 2.5)
    playWarmBass(audioCtx, bar.bass, now, beat * 1.4);
    playWarmBass(audioCtx, bar.bass * 1.5, now + beat * 2.5, beat * 1.1);

    // Rolled Rhodes jazz chord at start of bar + gentle bossa comping hit
    bar.chord.forEach((freq, idx) => {
      playRhodesNote(audioCtx, freq, now + idx * 0.032, barDuration * 0.85, 0.045);
    });
    bar.chord.slice(1, 4).forEach((freq, idx) => {
      playRhodesNote(audioCtx, freq, now + beat * 1.75 + idx * 0.025, beat * 1.1, 0.03);
      playRhodesNote(audioCtx, freq, now + beat * 3.25 + idx * 0.025, beat * 0.85, 0.026);
    });

    // Subtle brushed shaker pulse
    for (let b = 0; b < 8; b += 1) {
      if (b % 2 === 1) {
        playSoftBrush(audioCtx, now + b * (beat / 2));
      }
    }
  }

  function startLoungeMusic() {
    if (!soundEnabled) return;
    const ctxAudio = getAudioContext();
    if (!ctxAudio) return;

    ensureLoungeBus(ctxAudio);
    const now = ctxAudio.currentTime;
    loungeMaster.gain.cancelScheduledValues(now);
    loungeMaster.gain.setValueAtTime(Math.max(0.0001, loungeMaster.gain.value), now);
    loungeMaster.gain.linearRampToValueAtTime(0.42, now + 1.2);

    if (loungePlaying) return;
    loungePlaying = true;
    barIndex = 0;

    const barMs = (60 / 74) * 4 * 1000;
    scheduleLoungeBar();
    loungeLoopTimer = setInterval(scheduleLoungeBar, barMs);
  }

  function stopLoungeMusic() {
    loungePlaying = false;
    clearInterval(loungeLoopTimer);
    loungeLoopTimer = null;
    if (loungeMaster && audioCtx) {
      const now = audioCtx.currentTime;
      loungeMaster.gain.cancelScheduledValues(now);
      loungeMaster.gain.setValueAtTime(Math.max(0.0001, loungeMaster.gain.value), now);
      loungeMaster.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
  }

  function playTone({ freq = 440, endFreq = null, duration = 0.18, type = "sine", gain = 0.12, delay = 0 }) {
    if (!soundEnabled) return;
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
    if (!soundEnabled) return;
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
      [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
        playTone({ freq: note, duration: 0.42, type: "triangle", gain: 0.1, delay: idx * 0.075 });
      });
      playPopNoise(0.32, 0.08);
    },
    boop() {
      playTone({ freq: 290, endFreq: 580, duration: 0.14, type: "sine", gain: 0.13 });
      playTone({ freq: 1320, endFreq: 1180, duration: 0.12, type: "triangle", gain: 0.07, delay: 0.06 });
    },
    tap() {
      playTone({ freq: 520, endFreq: 310, duration: 0.07, type: "triangle", gain: 0.08 });
    },
    celebrate() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, idx) => {
        playTone({ freq: note, duration: 0.36, type: "triangle", gain: 0.11, delay: idx * 0.07 });
      });
      playPopNoise(0.12, 0.09);
      playPopNoise(0.28, 0.08);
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
      if (hasEntered) startLoungeMusic();
      showToast("🔊 Music & sound effects on!");
    } else {
      stopLoungeMusic();
      showToast("🔇 Sound muted");
    }
  });

  /* ===========================
     GATE -> TOUR ENTRANCE
  =========================== */
  function enterInvitation() {
    if (hasEntered) return;
    hasEntered = true;

    getAudioContext();
    welcomeGate.classList.add("is-hidden");
    mainInvitation.classList.add("is-visible");
    mainInvitation.setAttribute("aria-hidden", "false");

    sfx.enter();
    startLoungeMusic();
    playGuidedTour();
  }

  enterBtn.addEventListener("click", enterInvitation);

  replayBtn.addEventListener("click", () => {
    sfx.tap();
    clearTourTimers();
    stopLoungeMusic();
    hasEntered = false;
    lockScroll();
    window.scrollTo(0, 0);
    mainInvitation.classList.remove("is-visible");
    mainInvitation.setAttribute("aria-hidden", "true");
    welcomeGate.classList.remove("is-hidden");
  });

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
      title: "MAVI Café — Welcome to Mavi's Opening ❤️",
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
