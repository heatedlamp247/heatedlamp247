// ===== Fill these in =====
const CONTACTS = {
  instagram: "https://www.instagram.com/jaredo__o/",
  linkedin: "https://www.linkedin.com/in/jaredoo/",
  github: "https://github.com/heatedlamp247",
  // Opens a Gmail compose window addressed to you
  email: "https://mail.google.com/mail/u/0/?fs=1&to=ree616916@gmail.com&tf=cm",
};

// Project folders, in the order they're shown: project("Name under the folder", "link").
// add-project.ps1 and remove-project.ps1 edit these lists for you (keep one project per line).
const PROJECTS = {
  longTerm: [
    project("Website Portfolio", "https://github.com/heatedlamp247/heatedlamp247"),
  ],
  shortTerm: [
    project("Active Directory", "https://github.com/heatedlamp247/activedir"),
    project("Samba-File Share", "https://github.com/heatedlamp247/Samba-file-share"),
    project("Sunshine Display", "https://github.com/heatedlamp247/sunshine-display"),
  ],
};
function project(name, url) { return { name, url }; }

// Put audio files in assets/music/ and list them here. Optional per song:
//   art:   album cover image (put it in assets/covers/), shown in the grey box.
//          Without one, the box shows the song's number.
//   video: background video (put it in assets/videos/), plays behind the windows
//   theme: colors to switch to while this song plays. Any of:
//          background, primary, secondary, surface, text
//          Without a theme, primary/secondary/background are picked
//          automatically from the song's video. Any color you set here
//          replaces the automatic one; the rest stay automatic.
// To add a song: song("Title shown in the playlist", "File name"), where the
// files are named "File name (audio).mp3", "(video).mp4" and "(album).jpg".
// To set colors for one song:
//   { ...song("Don't.mp3", "Aigis"), theme: { primary: "#FF4F9A", secondary: "#2B1B6B" } },
// Credits: `artist` shows under the title in Now Playing and the playlist;
// `credits` lines show in the playlist's Credits section.
// TODO: add a "Video: ..." line for each background video (the YouTube
// channel or artist you downloaded it from).
const SONGS = [
  song("Don't", "Aigis", {
    artist: "Azumi Takahashi & Lotus Juice",
    credits: ["Music: ATLUS Sound Team", "Vocals: Azumi Takahashi, Lotus Juice",
              "Persona 3 Reload: Episode Aigis © ATLUS / SEGA"],
  }),
  song("Hibikase", "Hibikase", {
    sync: true,
    artist: "Giga feat. Reol",
    credits: ["Music: Giga", "Lyrics: Reol", "Vocals: Reol"],
  }),
  song("Beneath the Mask", "Beneath the Mask", {
    artist: "Lyn",
    credits: ["Music: Shoji Meguro", "Vocals: Lyn", { text: "Video: Kirokaze", link: "Kirokaze", url: "https://www.deviantart.com/kirokaze/art/Coffee-In-rain-558860147" }, "Persona 5 © ATLUS / SEGA"],
  }),
  song("Brand New Days", "Brand New Days", {
    sync: true,
    artist: "ATLUS Sound Team",
    credits: ["Music: ATLUS Sound Team", "Persona 3 Reload: Episode Aigis © ATLUS / SEGA",]
  }),
  song("Drop Pop Candy", "Drop Pop Candy", {
    sync: true,
    artist: "Giga feat. Reol",
    // Illustration/video credits are for Giga's original music video
    credits: ["Music: Giga", "Lyrics: Reol", "Vocals: Reol",
              "Illustration: Kei Mochizuki", "Video: Okiku"],
  }),
  song("Hippocampal Pain", "Hippocampal Pain", {
    sync: true,
    artist: "ZUTOMAYO",
    credits: ["Music: ZUTOMAYO", "© ZUTOMAYO"],
  }),
];

