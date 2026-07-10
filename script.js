(function () {
  "use strict";

  const WORK_TIME = 25 * 60; // seconds
  const BREAK_TIME = 5 * 60; // seconds

  let timeLeft = WORK_TIME;
  let mode = "work"; // "work" | "break"
  let isRunning = false;
  let intervalId = null;
  let completedSessions = 0;

  const timerEl = document.getElementById("timer");
  const modeEl = document.getElementById("mode");
  const startPauseBtn = document.getElementById("startPause");
  const resetBtn = document.getElementById("reset");
  const countEl = document.getElementById("count");
  const body = document.body;

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return (
      String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0")
    );
  }

  function updateDisplay() {
    timerEl.textContent = formatTime(timeLeft);
    modeEl.textContent = mode === "work" ? "Work" : "Break";
    startPauseBtn.textContent = isRunning ? "Pause" : "Start";
    body.classList.remove("work", "break");
    body.classList.add(mode);
  }

  function tick() {
    if (timeLeft > 0) {
      timeLeft--;
      updateDisplay();
      return;
    }

    // Timer finished — switch mode
    if (mode === "work") {
      completedSessions++;
      countEl.textContent = String(completedSessions);
      mode = "break";
      timeLeft = BREAK_TIME;
    } else {
      mode = "work";
      timeLeft = WORK_TIME;
    }
    playBeep();
    updateDisplay();
  }

  function start() {
    if (isRunning) return;
    isRunning = true;
    intervalId = setInterval(tick, 1000);
    updateDisplay();
  }

  function pause() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(intervalId);
    updateDisplay();
  }

  function startPause() {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }

  function reset() {
    pause();
    mode = "work";
    timeLeft = WORK_TIME;
    updateDisplay();
  }

  function playBeep() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const playTone = (freq, startAt, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
        gain.gain.exponentialRampToValueAtTime(
          0.3,
          ctx.currentTime + startAt + 0.02
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          ctx.currentTime + startAt + duration
        );
        osc.start(ctx.currentTime + startAt);
        osc.stop(ctx.currentTime + startAt + duration);
      };
      playTone(880, 0, 0.4);
      playTone(880, 0.5, 0.4);
      playTone(1320, 1.0, 0.6);
    } catch (e) {
      // Audio not supported — fail silently
    }
  }

  startPauseBtn.addEventListener("click", startPause);
  resetBtn.addEventListener("click", reset);

  // Keyboard shortcuts: Space = start/pause, R = reset
  document.addEventListener("keydown", function (e) {
    if (e.target && e.target.tagName === "INPUT") return;
    if (e.code === "Space") {
      e.preventDefault();
      startPause();
    } else if (e.key === "r" || e.key === "R") {
      reset();
    }
  });

  updateDisplay();
})();