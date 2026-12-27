/**
 * EcoGrid Sound & Light Notification Architecture
 * Pure HTML5 Web Audio API Synthesizer + Visual Neon Light Beacons & Toasts
 * Zero external audio dependencies - 100% reliable offline & instant.
 */

(function () {
  let audioCtx = null;
  let isMuted = localStorage.getItem("ecogrid_sound_muted") === "true";
  let lastAlertSoundTime = 0;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // Pre-unlock on any user interaction
  document.addEventListener("click", () => getAudioContext(), { once: true });
  document.addEventListener("keydown", () => getAudioContext(), { once: true });

  const EcoGridAudio = {
    isMuted() {
      return isMuted;
    },

    toggleMute() {
      isMuted = !isMuted;
      localStorage.setItem("ecogrid_sound_muted", isMuted ? "true" : "false");
      this.updateToggleButton();
      if (!isMuted) {
        this.play("click");
      }
      return isMuted;
    },

    updateToggleButton() {
      const btn = document.getElementById("soundToggleBtn");
      if (!btn) return;
      const soundWaveIcon = isMuted
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;

      btn.innerHTML = `${soundWaveIcon} <span>${isMuted ? "Audio: Muted" : "Audio: Live"}</span>`;
      btn.classList.toggle("muted-state", isMuted);
    },

    play(type) {
      if (isMuted) return;
      try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;

        if (type === "click") {
          // Tactile UI click tick (1200Hz, 15ms)
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(1100, now);
          osc.frequency.exponentialRampToValueAtTime(400, now + 0.015);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.016);
        } else if (type === "signin") {
          // Uplifting futuristic ascending synth chime (C5 -> E5 -> G5 -> C6)
          const notes = [523.25, 659.25, 783.99, 1046.50];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + idx * 0.09;
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.36);
          });
        } else if (type === "signup") {
          // Celebratory harmonic chord (F5 -> A5 -> C6 -> F6)
          const notes = [698.46, 880.00, 1046.50, 1396.91];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + idx * 0.07;
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.41);
          });
        } else if (type === "signout") {
          // Gentle descending tone (G5 -> E5 -> C5)
          const notes = [783.99, 659.25, 523.25];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + idx * 0.1;
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.12, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.29);
          });
        } else if (type === "alert_critical") {
          // Emergency alternating dual-tone acoustic alarm (880Hz / 659Hz)
          [0, 0.16, 0.32, 0.48].forEach((timeOffset, idx) => {
            const freq = idx % 2 === 0 ? 880 : 659.25;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + timeOffset;
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.15);
          });
        } else if (type === "alert_warning") {
          // Soft amber attention double pulse (587Hz)
          [0, 0.14].forEach((timeOffset) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + timeOffset;
            osc.type = "sine";
            osc.frequency.setValueAtTime(587.33, start);
            gain.gain.setValueAtTime(0.14, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.13);
          });
        } else if (type === "success") {
          // Bright positive confirmation chime
          [587.33, 880.00].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + idx * 0.1;
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.26);
          });
        }
      } catch (err) {
        console.warn("EcoGridAudio play error:", err);
      }
    }
  };

  const EcoGridLight = {
    triggerLightFlash(type = "emerald") {
      let flashOverlay = document.getElementById("ecogridLightOverlay");
      if (!flashOverlay) {
        flashOverlay = document.createElement("div");
        flashOverlay.id = "ecogridLightOverlay";
        flashOverlay.className = "light-flash-overlay";
        document.body.appendChild(flashOverlay);
      }

      flashOverlay.className = `light-flash-overlay flash-${type} active`;
      setTimeout(() => {
        flashOverlay.classList.remove("active");
      }, 700);
    },

    showToast({ title, message, type = "info", icon = "", duration = 4500 }) {
      let container = document.getElementById("toastContainer");
      if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container";
        document.body.appendChild(container);
      }

      const toast = document.createElement("div");
      toast.className = `toast-card toast-${type}`;

      let defaultIcon = "🔔";
      if (type === "success") defaultIcon = "✓";
      else if (type === "critical") defaultIcon = "⚠";
      else if (type === "warning") defaultIcon = "♨";
      else if (type === "signin") defaultIcon = "✦";

      toast.innerHTML = `
        <div class="toast-beacon"></div>
        <div class="toast-icon-wrap">${icon || defaultIcon}</div>
        <div class="toast-body">
          <div class="toast-title">${title}</div>
          <div class="toast-message">${message}</div>
        </div>
        <button type="button" class="toast-close" aria-label="Close notification">&times;</button>
      `;

      toast.querySelector(".toast-close").addEventListener("click", () => {
        toast.classList.add("toast-leaving");
        setTimeout(() => toast.remove(), 350);
      });

      container.appendChild(toast);

      // Trigger enter animation
      requestAnimationFrame(() => {
        toast.classList.add("toast-visible");
      });

      setTimeout(() => {
        if (toast.isConnected) {
          toast.classList.add("toast-leaving");
          setTimeout(() => toast.remove(), 350);
        }
      }, duration);
    },

    notifyAuth(action, user) {
      if (action === "signin" && user) {
        EcoGridAudio.play("signin");
        this.triggerLightFlash("emerald");
        const roleLabel = (user.role || "citizen").toUpperCase();
        this.showToast({
          title: `Welcome, ${user.name}!`,
          message: `${roleLabel} Portal & Security clearance active.`,
          type: "signin",
          icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
          duration: 5000
        });
      } else if (action === "signout") {
        EcoGridAudio.play("signout");
        this.triggerLightFlash("blue");
        this.showToast({
          title: "Session Concluded",
          message: "Signed out securely. Switched to Public Citizen View.",
          type: "info",
          duration: 4000
        });
      } else if (action === "signup") {
        EcoGridAudio.play("signup");
        this.triggerLightFlash("cyan");
        this.showToast({
          title: "Account Created Successfully!",
          message: "Welcome to EcoGrid AI Urban Waste Platform.",
          type: "success",
          duration: 5000
        });
      }
    },

    notifyHardwareAlert(fillHigh, odorHigh, fill, odorStatus) {
      const now = Date.now();
      // Debounce audio alert to once every 40 seconds so it doesn't irritate
      const canPlaySound = now - lastAlertSoundTime > 40000;

      if (fillHigh && odorHigh) {
        this.triggerLightFlash("crimson");
        if (canPlaySound) {
          EcoGridAudio.play("alert_critical");
          lastAlertSoundTime = now;
        }
        this.showToast({
          title: "CRITICAL: Smart Bin Overflow & Gas Hazard",
          message: `Fill level is ${Math.round(fill)}% and Odor is HIGH! Immediate collection dispatched.`,
          type: "critical",
          duration: 6000
        });
      } else if (fillHigh) {
        this.triggerLightFlash("crimson");
        if (canPlaySound) {
          EcoGridAudio.play("alert_critical");
          lastAlertSoundTime = now;
        }
        this.showToast({
          title: "OVERFLOW ALERT: Bin Fill > 80%",
          message: `Current fill is ${Math.round(fill)}%. Arranging urgent municipal collection.`,
          type: "critical",
          duration: 5500
        });
      } else if (odorHigh) {
        this.triggerLightFlash("amber");
        if (canPlaySound) {
          EcoGridAudio.play("alert_warning");
          lastAlertSoundTime = now;
        }
        this.showToast({
          title: "ODOR ANOMALY: Hazardous Decomposition",
          message: "MQ-135 sensor detected elevated organic gas emissions.",
          type: "warning",
          duration: 5500
        });
      }
    }
  };

  // Expose globally
  window.EcoGridAudio = EcoGridAudio;
  window.EcoGridLight = EcoGridLight;

  // Auto-bind sound to buttons & role tabs
  document.addEventListener("DOMContentLoaded", () => {
    EcoGridAudio.updateToggleButton();

    document.getElementById("soundToggleBtn")?.addEventListener("click", () => {
      EcoGridAudio.toggleMute();
    });

    document.querySelectorAll(".role-tab, .nav-link, .primary-button, .secondary-button, .quick-btn").forEach(el => {
      el.addEventListener("click", () => {
        EcoGridAudio.play("click");
      });
    });

    // Listen to authentication changes
    window.addEventListener("ecogrid:authChanged", (e) => {
      const user = e.detail?.user;
      if (user) {
        EcoGridLight.notifyAuth("signin", user);
      } else {
        EcoGridLight.notifyAuth("signout", null);
      }
    });
  });
})();