// Each song's files share a name: "<file> (audio).mp3", "<file> (video).mp4", "<file> (album).jpg"
// Options:
//   sync: true            the video follows the song (starts, pauses, skips with it, no looping).
//                         Use when the mp3 and video are the same length.
//   audioFromVideo: true  play the sound from the video file instead of the mp3 (also synced)
function song(title, file, options = {}) {
  const video = `assets/videos/${file} (video).mp4`;
  return {
    title,
    src: options.audioFromVideo ? video : `assets/music/${file} (audio).mp3`,
    video,
    art: `assets/covers/${file} (album).jpg`,
    sync: !!(options.sync || options.audioFromVideo),
    artist: options.artist || "",
    credits: options.credits || [],
  };
}

// Sound effects: put files in assets/sounds/ and fill in the paths.
// Leave one as "" for no sound.
const SOUNDS = {
  boot: "",   // when the start-up screen is entered, e.g. "assets/sounds/boot.mp3"
  open: "",   // when a window opens
  close: "",  // when a window closes (Back / OK)
  click: "",  // music buttons and playlist
};
const SOUND_VOLUME = 0.5; // 0 = silent, 1 = full volume
// =========================

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Mute (start-up screen and Now Playing share one setting) ----------
let muted = false;

function setMuted(on) {
  muted = on;
  document.getElementById("audio").muted = on;
  document.querySelectorAll(".mute-btn").forEach((btn) => {
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on);
    btn.title = on ? "Sound: muted" : "Sound: on";
    const label = btn.querySelector(".mute-btn__label");
    if (label) label.textContent = on ? "Muted" : "Sound on";
  });
}
document.querySelectorAll(".mute-btn").forEach((btn) =>
  btn.addEventListener("click", () => setMuted(!muted)));

// ---------- Volume (start-up screen and Now Playing sliders share one setting) ----------
let volume = 0.8; // 0–1, starts at 80%

function setVolume(v) {
  volume = Math.min(Math.max(v, 0), 1);
  document.getElementById("audio").volume = volume;
  const pct = Math.round(volume * 100);
  document.querySelectorAll(".vol-slider").forEach((s) => {
    s.value = pct;
    s.style.setProperty("--pct", `${pct}%`);
    s.setAttribute("aria-valuetext", `${pct}%`);
  });
  document.querySelectorAll(".vol-value").forEach((el) => { el.textContent = `${pct}%`; });
}
document.querySelectorAll(".vol-slider").forEach((s) =>
  s.addEventListener("input", () => {
    setVolume(s.value / 100);
    if (muted && volume > 0) setMuted(false); // turning it up unmutes
  }));
setVolume(volume);

// ---------- Sound effects ----------
function playSound(name) {
  const src = SOUNDS[name];
  if (!src || muted) return;
  const sound = new Audio(src);
  sound.volume = SOUND_VOLUME * volume;
  sound.play().catch(() => {});
}

// ---------- Typewriter titles ----------
// Titles with data-typewriter type themselves out when their window opens.
function typeTitle(el) {
  const text = el.dataset.text ?? (el.dataset.text = el.textContent.trim());
  clearTimeout(el._typing);
  if (reduceMotion) { el.textContent = text; return; }

  el.setAttribute("aria-label", text); // screen readers get the whole title at once
  el.textContent = "";
  // Every letter is in the page from the start (invisible), so nothing shifts while typing
  const chars = [...text].map((ch) => {
    const span = document.createElement("span");
    span.className = "tw-char";
    span.textContent = ch;
    span.setAttribute("aria-hidden", "true");
    el.appendChild(span);
    return span;
  });

  let i = 0;
  const step = () => {
    chars[i - 1]?.classList.remove("tw-caret");
    if (i === chars.length) {
      const last = chars[i - 1];
      last?.classList.add("tw-caret", "is-blinking");
      el._typing = setTimeout(() => last?.classList.remove("tw-caret", "is-blinking"), 1600);
      return;
    }
    chars[i].classList.add("is-shown", "tw-caret");
    i++;
    el._typing = setTimeout(step, 75);
  };
  step();
}

// ---------- Contacts ----------
document.getElementById("link-instagram").href = CONTACTS.instagram;
document.getElementById("link-linkedin").href = CONTACTS.linkedin;
document.getElementById("link-github").href = CONTACTS.github;
document.getElementById("link-email").href = CONTACTS.email;

// ---------- Projects ----------
const MAX_PER_ROW = 6; // more projects than this wrap onto evenly filled lines

