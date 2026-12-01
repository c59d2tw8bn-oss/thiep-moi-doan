"use strict";

(() => {
  const config = window.HNIVC_CONFIG || {};
  const eventDate = new Date(config.eventDate || "2026-12-26T13:00:00+07:00");
  const opening = document.getElementById("opening");
  const openButtons = [document.getElementById("openInvite"), document.getElementById("openCta")];
  const main = document.getElementById("main");
  const audio = document.getElementById("backgroundMusic");
  const soundToggle = document.getElementById("soundToggle");
  const soundLabel = document.getElementById("soundLabel");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function playMusic() {
    if (!audio) return;
    const attempt = audio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => setSoundState(false, "Thiết bị chưa cho phép phát nhạc"));
    }
  }

  function setSoundState(isPlaying, label) {
    if (soundToggle) soundToggle.setAttribute("aria-pressed", String(isPlaying));
    if (soundLabel) soundLabel.textContent = label || (isPlaying ? "Tắt nhạc" : "Bật nhạc");
  }

  function openInvitation() {
    if (!opening || opening.classList.contains("is-opening")) return;
    opening.classList.add("is-opening");
    playMusic();
    setSoundState(true);
    const revealDelay = reducedMotion ? 0 : 780;
    const removeDelay = reducedMotion ? 80 : 1450;
    window.setTimeout(() => {
      document.documentElement.classList.add("invite-open");
      if (main) {
        main.removeAttribute("inert");
        main.removeAttribute("aria-hidden");
      }
    }, revealDelay);
    window.setTimeout(() => {
      opening.classList.add("is-gone");
      opening.setAttribute("aria-hidden", "true");
      const skip = document.querySelector(".skip-link");
      if (skip) skip.focus({ preventScroll: true });
    }, removeDelay);
  }

  openButtons.forEach((button) => button && button.addEventListener("click", openInvitation));
  if (soundToggle && audio) {
    soundToggle.addEventListener("click", () => {
      if (audio.paused) {
        playMusic();
        setSoundState(true);
      } else {
        audio.pause();
        setSoundState(false);
      }
    });
    audio.addEventListener("pause", () => setSoundState(false));
    audio.addEventListener("playing", () => setSoundState(true));
  }

  const calendar = document.getElementById("calendarGrid");
  if (calendar) {
    const firstDay = new Date(Date.UTC(2026, 11, 1)).getUTCDay();
    const offset = (firstDay + 6) % 7;
    for (let blank = 0; blank < offset; blank += 1) {
      const spacer = document.createElement("span");
      spacer.setAttribute("aria-hidden", "true");
      calendar.appendChild(spacer);
    }
    for (let day = 1; day <= 31; day += 1) {
      const cell = document.createElement("span");
      cell.textContent = String(day);
      cell.setAttribute("role", "gridcell");
      if (day === 26) {
        cell.className = "calendar-day calendar-day--selected";
        cell.setAttribute("aria-label", "Thứ Bảy, ngày 26 tháng 12 năm 2026, ngày tổ chức");
        cell.setAttribute("aria-current", "date");
      } else {
        cell.className = "calendar-day";
      }
      calendar.appendChild(cell);
    }
  }

  const countdownIds = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds")
  };
  const countdownCaption = document.getElementById("countdownCaption");
  function updateCountdown() {
    const remaining = Math.max(0, eventDate.getTime() - Date.now());
    const secondsTotal = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(secondsTotal / 86400),
      hours: Math.floor((secondsTotal % 86400) / 3600),
      minutes: Math.floor((secondsTotal % 3600) / 60),
      seconds: secondsTotal % 60
    };
    Object.entries(values).forEach(([key, value]) => {
      if (countdownIds[key]) countdownIds[key].textContent = String(value).padStart(2, "0");
    });
    if (countdownCaption && remaining === 0) countdownCaption.textContent = "Hôm nay là ngày gặp mặt";
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const gallery = document.getElementById("galleryTrack");
  const photoButtons = Array.from(document.querySelectorAll(".photo-button"));
  const galleryPrev = document.getElementById("galleryPrev");
  const galleryNext = document.getElementById("galleryNext");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCount = document.getElementById("lightboxCount");
  let currentPhoto = 0;

  function scrollGallery(direction) {
    if (!gallery) return;
    const card = gallery.querySelector(".gallery-card");
    const distance = card ? card.getBoundingClientRect().width + 20 : gallery.clientWidth * 0.8;
    gallery.scrollBy({ left: direction * distance, behavior: reducedMotion ? "auto" : "smooth" });
  }
  if (galleryPrev) galleryPrev.addEventListener("click", () => scrollGallery(-1));
  if (galleryNext) galleryNext.addEventListener("click", () => scrollGallery(1));

  function showPhoto(index) {
    if (!photoButtons.length || !lightboxImage) return;
    currentPhoto = (index + photoButtons.length) % photoButtons.length;
    const button = photoButtons[currentPhoto];
    const image = button.querySelector("img");
    const figure = button.closest("figure");
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    if (lightboxCaption) lightboxCaption.textContent = figure.querySelector("figcaption").textContent;
    if (lightboxCount) lightboxCount.textContent = `${currentPhoto + 1} / ${photoButtons.length}`;
  }
  photoButtons.forEach((button, index) => button.addEventListener("click", () => {
    showPhoto(index);
    if (lightbox && typeof lightbox.showModal === "function") lightbox.showModal();
  }));
  const closeLightbox = () => lightbox && lightbox.open && lightbox.close();
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => showPhoto(currentPhoto - 1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => showPhoto(currentPhoto + 1));
  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") showPhoto(currentPhoto - 1);
      if (event.key === "ArrowRight") showPhoto(currentPhoto + 1);
    });
  }
  let touchStartX = 0;
  if (lightboxImage) {
    lightboxImage.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });
    lightboxImage.addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].screenX - touchStartX;
      if (Math.abs(delta) > 45) showPhoto(currentPhoto + (delta < 0 ? 1 : -1));
    }, { passive: true });
  }

  const form = document.getElementById("rsvpForm");
  const status = document.getElementById("formStatus");
  const setupNote = document.getElementById("formSetupNote");
  const submitButton = document.getElementById("submitRsvp");
  let submitting = false;
  const formStartedAt = Date.now();
  if (setupNote && config.rsvpEndpoint) setupNote.hidden = true;

  function setFormStatus(message, kind) {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status${kind ? ` form-status--${kind}` : ""}`;
  }
  function requestIdFor(key) {
    let hash = 2166136261;
    for (let index = 0; index < key.length; index += 1) {
      hash ^= key.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    const storageKey = `hnivc-rsvp-pending-${(hash >>> 0).toString(16)}`;
    try {
      let id = sessionStorage.getItem(storageKey);
      if (!id) {
        id = window.crypto && typeof window.crypto.randomUUID === "function"
          ? window.crypto.randomUUID()
          : `hnivc-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(storageKey, id);
      }
      return { id, storageKey };
    } catch (_) {
      return { id: `hnivc-${Date.now()}-${Math.random().toString(36).slice(2)}`, storageKey: "" };
    }
  }

  function getVisitorId() {
    try {
      let id = localStorage.getItem("hnivc-rsvp-visitor");
      if (!id) {
        id = window.crypto && typeof window.crypto.randomUUID === "function"
          ? window.crypto.randomUUID()
          : `visitor-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        localStorage.setItem("hnivc-rsvp-visitor", id);
      }
      return id;
    } catch (_) {
      return `visitor-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
  }

  if (form) form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;
    const data = new FormData(form);
    const fullName = String(data.get("fullName") || "").trim().replace(/\s+/g, " ");
    const attendance = String(data.get("attendance") || "");
    const note = String(data.get("note") || "").trim();
    const honeypot = String(data.get("website") || "");
    if (fullName.length < 2 || fullName.length > 100 || !["yes", "no"].includes(attendance) || note.length > 500) {
      setFormStatus("Vui lòng kiểm tra họ tên, lựa chọn tham dự và nội dung ghi chú.", "error");
      return;
    }
    if (honeypot || Date.now() - formStartedAt < 1800) {
      setFormStatus("Không thể gửi phản hồi này. Vui lòng thử lại sau.", "error");
      return;
    }
    if (!config.rsvpEndpoint) {
      setFormStatus("RSVP chưa được kết nối. Thông tin chưa được gửi hoặc lưu vào Google Sheets.", "error");
      return;
    }

    const payloadKey = `${fullName.toLocaleLowerCase("vi")}|${attendance}|${note}`;
    const { id: requestId, storageKey } = requestIdFor(payloadKey);
    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Đang gửi…";
    setFormStatus("Đang gửi xác nhận…");
    try {
      const response = await fetch(config.rsvpEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ fullName, attendance, note, requestId, clientId: getVisitorId(), honeypot })
      });
      if (!response.ok) throw new Error("HTTP response was not successful");
      const result = await response.json();
      if (result && result.ok === false && result.message) {
        setFormStatus(result.message, "error");
        return;
      }
      if (!result || result.ok !== true || result.saved !== true) {
        throw new Error("The server did not confirm that this response was saved");
      }
      if (storageKey) sessionStorage.removeItem(storageKey);
      setFormStatus("Đã lưu xác nhận của bạn. Cảm ơn bạn!", "success");
      form.reset();
    } catch (_) {
      setFormStatus("Chưa nhận được xác nhận lưu dữ liệu. Phản hồi có thể đã tới hệ thống; vui lòng kiểm tra với Ban tổ chức trước khi gửi lại.", "error");
    } finally {
      submitting = false;
      submitButton.disabled = false;
      submitButton.innerHTML = 'Gửi xác nhận <span aria-hidden="true">↗</span>';
    }
  });
  if (form && submitButton) submitButton.disabled = false;
  if (main) {
    main.setAttribute("inert", "");
    main.setAttribute("aria-hidden", "true");
  }
  document.documentElement.classList.add("js-ready");
})();
