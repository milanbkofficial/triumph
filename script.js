const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const soundButton = document.getElementById("soundToggle");
const audio = document.getElementById("siteAudio");
const hero = document.querySelector(".hero");
const heroLoopVideo = document.getElementById("heroLoopVideo");
const rideAudioToggle = document.getElementById("rideAudioToggle");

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


// Homepage motorcycle footage: seamless muted loop for autoplay compatibility.
if (heroLoopVideo) {
  heroLoopVideo.loop = true;
  heroLoopVideo.muted = true;
  heroLoopVideo.playsInline = true;
  heroLoopVideo.addEventListener("canplay", () => heroLoopVideo.classList.add("ready"), { once: true });
  const startHeroLoop = () => heroLoopVideo.play().catch(() => {});
  startHeroLoop();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") startHeroLoop();
    else heroLoopVideo.pause();
  });
}
rideAudioToggle?.addEventListener("click", () => {
  if (!heroLoopVideo) return;
  heroLoopVideo.muted = !heroLoopVideo.muted;
  const on = !heroLoopVideo.muted;
  rideAudioToggle.setAttribute("aria-pressed", String(on));
  rideAudioToggle.innerHTML = on ? 'RIDE AUDIO ON <span>◖</span>' : 'RIDE AUDIO OFF <span>◖</span>';
  if (on) heroLoopVideo.play().catch(() => {});
});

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
      soundButton.innerHTML = 'BGM ON <span>◖</span>';
    } catch (error) {
      soundButton.setAttribute("aria-pressed", "false");
      soundButton.innerHTML = 'AUDIO UNAVAILABLE <span>◖</span>';
      console.error("Triumph BGM could not play:", error);
    }
  } else {
    audio?.pause();
    soundButton.setAttribute("aria-pressed", "false");
    soundButton.innerHTML = 'BGM OFF <span>◖</span>';
  }
});


// FUTURISTIC EXPERIENCE: scroll reveals, layered interface and local AI concierge.
const revealItems = document.querySelectorAll(".reveal-on-scroll");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("is-visible"));
}

const agentPanel = document.getElementById("agentPanel");
const agentFab = document.getElementById("agentFab");
const agentClose = document.getElementById("agentClose");
const agentInline = document.getElementById("agentOpenInline");
const agentChat = document.getElementById("agentChat");
const agentForm = document.getElementById("agentForm");
const agentInput = document.getElementById("agentInput");

function toggleAgent(open) {
  agentPanel?.classList.toggle("is-open", open);
  agentPanel?.setAttribute("aria-hidden", String(!open));
  agentFab?.setAttribute("aria-expanded", String(open));
  if (open) setTimeout(() => agentInput?.focus(), 180);
}
agentFab?.addEventListener("click", () => toggleAgent(!agentPanel?.classList.contains("is-open")));
agentClose?.addEventListener("click", () => toggleAgent(false));
agentInline?.addEventListener("click", () => toggleAgent(true));

