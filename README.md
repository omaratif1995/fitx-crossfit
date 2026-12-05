# FitX CrossFit Forge — Dynamic Athletic Coach (PWA)

A mobile-first, offline-ready CrossFit and overall athleticism Progressive Web App built specifically for the **FitX Cross-Fitness Area (Turnecke)** + resistance bands, with one-tap switching for **FitX Main Floor Barbells**, **Hotel Gyms**, and **Hotel Rooms**.

## Key Features
- **Dynamic Coach ("Pick Up Where I Stopped")**: Automatically adapts to your real schedule — back-to-back days (e.g., Saturday → Sunday), 48h gaps (Saturday → Monday), 7+ day travel gaps (auto Re-Entry Ramp + Repeat option), and 3+ day streak fatigue protection.
- **Static Weekly Plans (2, 3, 4, 5, or 6 days/week)**: Switch anytime between Dynamic Coach and structured Mon–Sun weekly templates.
- **Lower-Back Daily Check-In (Green / Yellow / Red)**: Mandatory 7-min spine primer (McGill Big 3, dead bugs, glute bridges) + 45° back extension bench progression + automatic spine-friendly movement swaps on stiff days.
- **4-Phase Progression (Deconditioned → Head-to-Head CrossFit Rx)**: Takes strict pull-ups from 3–5 → 15+ → dip-belt weighted pull-ups, builds deep spine-safe squats, and develops Concept2 RowErg + Air Bike aerobic capacity for running & swimming transfer.
- **Built-In Offline CrossFit Timer**: EMOM, AMRAP, For Time, Intervals/Tabata, and Rest countdown with Web Audio beeps and Screen Wake Lock.

## Running Locally or on Your Phone
1. **Desktop / Local Preview**:
   ```powershell
   cd fitx-crossfit
   python serve.py
   ```
   Open `http://localhost:8095` in your browser.
2. **Phone at FitX & Hotels (GitHub Pages / PWA)**:
   Push this folder to a GitHub repository and enable **GitHub Pages** (`Settings → Pages → Deploy from branch`). Open the HTTPS link on your phone and tap **Add to Home Screen** — it caches 100% offline!