function fillProjects(row, projects) {
  // e.g. 8 projects become two lines of 4 rather than 6 + 2
  const lines = Math.ceil(projects.length / MAX_PER_ROW) || 1;
  row.style.setProperty("--per-row", Math.ceil(projects.length / lines) || 1);
  projects.forEach(({ name, url }) => {
    const a = document.createElement("a");
    a.className = "icon-btn icon-btn--small";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.innerHTML = `<img src="assets/icons/icon-folder.svg" width="50" height="42.5" alt=""><span></span>`;
    // The invisible ⁠ stops the line breaking at a hyphen, so "Samba-File" stays together
    a.querySelector("span").textContent = name.replace(/-/g, "-⁠");
    row.appendChild(a);
  });
}
fillProjects(document.getElementById("projects-long"), PROJECTS.longTerm);
fillProjects(document.getElementById("projects-short"), PROJECTS.shortTerm);

// ---------- Window manager ----------
let topZ = 10;
const openOrder = []; // stack of open window ids (excluding main)

function bringToFront(win) {
  win.style.zIndex = ++topZ;
}

// Windows are see-through, so hide Home while a full window (not a pop-up) is open
function updateCovered() {
  const covered = openOrder.some((id) => !document.getElementById(id).classList.contains("window--dialog"));
  document.getElementById("desktop").classList.toggle("is-covered", covered);
}

function openWindow(id, opener) {
  const win = document.getElementById(id);
  if (!win) return;
  const wasHidden = win.hidden;
  win.hidden = false;
  bringToFront(win);
  if (wasHidden) {
    win._opener = opener || null;
    win.classList.remove("is-opening");
    void win.offsetWidth;
    win.classList.add("is-opening");
    openOrder.push(id);
    updateCovered();
    playSound("open");
    win.querySelectorAll("[data-typewriter]").forEach(typeTitle);
  }
  // Focus the Back/OK button for keyboard users without scrolling to it,
  // so the window always opens at the top
  const focusTarget = win.querySelector(".window__ok, .window__back");
  if (focusTarget) focusTarget.focus({ preventScroll: true });
  const body = win.querySelector(".window__body");
  if (body && wasHidden) body.scrollTop = 0;
}

function closeWindow(win) {
  win.hidden = true;
  win.querySelectorAll("details").forEach((d) => { d.open = false; }); // reopen collapsed
  playSound("close");
  const i = openOrder.indexOf(win.id);
  if (i !== -1) openOrder.splice(i, 1);
  updateCovered(); // before focusing, so Home is visible again
  if (win._opener && document.body.contains(win._opener)) win._opener.focus();
}

document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-open]");
  if (opener) {
    openWindow(opener.dataset.open, opener);
    return;
  }
  const closer = e.target.closest(".window__back, .window__ok");
  if (closer) closeWindow(closer.closest(".window"));
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !openOrder.length) return;
  // close the front-most open window
  const front = openOrder
    .map((id) => document.getElementById(id))
    .sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
  if (front) closeWindow(front);
});

document.querySelectorAll(".desktop .window").forEach((win) => {
  win.addEventListener("pointerdown", () => bringToFront(win));
});

// ---------- Music player ----------
const audio = document.getElementById("audio");
const playlist = document.getElementById("playlist");
const playBtn = document.getElementById("btn-play");
const playIcon = document.getElementById("play-icon");
const albumArt = document.getElementById("album-art");
const albumCover = document.getElementById("album-cover");
const albumNum = document.getElementById("album-num");
const statusEl = document.getElementById("music-status");
const npTitle = document.getElementById("np-title");
const npArtist = document.getElementById("np-artist");
const playlistBtn = document.getElementById("btn-playlist");
let current = 0;

SONGS.forEach((song, i) => {
  const li = document.createElement("li");
  li.innerHTML = `
    <span class="np__song">
      <span class="np__song-title"></span>
      <span class="np__song-artist"></span>
    </span>
    <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>`;
  li.querySelector(".np__song-title").textContent = song.title;
  li.querySelector(".np__song-artist").textContent = song.artist;
  li.tabIndex = 0;
  li.addEventListener("click", () => { playSound("click"); pickSong(i); });
  li.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); playSound("click"); pickSong(i); }
  });
  playlist.appendChild(li);
});