const agentAnswers = [
  { keys:["street triple","765","798","roadster"], answer:"The Street Triple family is Triumph's performance-focused roadster line, known for its triple-cylinder character, agile handling and sporty ergonomics. Exact variants and specifications can change by model year—check Triumph India's official model page for current details." },
  { keys:["tiger","adventure"], answer:"The Tiger family is Triumph's adventure-focused range, built around versatility for touring and varied roads. Compare the current Tiger models, equipment and availability on Triumph India's official website." },
  { keys:["bonneville","classic","modern classic"], answer:"Bonneville is Triumph's modern-classic family, bringing heritage-inspired styling together with contemporary engineering. Visit the official range for current variants and specifications." },
  { keys:["test ride","book","dealer","showroom"], answer:"To arrange a test ride, use the Book a Test Ride option and follow the official Triumph India booking process. A local authorised dealer can confirm availability, eligibility and appointment details." },
  { keys:["sound","engine","exhaust"], answer:"Triumph motorcycles have distinctive engine character. This website will use only an approved Triumph engine recording. The dedicated engine-sound control will be enabled when that audio file is added." },
  { keys:["history","heritage","1902"], answer:"Triumph's story began in 1902. Its identity spans classic roadsters, modern classics, adventure motorcycles and racing. Explore the official Triumph story for verified historical details." },
  { keys:["price","cost","specification","specs","mileage","top speed"], answer:"Prices and specifications vary by model, variant, location and model year. I don't want to guess—please verify the latest figures directly with Triumph India or an authorised dealer." },
  { keys:["hello","hi","hey"], answer:"Hello. I'm Triumph Intelligence, your digital guide. Ask about Street Triple, Bonneville, Tiger, the brand story or finding official model information." }
];
function getAgentReply(question) {
  const q = question.toLowerCase();
  const match = agentAnswers.find(item => item.keys.some(key => q.includes(key)));
  return match ? match.answer : "I can help with Triumph model families, general features, brand heritage, test-ride steps and official information. Try asking about Street Triple, Bonneville, Tiger or booking a test ride.";
}
function addAgentMessage(message, type) {
  const bubble = document.createElement("div");
  bubble.className = "agent-message " + type;
  bubble.textContent = message;
  agentChat?.appendChild(bubble);
  agentChat?.scrollTo({top: agentChat.scrollHeight, behavior:"smooth"});
}
function sendAgentPrompt(question) {
  const clean = question.trim();
  if (!clean) return;
  addAgentMessage(clean, "agent-user");
  setTimeout(() => addAgentMessage(getAgentReply(clean), "agent-bot"), 260);
}
agentForm?.addEventListener("submit", event => {
  event.preventDefault();
  sendAgentPrompt(agentInput?.value || "");
  if (agentInput) agentInput.value = "";
});
document.querySelectorAll(".agent-suggestions button").forEach(button => {
  button.addEventListener("click", () => sendAgentPrompt(button.dataset.prompt || ""));
});

// Engine audio is intentionally not fabricated. Enable only after an approved Triumph recording is supplied.
const engineSoundButton = document.getElementById("engineSoundButton");
engineSoundButton?.addEventListener("click", () => {
  const engineAudio = document.getElementById("engineAudio");
  if (!engineAudio?.src) return;
  if (engineAudio.paused) {
    engineAudio.play().then(() => engineSoundButton.classList.add("is-playing")).catch(() => {});
  } else {
    engineAudio.pause();
    engineSoundButton.classList.remove("is-playing");
  }
});


// CINEMATIC YOUTUBE INTRO — muted autoplay is used because browsers restrict autoplay with sound.
(() => {
  const overlay = document.getElementById("cinematicIntro");
  const enterButton = document.getElementById("introEnter");
  const soundButton = document.getElementById("introSound");
  if (!overlay) return;
  let player = null;
  let finished = false;
  const closeIntro = () => {
    if (finished) return;
    finished = true;
    overlay.classList.add("is-leaving");
    try { player?.stopVideo(); } catch (_) {}
    window.setTimeout(() => overlay.remove(), 1000);
  };
  enterButton?.addEventListener("click", closeIntro);
  soundButton?.addEventListener("click", () => {
    if (!player) return;
    player.unMute();
    player.setVolume(85);
    soundButton.textContent = "VIDEO SOUND ON";
  });
  if (sessionStorage.getItem("triumphIntroSeen") === "1") {
    overlay.remove();
    return;
  }
  sessionStorage.setItem("triumphIntroSeen", "1");
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player("triumphIntroPlayer", {
      videoId: "xKRBQMzZz0I",
      playerVars: {autoplay:1,mute:1,controls:0,rel:0,playsinline:1,modestbranding:1,iv_load_policy:3,disablekb:1,fs:0},
      events: {
        onReady: event => { event.target.mute(); event.target.playVideo(); },
        onStateChange: event => { if (event.data === YT.PlayerState.ENDED) closeIntro(); }
      }
    });
  };
  const api = document.createElement("script");
  api.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(api);
  // Keep the site accessible if the embedded player cannot load or the clip stalls.
  window.setTimeout(() => {
    if (!player && !finished) {
      const note = document.createElement("p");
      note.className = "intro-subtitle";
      note.textContent = "VIDEO NOT AVAILABLE? ENTER THE WEBSITE";
      document.querySelector(".intro-controls")?.appendChild(note);
    }
  }, 7000);
})();
