# Night Float — PGY-1 On-Call Simulator

An interactive, browser-based overnight PGY-1 cross-cover game featuring a 3D on-call room, a simplified **Epoch ChartSpace** 3-tab EHR, an **Epoch Haikoo** mobile pager, bedside patient evaluations, and fatigue management.

> **Disclaimer:** Educational clinical judgment simulation with fictional patients, clinicians, and hospital details. Not intended for clinical use or medical guidance.

## Gameplay Highlights
- **3D On-Call Room**: Walk around (`WASD` / Arrows), sit at your single **Epoch** terminal (`C` or click), answer corridor door knocks or step out to the floor (`E`), grab an Energy Drink (`R`), or rest in the call bed.
- **3-Tab Epoch ChartSpace EHR**:
  1. **Patient List** — Triage cross-cover pages by acuity (`STAT`, `URGENT`, `PRIORITY`).
  2. **Summary** — Inspect vital signs, abnormal lab flags, MAR, clinical notes, and live ECG strips.
  3. **Orders** — Place, hold, or push back on orders and supply real clinical indications (avoiding lazy traps like `"Pain"`).
- **Epoch Haikoo Pager (`F`)**: Threaded nurse and senior pages with alarming alerts, re-page nags, clarifying questions, and chart-/bedside-gated replies.
- **Bedside Evaluations (`E` / Door)**: Walk out of the call room to Floor 4 to examine patients in person before signing bedside-dependent orders.
- **Energy & Fatigue Blur**: Energy depletes over time (toggleable in **Settings**), progressively blurring the screen. Replenish with an **Energy Drink** (`0 min` cost, faster drain afterward) or **Call Bed Rest** (`25 min` cost while timers tick, resets drain rate).

## Controls
- `W A S D` / `Arrows` — Walk around the call room (`Shift` to hurry)
- `Mouse Drag` — Look around while standing
- `Click` / `C` — Sit at desk or interact with monitor, door, energy drink, or bed
- `Space` / `1` `2` `3` — Open Epoch workstation and switch tabs
- `F` — Raise / lower Haikoo phone
- `E` — Answer door knock or leave room for bedside exam
- `R` — Drink Energy Drink
- `Esc` — Close panel / stand up / pause
- `L` / `M` / `N` / `P` — Shift Log / Mute / Ambient music / Pause

## Running Locally or on GitHub Pages
Zero build step required — open `index.html` directly in a modern browser or enable **GitHub Pages** on your repository's root branch.