// Credits lists (under the playlist and in the About window), built from each song's `credits`
// A credit line is plain text, or { text, url, link } to make part of it a link:
//   { text: "Video: Kirokaze", link: "Kirokaze", url: "https://..." }
// (`link` is the part of the text that becomes the link; leave it out to link the whole line)
function creditLine(line) {
  const span = document.createElement("span");
  if (typeof line === "string") { span.textContent = line; return span; }
  const linkText = line.link || line.text;
  const at = line.text.indexOf(linkText);
  const a = document.createElement("a");
  a.href = line.url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = linkText;
  if (at === -1) { span.append(a); return span; }
  span.append(line.text.slice(0, at), a, line.text.slice(at + linkText.length));
  return span;
}

function fillCredits(list) {
  SONGS.forEach((song) => {
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = song.title.replace(/\.mp3$/i, "");
    item.append(name, ...song.credits.map(creditLine));
    list.appendChild(item);
  });
}
fillCredits(document.getElementById("credits-list"));
fillCredits(document.getElementById("about-credits-list"));

// The "Playlist" button in Now Playing opens and closes the song list
const playlistPanel = document.getElementById("np-panel");
function setPlaylistOpen(open) {
  playlistPanel.hidden = !open;
  playlistBtn.setAttribute("aria-expanded", open);
  playlistBtn.textContent = open ? "Hide" : "Playlist";
}
playlistBtn.addEventListener("click", () => setPlaylistOpen(playlistPanel.hidden));

function renderPlaylist() {
  [...playlist.children].forEach((li, i) => {
    const isCurrent = i === current;
    li.classList.toggle("is-current", isCurrent);
    if (isCurrent) li.setAttribute("aria-current", "true");
    else li.removeAttribute("aria-current");
  });
  npTitle.textContent = SONGS[current]?.title ?? "";
  npArtist.textContent = SONGS[current]?.artist ?? "";
  // Album cover: the song's art image, or its number as a placeholder
  const cover = SONGS[current]?.art;
  if (cover) {
    if (albumCover.getAttribute("src") !== cover) albumCover.src = cover;
    albumCover.alt = `Album cover for ${SONGS[current].title}`;
  }
  showCover(!!cover);
  albumNum.textContent = current + 1;
}

function showCover(show) {
  albumCover.hidden = !show;
  albumNum.hidden = show;
  albumArt.classList.toggle("has-cover", show);
}

// If a cover image is missing, show the song's number instead
albumCover.addEventListener("error", () => showCover(false));

function setPlayIcon(playing) {
  playIcon.src = playing ? "assets/icons/icon-pause.svg" : "assets/icons/icon-play.svg";
  playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  playBtn.classList.toggle("is-playing", playing);
  playlist.classList.toggle("is-playing", playing); // animates the bars next to the current song
}

// ---------- Shuffle (on by default) ----------
// Shuffle plays every song once in a random order before any repeats.
let shuffleOn = true;
let shuffleBag = [];      // songs not played yet in this shuffle round
const playedBefore = [];  // songs actually heard, so "previous" goes back to them

function nextShuffled() {
  if (SONGS.length < 2) return current;
  if (!shuffleBag.length) shuffleBag = SONGS.map((_, i) => i).filter((i) => i !== current);
  return shuffleBag.splice(Math.floor(Math.random() * shuffleBag.length), 1)[0];
}

function playNext() {
  rememberCurrent();
  playSong(shuffleOn ? nextShuffled() : current + 1);
}

function playPrevious() {
  if (shuffleOn && playedBefore.length) playSong(playedBefore.pop());
  else playSong(current - 1);
}

function pickSong(i) { // chosen from the playlist
  if (i === current) return playSong();
  rememberCurrent();
  playSong(i);
}

function rememberCurrent() {
  playedBefore.push(current);
  if (playedBefore.length > 50) playedBefore.shift();
}

