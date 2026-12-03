const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const soundButton = document.getElementById("soundToggle");
const audio = document.getElementById("siteAudio");
const hero = document.querySelector(".hero");

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

menuButton?.addEventListener("click", () => {
  const open = nav?.classList.toggle("open") ?? false;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

if (audio) audio.loop = true;

// The visual reveal must never depend on whether the browser allows audio.
window.addEventListener("DOMContentLoaded", () => {
  window.setTimeout(() => hero?.classList.add("reveal-active"), 350);
});

soundButton?.addEventListener("click", async () => {
  const enabled = soundButton.getAttribute("aria-pressed") !== "true";
  if (enabled) {
    try {
      if (!audio) throw new Error("Audio element missing");
      await audio.play();
      soundButton.setAttribute("aria-pressed", "true");
      soundButton.innerHTML = 'SOUND ON <span>◖</span>';
    } catch (error) {
      soundButton.setAttribute("aria-pressed", "false");
      soundButton.innerHTML = 'AUDIO UNAVAILABLE <span>◖</span>';
      console.error("Triumph BGM could not play:", error);
    }
  } else {
    audio?.pause();
    soundButton.setAttribute("aria-pressed", "false");
    soundButton.innerHTML = 'SOUND OFF <span>◖</span>';
  }
});
