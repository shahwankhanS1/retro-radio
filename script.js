// ---- Stations: swap the IDs with your own YouTube video/live IDs ----
const stations = [
  { name: "Lofi Porch",     id: "3PFJ9SETS4M" },
  { name: "Midnight Study", id: "5qap5aO4i9A" },
  { name: "Neon Synth",     id: "4xDzrJKXOOY" }
];

const $ = (id) => document.getElementById(id);
const radio = $("radio");
let player = null;
let ready = false;
let current = 0;

// Load stations the user added earlier (browser storage can fail, so guard it)
try {
  const saved = JSON.parse(localStorage.getItem("dd-extra") || "[]");
  saved.forEach((s) => stations.push(s));
} catch (e) {}

// ---- YouTube IFrame API (audio only, player stays hidden) ----
const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(tag);

window.onYouTubeIframeAPIReady = function () {
  player = new YT.Player("yt", {
    width: "1",
    height: "1",
    videoId: stations[current].id,
    playerVars: { playsinline: 1, controls: 0 },
    events: {
      onReady: () => { ready = true; player.setVolume($("volume").value); },
      onStateChange: onState,
      onError: () => setStatus("This station won’t play. Try another one.")
    }
  });
};

function onState(e) {
  if (e.data === YT.PlayerState.PLAYING) {
    radio.classList.add("on", "playing");
    setStatus("Playing");
  } else if (e.data === YT.PlayerState.PAUSED) {
    radio.classList.remove("playing");
    radio.classList.remove("on");
    setStatus("Paused");
  } else if (e.data === YT.PlayerState.BUFFERING) {
    setStatus("Tuning in...");
  } else if (e.data === YT.PlayerState.ENDED) {
    player.playVideo();
  }
}

function setStatus(text) { $("status").textContent = text; }

// ---- Tuning ----
function setNeedle(i) {
  const n = stations.length;
  const pct = n > 1 ? 8 + (i * 84) / (n - 1) : 50;
  $("needle").style.left = pct + "%";
}

function tune(i, autoplay) {
  current = (i + stations.length) % stations.length;
  $("stationName").textContent = stations[current].name;
  setNeedle(current);
  renderStations();

  radio.classList.remove("tuning");
  void radio.offsetWidth; // restart the jitter animation
  radio.classList.add("tuning");

  if (!ready) { setStatus("Loading the radio..."); return; }
  if (autoplay) player.loadVideoById(stations[current].id);
  else player.cueVideoById(stations[current].id);
}

function renderStations() {
  const list = $("stations");
  list.innerHTML = "";
  stations.forEach((s, i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.className = "st";
    b.textContent = s.name;
    b.setAttribute("aria-current", i === current ? "true" : "false");
    b.addEventListener("click", () => tune(i, true));
    li.appendChild(b);
    list.appendChild(li);
  });
}

// ---- Controls ----
$("power").addEventListener("click", () => {
  if (!ready) { setStatus("Loading the radio..."); return; }
  const state = player.getPlayerState();
  if (state === YT.PlayerState.PLAYING) player.pauseVideo();
  else player.playVideo();
});
$("prev").addEventListener("click", () => tune(current - 1, true));
$("next").addEventListener("click", () => tune(current + 1, true));
$("volume").addEventListener("input", (e) => { if (ready) player.setVolume(e.target.value); });

// ---- Add your own station ----
$("addBtn").addEventListener("click", () => {
  const m = $("linkInput").value.match(/(?:v=|youtu\.be\/|live\/|embed\/)([\w-]{11})/);
  if (!m) { $("hint").textContent = "That doesn’t look like a YouTube link."; return; }
  const extra = { name: "My Station " + (stations.length - 2), id: m[1] };
  stations.push(extra);
  try {
    const saved = JSON.parse(localStorage.getItem("dd-extra") || "[]");
    saved.push(extra);
    localStorage.setItem("dd-extra", JSON.stringify(saved));
  } catch (e) {}
  $("linkInput").value = "";
  $("hint").textContent = "Station added.";
  tune(stations.length - 1, true);
});

// ---- Speaker bars and floating dust ----
const grille = $("grille");
for (let i = 0; i < 22; i++) {
  const bar = document.createElement("i");
  bar.style.setProperty("--d", (0.45 + Math.random() * 0.7).toFixed(2) + "s");
  bar.style.setProperty("--w", (-Math.random()).toFixed(2) + "s");
  grille.appendChild(bar);
}

const dust = $("dust");
for (let i = 0; i < 18; i++) {
  const p = document.createElement("i");
  p.style.left = Math.random() * 100 + "%";
  p.style.setProperty("--x", (Math.random() * 80 - 40).toFixed(0) + "px");
  p.style.animationDuration = (9 + Math.random() * 10).toFixed(1) + "s";
  p.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
  dust.appendChild(p);
}

renderStations();
setNeedle(current);