const shuffleBtn = document.getElementById("btn-shuffle");
function setShuffle(on) {
  shuffleOn = on;
  shuffleBag = [];
  shuffleBtn.setAttribute("aria-pressed", on);
  shuffleBtn.classList.toggle("is-on", on);
  shuffleBtn.title = on ? "Shuffle: on" : "Shuffle: off";
}
shuffleBtn.addEventListener("click", () => { playSound("click"); setShuffle(!shuffleOn); });
setShuffle(true);

function loadSong(i) {
  current = (i + SONGS.length) % SONGS.length;
  shuffleBag = shuffleBag.filter((s) => s !== current); // don't repeat it this round
  audio.src = SONGS[current].src;
  statusEl.textContent = "";
}

let failedInARow = 0;

function playSong(i) {
  if (i !== undefined && (i !== current || !audio.src)) loadSong(i);
  if (!audio.src) loadSong(current);
  userPaused = false;
  audio.play().then(() => { failedInARow = 0; }).catch((err) => {
    // Browser blocked sound until the visitor interacts with the page
    if (err.name === "NotAllowedError") { startOnFirstInteraction(); return; }
    // Interrupted (e.g. still loading, or a song change): try again once it's ready
    if (err.name === "AbortError") {
      audio.addEventListener("canplay", () => {
        if (audio.paused && !userPaused) audio.play().catch((e) => { if (e.name === "NotAllowedError") startOnFirstInteraction(); });
      }, { once: true });
      return;
    }
    // File missing or unplayable: skip to the next song, unless every song failed
    setPlayIcon(false);
    renderPlaylist();
    if (++failedInARow < SONGS.length) playNext();
    else statusEl.textContent = "Couldn't play any songs. Add the files to assets/music/.";
  });
}

// Browsers don't let a page start sound on its own. If it's blocked, start
// on the visitor's first click, tap or key press anywhere on the page.
let waitingForGesture = false;
function startOnFirstInteraction() {
  if (waitingForGesture) return;
  waitingForGesture = true;
  const start = (e) => {
    waitingForGesture = false;
    ["pointerup", "keydown"].forEach((t) => removeEventListener(t, start, true));
    // Music controls start playback themselves
    if (e.target.closest?.("#btn-play, #btn-next, #btn-prev, #playlist, #btn-shuffle, .mute-btn, .vol-slider")) return;
    if (audio.paused) playSong();
  };
  ["pointerup", "keydown"].forEach((t) => addEventListener(t, start, true));
}

let userPaused = false; // true only when the visitor pressed pause themselves

function pauseSong() {
  userPaused = true;
  audio.pause();
}

playBtn.addEventListener("click", () => { playSound("click"); audio.paused ? playSong() : pauseSong(); });
document.getElementById("btn-next").addEventListener("click", () => { playSound("click"); playNext(); });
document.getElementById("btn-prev").addEventListener("click", () => {
  playSound("click");
  if (audio.currentTime > 3) audio.currentTime = 0;
  else playPrevious();
});

// ---------- Progress bar ----------
const seekBar = document.getElementById("np-seek");
const elapsedEl = document.getElementById("np-elapsed");
const durationEl = document.getElementById("np-duration");
let dragging = false;

