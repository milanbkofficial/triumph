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


// Homepage motorcycle footage: preload during the intro, then start once the video has buffered.
let heroStartRequested = false;
let heroPlaybackStarted = false;

function startHeroLoop() {
  if (!heroLoopVideo || document.getElementById("cinematicIntro")) return;
  if (document.visibilityState !== "visible") return;
  if (!heroLoopVideo.paused && !heroLoopVideo.ended) return;

  // Wait for enough media data before requesting playback. This avoids repeated
  // play() calls while the browser is still buffering the large MP4.
  if (heroLoopVideo.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
    if (!heroStartRequested) {
      heroStartRequested = true;
      heroLoopVideo.addEventListener("canplay", () => {
        heroStartRequested = false;
        heroLoopVideo.classList.add("ready");
        startHeroLoop();
      }, { once: true });
    }
    return;
  }

  heroLoopVideo.play().then(() => {
    heroPlaybackStarted = true;
  }).catch(error => {
    console.warn("Triumph hero video playback was blocked:", error);
  });
}

if (heroLoopVideo) {
  heroLoopVideo.loop = true;
  heroLoopVideo.muted = true;
  heroLoopVideo.playsInline = true;
  heroLoopVideo.preload = "auto";
  heroLoopVideo.addEventListener("canplay", () => heroLoopVideo.classList.add("ready"), { once: true });
  // Begin fetching the hero clip behind the opening film, so playback is not
  // triggered against an empty buffer when the intro closes.
  heroLoopVideo.load();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && heroPlaybackStarted) startHeroLoop();
    else if (document.visibilityState !== "visible") heroLoopVideo.pause();
  });
}
rideAudioToggle?.addEventListener("click", () => {
  if (!heroLoopVideo) return;
  heroLoopVideo.muted = !heroLoopVideo.muted;
  const on = !heroLoopVideo.muted;
  rideAudioToggle.setAttribute("aria-pressed", String(on));
  rideAudioToggle.innerHTML = on ? 'RIDE AUDIO ON <span>◖</span>' : 'RIDE AUDIO OFF <span>◖</span>';
  if (on) startHeroLoop();
});

// The bike reveal is triggered by the opening-film transition, not page load.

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


// LOCAL OPENING FILM: use the repository MP4 instead of a remote YouTube iframe/API.
(() => {
  const overlay = document.getElementById("cinematicIntro");
  const enter = document.getElementById("introEnter");
  const sound = document.getElementById("introSound");
  const film = document.getElementById("triumphIntroPlayer");
  if (!overlay || !film) return;

  let finished = false;
  const finishFilm = () => {
    if (finished) return;
    finished = true;
    film.pause();
    // No logo reveal at the start: transition directly from the film to the homepage.
    overlay.classList.add("is-leaving");
    // Start the bike/smoke reveal during the fade so it is visible immediately
    // as the opening film clears, with no separate loading screen.
    window.setTimeout(() => hero?.classList.add("reveal-active"), 220);
    window.setTimeout(() => {
      overlay.remove();
      startHeroLoop();
    }, 950);
  };

  enter?.addEventListener("click", finishFilm);
  film.addEventListener("ended", finishFilm);
  film.addEventListener("error", () => {
    if (sound) sound.textContent = "FILM COULD NOT LOAD";
    console.error("Triumph opening film failed to load:", film.currentSrc);
  }, { once: true });

  sound?.addEventListener("click", () => {
    const enabled = sound.getAttribute("aria-pressed") !== "true";
    film.muted = !enabled;
    film.volume = 0.72;
    sound.setAttribute("aria-pressed", String(enabled));
    sound.textContent = enabled ? "FILM SOUND ON" : "ENABLE FILM SOUND";
    if (film.paused) film.play().catch(() => {});
  });

  // Buffer the opening film before playback to reduce stutter and audio/video mismatch.
  film.muted = true;
  film.playsInline = true;
  film.preload = "auto";
  const startFilm = () => {
    if (!overlay.isConnected || finished) return;
    film.play().catch(() => {
      if (sound) sound.textContent = "TAP TO PLAY WITH SOUND";
    });
  };
  if (film.readyState >= 3) startFilm();
  else film.addEventListener("canplay", startFilm, { once: true });
  film.load();
})();

 /* SECTION-TO-SECTION CINEMATIC NAVIGATION */
