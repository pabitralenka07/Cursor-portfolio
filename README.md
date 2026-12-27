# ⚡ Cursor-Style AI/ML Portfolio — Pabitra Lenka

An interactive, Cursor-inspired personal portfolio website for **Pabitra Lenka** (AI/ML Engineer & Full-Stack Developer). Built with **zero frameworks or external dependencies** — press `Space` (or click) and watch **18 autonomous cursor agents** assemble the entire page live in real time.

---

## ✨ Key Features

- 🖱️ **18 Autonomous Cursor Agents**: Multi-cursor choreography (`layout`, `type`, `color`, `copy`, `motion`, `pixels`) that scans, draws, types, and reveals every section live.
- 🔊 **Synthesized Web Audio SFX**: Real-time procedural ticks, pops, whooshes, and chords using the browser's Web Audio API (toggleable anytime).
- 🎨 **Dynamic Accent Themes**: Switch between `yellow`, `red`, `mint`, and `violet` on the fly.
- 🌌 **Particle Swarm Finale**: Interactive canvas particle swarm at the contact section spelling `PABITRA ♥ AI / ML`.
- 🎛️ **Live HUD Controls**: Play/Pause, Auto-scroll toggle, playback speed (`0.5x` / `1x` / `2x`), sound mute, and instant replay.
- ♿ **Reduced Motion Support**: Automatically renders the completed page for users with `prefers-reduced-motion: reduce`.
- ⚡ **Zero Dependencies**: Pure vanilla HTML5, CSS3, and ES6+ JavaScript with self-hosted variable fonts (`Big Shoulders Display` & `Bricolage Grotesque`).

---

## 🧭 Portfolio Sections

- 🏠 **Hero**: Live-drawn SVG display header (`AI ENGINEER`), intro, portrait, current work bench, and quick stats.
- 📖 **About & Timeline**: Academic and internship journey (2021–2026) from Baleshwar to NIT Bhubaneswar, Internpy, and Mind Brain.
- 🛠️ **Things I've Shipped**:
  - 🌐 **Full-Stack Web App** (`React.js`, `Node.js`, `SQL`)
  - 👁️ **Face Emotion Detection** (`Python`, `OpenCV`, `TensorFlow`)
  - 📊 **ML Prediction System** (`Python`, `Scikit-learn`, `Pandas`)
  - 💬 **Customer Feedback Analysis** (`Python`, `TensorFlow`, `Word2Vec`)
  - 🎬 **Sentiment Analysis LSTM** (`Python`, `LSTM`, `GloVe`)
  - 🖥️ **Bank Account Manager** (`C`, `Concurrency`, `Client-Server`)
- 🧱 **Tech Stack**: AI & ML, Web & Data, and Tools & Ops.
- 📬 **Contact**: Direct Email, GitHub, and LinkedIn links.

---

## ⌨️ Controls & Shortcuts

| Key / Action | Description |
| :--- | :--- |
| `Space` / Click | ▶️ Start or pause the live build |
| `A` | 📜 Toggle auto-scroll tour |
| `R` | 🔄 Replay the build animation |
| `M` | 🔇 Mute / unmute sound effects |
| `C` | 🎨 Cycle accent color (`yellow`, `red`, `mint`, `violet`) |
| `H` | 🫥 Toggle clean mode (hide cursor) |
| `1` / `2` / `3` | ⏩ Set playback speed (`1x` / `2x` / `0.5x`) |

### 🔗 URL Query Parameters

Customize behavior directly via the URL:

```text
?auto          # Auto-start the build immediately
?accent=mint   # Start with a specific accent (yellow | red | mint | violet)
?agents=24     # Set number of cursor agents (4–60)
?speed=2       # Set initial playback speed (0.25–4)
?mute          # Start muted
```

---

## 📁 Project Structure

```text
.
├── index.html                  # Semantic page structure & HUD
├── css/
│   └── styles.css              # Grid layout, animations, & theme variables
├── js/
│   └── main.js                 # Agent choreography, Web Audio SFX, & particle swarm
└── assets/
    ├── fonts/                  # Self-hosted WOFF2 variable fonts
    └── images/                 # Portrait image (portrait.webp)
```

---

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/pabitralenka07/Cursor-portfolio.git
   cd Cursor-portfolio
   ```

2. **Run locally**
   Open `index.html` directly in your browser, or serve it with any static server:
   ```bash
   npx serve .
   # or
   python3 -m http.server 8000
   ```

3. **Customize**
   Edit the `CFG` object at the top of `js/main.js` to update links, agent count, default accent, finale text, or sound settings.

---

## 📬 Connect

- 📧 **Email**: `pabitralenka489@gmail.com`
- 💻 **GitHub**: [@pabitralenka07](https://github.com/pabitralenka07)