function formatTime(t) {
  if (!isFinite(t) || t < 0) t = 0;
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function updateProgress(time = audio.currentTime) {
  const dur = isFinite(audio.duration) ? audio.duration : 0;
  seekBar.max = dur;
  if (!dragging) seekBar.value = time;
  seekBar.style.setProperty("--pct", dur ? `${(time / dur) * 100}%` : "0%");
  elapsedEl.textContent = formatTime(time);
  durationEl.textContent = formatTime(dur);
  seekBar.setAttribute("aria-valuetext", `${formatTime(time)} of ${formatTime(dur)}`);
}
["timeupdate", "loadedmetadata", "durationchange", "emptied"].forEach((t) =>
  audio.addEventListener(t, () => updateProgress()));

// Drag or click the line to jump to a point in the song
seekBar.addEventListener("input", () => { dragging = true; updateProgress(+seekBar.value); });
seekBar.addEventListener("change", () => {
  dragging = false;
  audio.currentTime = +seekBar.value; // synced videos follow via "seeked"
});

// ---------- Per-song background video + theme ----------
const bgVideo = document.getElementById("bg-video");
const THEME_KEYS = ["background", "primary", "secondary", "surface", "text"];
let autoColors = null;          // colors picked from the video frame on screen right now
const unreadable = new Set();   // videos the browser won't let us read colors from
let lookSong = null;            // the song whose look is on screen

// Colors for a song: its preset `theme` wins, then colors picked from the
// video, then the Style Guide color.
function setThemeColors(song) {
  const auto = autoColors || {};
  const root = document.documentElement.style;
  THEME_KEYS.forEach((key) => {
    const value = song.theme?.[key] || auto[key];
    if (value) root.setProperty(`--color-${key}`, value);
    else root.removeProperty(`--color-${key}`);
  });
}

function applySongLook(song) {
  lookSong = song;
  setThemeColors(song);

  const video = song.video || "";
  if (bgVideo.dataset.src !== video) {
    bgVideo.dataset.src = video;
    bgVideo.classList.remove("is-visible");
    if (video) bgVideo.src = video;
    else { bgVideo.removeAttribute("src"); bgVideo.load(); }
  }
  bgVideo.loop = !song.sync; // synced videos end with the song instead of looping
  if (!video || reduceMotion) return;
  if (song.sync) syncVideo();
  else bgVideo.play().catch(() => {});
}

// ---------- Keep synced videos locked to the song ----------
const isSynced = () => lookSong?.sync && lookSong === SONGS[current] && !reduceMotion;

function syncVideo() {
  if (!isSynced() || bgVideo.readyState < 1) return;
  // Re-align if they've drifted more than a quarter second apart
  if (Math.abs(bgVideo.currentTime - audio.currentTime) > 0.25) bgVideo.currentTime = audio.currentTime;
  if (audio.paused) bgVideo.pause();
  else bgVideo.play().catch(() => {});
}
audio.addEventListener("timeupdate", syncVideo); // checks a few times a second
audio.addEventListener("seeked", syncVideo);     // e.g. the back button restarting the song
bgVideo.addEventListener("loadedmetadata", syncVideo); // new video ready: jump to the song's position

// Show the video once a frame is ready; if the file is missing, the color shows instead
bgVideo.addEventListener("loadeddata", () => bgVideo.classList.add("is-visible"));
bgVideo.addEventListener("error", () => {
  bgVideo.classList.remove("is-visible");
  autoColors = null; // no video: fall back to the preset / Style Guide colors
  if (lookSong) setThemeColors(lookSong);
});

// ---------- Auto colors from the background video ----------
// Colors are re-picked from whatever is on screen every few seconds, and the
// page blends smoothly into them (see the @property rules in styles.css).
// Performance: blending repaints most of the screen, so colors only update when
// they've actually changed, and the frame is shrunk on the graphics card before
// it's read (reading a full 4K frame briefly froze the page).
const RESAMPLE_SECONDS = 2;    // how often colors update while the video plays
const FIRST_SAMPLE_AT = 0.5;   // skip the very first frames, which are often black
let sampledSrc = "";           // video the current colors came from
let sampling = false;

async function sampleColors() {
  const src = bgVideo.dataset.src;
  if (sampling || !src || unreadable.has(src) || bgVideo.readyState < 2) return;
  sampling = true;
  let frame = bgVideo, bitmap = null;
  try {
    // Shrink to 64×36 off the main thread where supported
    bitmap = await createImageBitmap(bgVideo, { resizeWidth: 64, resizeHeight: 36, resizeQuality: "low" });
    frame = bitmap;
  } catch { /* older browsers: read the video directly */ }
  const colors = themeFromVideo(frame);
  bitmap?.close();
  sampling = false;
  if (colors === undefined) { unreadable.add(src); return; } // blocked (page opened as a file)
  sampledSrc = src;
  if (!colors) return; // black-and-white frame: keep the last colors
  if (autoColors && JSON.stringify(colors) === JSON.stringify(autoColors)) return; // no visible change
  autoColors = colors;
  if (lookSong?.video === src) setThemeColors(lookSong);
}

// First colors for a new video as soon as it's past its first frames
bgVideo.addEventListener("timeupdate", () => {
  if (sampledSrc !== bgVideo.dataset.src && bgVideo.currentTime >= FIRST_SAMPLE_AT) sampleColors();
});
bgVideo.addEventListener("loadeddata", () => { if (reduceMotion) sampleColors(); }); // still frame only

// Then keep following the video while it plays
if (!reduceMotion) {
  setInterval(() => { if (!bgVideo.paused) sampleColors(); }, RESAMPLE_SECONDS * 1000);
}

const sampleCanvas = document.createElement("canvas");
sampleCanvas.width = 64;
sampleCanvas.height = 36;
const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

function themeFromVideo(video) {
  let data;
  try {
    sampleCtx.drawImage(video, 0, 0, sampleCanvas.width, sampleCanvas.height);
    data = sampleCtx.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height).data;
  } catch {
    return undefined; // browsers block this when index.html is opened as a file; defaults stay
  }

  // Group vivid pixels by hue and find the most common hues
  const BUCKETS = 24;
  const buckets = Array.from({ length: BUCKETS }, () => ({ weight: 0, h: 0, s: 0 }));
  for (let i = 0; i < data.length; i += 4) {
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    if (s < 0.25 || l < 0.12 || l > 0.9) continue; // skip greys, blacks, whites
    const w = s * (1 - Math.abs(l - 0.5));           // favor vivid mid-tones
    const b = buckets[Math.floor(h * BUCKETS) % BUCKETS];
    b.weight += w;
    b.h += h * w;
    b.s += s * w;
  }
  const ranked = buckets
    .filter((b) => b.weight > 0)
    .map((b) => ({ weight: b.weight, h: b.h / b.weight, s: b.s / b.weight }))
    .sort((a, b) => b.weight - a.weight);
  if (!ranked.length) return null; // black-and-white video: keep defaults

  const main = ranked[0];
  // Second color: the next common hue that's clearly different (40°+ away)
  const second = ranked.find((c) => hueDistance(c.h, main.h) > 40 / 360 && c.weight > main.weight * 0.15) || main;

  return {
    primary: readableOnWhite(main.h, clamp(main.s, 0.55, 0.9), 0.5),     // OK button, current song
    secondary: readableOnWhite(second.h, clamp(second.s, 0.35, 0.7), 0.4), // title bars (white text)
    background: hslCss(main.h, 0.45, 0.14),                                // shows if the video can't
  };
}