(() => {
 const stage=document.querySelector("main"),agentSection=document.querySelector(".agent-section"),footer=document.querySelector(".footer");
 if(!stage)return;
 if(agentSection)stage.appendChild(agentSection);
 if(footer)stage.appendChild(footer);
 stage.id="sectionStage";
 const panels=[...stage.querySelectorAll(":scope > section, :scope > footer")];
 const titleById={story:"OUR STORY",motorcycles:"MOTORCYCLES",accessories:"ACCESSORIES",configure:"CONFIGURE",clothing:"CLOTHING",experience:"EXPERIENCE",discover:"DISCOVER",racing:"RACING",owners:"OWNERS",book:"TEST RIDE",agent:"AI CONCIERGE"}; const titles=panels.map((p,i)=>titleById[p.id]||(i===0?"HOME":i===panels.length-1?"FINISH":"SECTION "+(i+1)));
 panels.forEach((p,i)=>{p.dataset.panelIndex=String(i);p.classList.toggle("is-active",i===0);p.setAttribute("aria-hidden",String(i!==0));});
 let current=0,transitioning=false,touchY=0,touchX=0;
 const flash=document.createElement("div");flash.className="section-transition-flash";document.body.appendChild(flash);
 const controls=document.createElement("nav");controls.className="section-controls";controls.setAttribute("aria-label","Section navigation");
 const label=document.createElement("span");label.className="section-controls-label";label.textContent="EXPLORE";controls.appendChild(label);
 const dots=panels.map((p,i)=>{const b=document.createElement("button");b.className="section-dot";b.type="button";b.title=titles[i]||("SECTION "+(i+1));b.setAttribute("aria-label","Go to "+(titles[i]||("section "+(i+1))));b.setAttribute("aria-current",String(i===0));b.addEventListener("click",()=>go(i));controls.appendChild(b);return b;});
 document.body.appendChild(controls);
 const stepper=document.createElement("div");stepper.className="section-stepper";
 const prev=document.createElement("button");prev.type="button";prev.setAttribute("aria-label","Previous section");prev.textContent="‹";
 const count=document.createElement("span");count.className="section-stepper-count";
 const next=document.createElement("button");next.type="button";next.setAttribute("aria-label","Next section");next.textContent="›";
 stepper.append(prev,count,next);document.body.appendChild(stepper);
 function updateUI(){count.textContent=String(current+1).padStart(2,"0")+" / "+String(panels.length).padStart(2,"0");prev.disabled=current===0;next.disabled=current===panels.length-1;dots.forEach((d,i)=>d.setAttribute("aria-current",String(i===current)));document.querySelectorAll(".main-nav a").forEach(a=>a.setAttribute("aria-current",a.hash==="#"+panels[current].id?"page":"false"));}
 function go(index){if(index<0||index>=panels.length||index===current||transitioning)return;transitioning=true;const old=panels[current],target=panels[index];old.classList.remove("is-active");old.classList.add("is-exiting");old.setAttribute("aria-hidden","true");flash.classList.remove("is-running");void flash.offsetWidth;flash.classList.add("is-running");target.classList.add("is-active");target.setAttribute("aria-hidden","false");current=index;updateUI();if(target.id)history.replaceState(null,"","#"+target.id);setTimeout(()=>{old.classList.remove("is-exiting");flash.classList.remove("is-running");transitioning=false;},880);}
 prev.addEventListener("click",()=>go(current-1));next.addEventListener("click",()=>go(current+1));
 document.addEventListener("click",event=>{const link=event.target.closest('a[href^="#"]');if(!link)return;const id=link.getAttribute("href").slice(1);if(!id||id==="top"){event.preventDefault();go(0);return;}const idx=panels.findIndex(p=>p.id===id);if(idx>=0){event.preventDefault();go(idx);document.querySelector(".main-nav")?.classList.remove("open");document.querySelector(".menu-toggle")?.setAttribute("aria-expanded","false");}});
 document.addEventListener("keydown",event=>{if(["INPUT","TEXTAREA"].includes(document.activeElement?.tagName))return;if(event.key==="ArrowDown"||event.key==="PageDown"){event.preventDefault();go(current+1);}if(event.key==="ArrowUp"||event.key==="PageUp"){event.preventDefault();go(current-1);}if(event.key==="Home"){event.preventDefault();go(0);}if(event.key==="End"){event.preventDefault();go(panels.length-1);}});
 stage.addEventListener("touchstart",e=>{touchY=e.changedTouches[0].clientY;touchX=e.changedTouches[0].clientX;},{passive:true});
 stage.addEventListener("touchend",e=>{const dy=e.changedTouches[0].clientY-touchY,dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx))go(current+(dy<0?1:-1));},{passive:true});
 updateUI();
})();
