const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const heroVideo = document.getElementById("heroVideo");
const soundButton = document.getElementById("soundToggle");
const audio = document.getElementById("siteAudio");

document.getElementById("year").textContent = new Date().getFullYear();

menuButton?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));

if (heroVideo) heroVideo.loop = true;
if (audio) audio.loop = true;
heroVideo?.addEventListener("canplay", () => heroVideo.classList.add("ready"));
heroVideo?.addEventListener("error", () => heroVideo.classList.remove("ready"));

soundButton?.addEventListener("click", async () => {
  const enabled = soundButton.getAttribute("aria-pressed") !== "true";
  if (enabled) {
    try {
      if (audio && audio.querySelector("source")?.getAttribute("src")) {
        await audio.play();
      } else if (heroVideo) {
        heroVideo.muted = false;
        await heroVideo.play();
      }
      document.querySelector(".hero")?.classList.add("reveal-active");
      soundButton.setAttribute("aria-pressed", "true");
      soundButton.innerHTML = 'SOUND ON <span>◖</span>';
    } catch (error) {
      soundButton.setAttribute("aria-pressed", "false");
      soundButton.innerHTML = 'BGM FILE MISSING <span>◖</span>';
    }
  } else {
    if (audio) audio.pause();
    if (heroVideo) heroVideo.muted = true;
    soundButton.setAttribute("aria-pressed", "false");
    soundButton.innerHTML = 'SOUND OFF <span>◖</span>';
  }
});

// Browsers require a user gesture before audio can play. The hero film stays muted by default.