// Darken until white text on it (and it on white) has 4.5:1 contrast
function readableOnWhite(h, s, l) {
  while (l > 0.05 && 1.05 / (luminance(hslToRgb(h, s, l)) + 0.05) < 4.5) l -= 0.03;
  return hslCss(h, s, l);
}

function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }
function hueDistance(a, b) { const d = Math.abs(a - b); return Math.min(d, 1 - d); }
// Colors are rounded (hue to 10°, saturation/lightness to 4%) so tiny frame-to-frame
// differences don't trigger a full-screen color blend. Lightness rounds down so
// text contrast never gets worse.
function hslCss(h, s, l) {
  const hue = (Math.round((h * 360) / 10) * 10) % 360;
  const sat = Math.round((s * 100) / 4) * 4;
  const light = Math.floor((l * 100) / 4) * 4;
  return `hsl(${hue}, ${sat}%, ${light}%)`;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}

function luminance([r, g, b]) {
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

audio.addEventListener("play", () => { setPlayIcon(true); renderPlaylist(); applySongLook(SONGS[current]); });
audio.addEventListener("pause", () => { setPlayIcon(false); renderPlaylist(); bgVideo.pause(); });
audio.addEventListener("ended", () => playNext());

// Start with a random song, then keep going down the list (wrapping to the top).
// The music starts when the boot screen is clicked.
loadSong(Math.floor(Math.random() * SONGS.length));
applySongLook(SONGS[current]); // muted video and colors can start right away
renderPlaylist();

// ---------- Floating particles ----------
// Tweak these to change how noticeable the particles are
const PARTICLES = {
  density: 14000,      // one particle per this many px² of screen (lower = more)
  max: 110,            // most particles at once
  size: [2.5, 6.5],    // smallest and largest radius in px
  opacity: [0.45, 1],  // faintest and brightest
  speed: [0.25, 0.8],  // how fast they rise
  glow: 14,            // glow size around each one
  themeShare: 0.5,     // share that use the theme color (the rest are white)
};
const rand = ([min, max]) => min + Math.random() * (max - min);
const particleCanvas = document.getElementById("particles");
const pctx = particleCanvas.getContext("2d");
let particles = [];
let particleColors = ["#fff", "#fff"];

function sizeParticles() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  particleCanvas.width = innerWidth * dpr;
  particleCanvas.height = innerHeight * dpr;
  pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Fewer on small screens, since the count follows screen area
  const count = Math.min(PARTICLES.max, Math.round((innerWidth * innerHeight) / PARTICLES.density));
  particles = Array.from({ length: count }, () => newParticle(true));
}

