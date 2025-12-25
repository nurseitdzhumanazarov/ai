import { useEffect } from "react";
import "./App.css";

function App() {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "/karaoke.js";
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  return (
    <div>
      <canvas id="visualizer" width="900" height="300"></canvas>

      <h1>🎤 Music Finder Karaoke</h1>

      <div className="searchBox">
        <input id="songInput" placeholder="Type song or artist name..." />
        <button onClick={() => window.searchMusic()}>Search</button>
      </div>

      <p id="status"></p>

      <div id="resultCard" className="hidden">

        <img id="coverImg" alt="" />

        <h2 id="songTitle"></h2>
        <h3 id="songArtist"></h3>
        <p id="songDate"></p>

        <audio id="previewPlayer" controls onPlay={() => window.startKaraoke()} />

        <div id="lyricsBox">
          <div id="lyricsLines"></div>
        </div>
      </div>
    </div>
  );
}

export default App;
