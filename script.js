let syncedLines = [];
let audioEl = null;

async function searchMusic() {
  const q = document.getElementById("songInput").value.trim();
  const status = document.getElementById("status");
  const card = document.getElementById("resultCard");

  if (!q) return alert("Type a song name");

  status.innerText = "Searching...";
  card.classList.add("hidden");

  try {
    // --- 1) iTunes API: get song info ---
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&limit=1`
    );

    const data = await res.json();

    if (!data.results || !data.results.length) {
      status.innerText = "❌ Song not found";
      return;
    }

    const song = data.results[0];

    // fill UI
    document.getElementById("coverImg").src =
      song.artworkUrl100.replace("100x100", "600x600");

    document.getElementById("songTitle").innerText = song.trackName;
    document.getElementById("songArtist").innerText = song.artistName;

    const date = new Date(song.releaseDate);
    document.getElementById("songDate").innerText =
      "Published: " + date.toLocaleDateString();

    const player = document.getElementById("previewPlayer");
    player.src = song.previewUrl;
    audioEl = player;

    // --- 2) get synced lyrics (karaoke timing) ---
    await fetchLyrics(song.artistName, song.trackName);

    status.innerText = "";
    card.classList.remove("hidden");

  } catch (e) {
    console.log(e);
    status.innerText = "⚠️ Network error";
  }
}

// ------------ FETCH LYRICS ---------------
async function fetchLyrics(artist, title) {
  const box = document.getElementById("lyricsLines");
  box.innerHTML = "Loading lyrics...";

  try {
    const res = await fetch(
      `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}&limit=1`
    );

    const data = await res.json();

    if (!data.length || !data[0].syncedLyrics) {
      box.innerHTML = "❌ Karaoke lyrics not found";
      syncedLines = [];
      return;
    }

    parseLRC(data[0].syncedLyrics);

  } catch (e) {
    box.innerHTML = "⚠️ Could not load lyrics";
    syncedLines = [];
  }
}

// ------------ PARSE LRC FORMAT -----------
function parseLRC(text) {
  const box = document.getElementById("lyricsLines");
  box.innerHTML = "";
  syncedLines = [];

  text.split("\n").forEach(line => {
    const m = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
    if (!m) return;

    const t = parseInt(m[1]) * 60 + parseFloat(m[2]);
    const content = m[3];

    const div = document.createElement("div");
    div.className = "line";
    div.innerText = content;
    box.appendChild(div);

    syncedLines.push({ time: t, el: div });
  });
}

// ------------ KARAOKE SYNC ---------------
function startKaraoke() {
  if (!audioEl || !syncedLines.length) return;

  function step() {
    const t = audioEl.currentTime;

    syncedLines.forEach((l, i) => {
      l.el.classList.remove("active");

      if (i === syncedLines.length - 1) {
        if (t >= l.time) l.el.classList.add("active");
      } else {
        if (t >= l.time && t < syncedLines[i + 1].time) {
          l.el.classList.add("active");
        }
      }
    });

    requestAnimationFrame(step);
  }

  step();
}