function newParticle(anywhere) {
  return {
    x: Math.random() * innerWidth,
    y: anywhere ? Math.random() * innerHeight : innerHeight + 10, // new ones rise from the bottom
    r: rand(PARTICLES.size),
    speed: rand(PARTICLES.speed),
    sway: Math.random() * Math.PI * 2,
    alpha: rand(PARTICLES.opacity),
    twinkle: Math.random() * Math.PI * 2,
    tint: Math.random() < PARTICLES.themeShare ? 1 : 0,
  };
}

function readParticleColors() {
  const css = getComputedStyle(document.documentElement);
  particleColors = [css.getPropertyValue("--color-surface").trim() || "#fff",
                    css.getPropertyValue("--color-primary").trim() || "#fff"];
}

function drawParticles(move) {
  pctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of particles) {
    if (move) {
      p.y -= p.speed;
      p.sway += 0.01;
      p.x += Math.sin(p.sway) * 0.4;
      p.twinkle += 0.04;
      if (p.y < -10) Object.assign(p, newParticle(false));
    }
    pctx.globalAlpha = p.alpha * (0.75 + 0.25 * Math.sin(p.twinkle)); // gentle twinkle
    pctx.fillStyle = particleColors[p.tint];
    pctx.shadowColor = particleColors[p.tint];
    pctx.shadowBlur = PARTICLES.glow;
    pctx.beginPath();
    pctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    pctx.fill();
  }
}

sizeParticles();
readParticleColors();
addEventListener("resize", () => { sizeParticles(); if (reduceMotion) drawParticles(false); });
setInterval(readParticleColors, 300); // follow the theme colors as they blend
if (reduceMotion) {
  drawParticles(false); // still sparkles, no movement
} else {
  (function loop() { drawParticles(true); requestAnimationFrame(loop); })();
}

// ---------- Start-up screen ----------
// Only the Enter button enters the site. That click is also what lets the
// browser start the music.
const boot = document.getElementById("boot");
const bootStart = document.getElementById("boot-start");
bootStart.focus();

function finishBoot() {
  if (boot.classList.contains("is-done")) return;
  // Start the music FIRST, right inside the Enter click: browsers only allow sound
  // in direct response to a click, so nothing should run before this.
  if (audio.paused) playSong();
  if (lookSong && !lookSong.sync && bgVideo.paused && !reduceMotion) bgVideo.play().catch(() => {});
  boot.classList.add("is-done");
  setTimeout(() => { boot.hidden = true; }, 600); // fully gone once it has faded out
  playSound("boot");
  typeTitle(document.getElementById("main-title")); // "Jared" types itself out
  // Safety check: if the music still isn't playing shortly after, try again
  setTimeout(() => { if (audio.paused && !userPaused) playSong(); }, 1500);
  setTimeout(() => { if (audio.paused && !userPaused) playSong(); }, 4000);
}

bootStart.addEventListener("click", finishBoot); // only the Enter button enters the site

// ---------- Deep links: index.html#win-about opens that window ----------
const hashTarget = location.hash.slice(1);
if (hashTarget && hashTarget !== "win-main" && document.querySelector(`.desktop #${CSS.escape(hashTarget)}.window`)) {
  openWindow(hashTarget);
}
