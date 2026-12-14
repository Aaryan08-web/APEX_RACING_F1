# 🏎️ APEX RACING — Formula 1 Explained in 3D

**Explore the machine. Understand the engineering. Experience the race.**

[![Live Website](https://img.shields.io/badge/VISIT_WEBSITE-E10600?style=for-the-badge&logo=vercel&logoColor=white)](https://apex-racing-f1.vercel.app/)
[![GitHub Repository](https://img.shields.io/badge/GITHUB-APEX_RACING_F1-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Aaryan08-web/APEX_RACING_F1)
[![Portfolio](https://img.shields.io/badge/PORTFOLIO-AARYAN08--WEB-2563EB?style=for-the-badge)](https://github.com/Aaryan08-web)

---

## 🏁 About the Project

**Apex Racing** is an interactive Formula 1 educational and visualization website designed to make the engineering, technology, teams, and history of Formula 1 engaging and accessible.

The website combines interactive 3D visualizations, animations, engineering explanations, racing information, and hands-on experiences to create an immersive Formula 1 learning environment.

Explore a Formula 1 car, understand aerodynamics, discover the power unit, learn about tyre compounds and pit stops, explore teams and championships, and experience interactive racing features — all in one place.

**The goal:** Make Formula 1 engineering and racing technology engaging, interactive, and accessible.

### 🌐 Live Website

**[https://apex-racing-f1.vercel.app/](https://apex-racing-f1.vercel.app/)**

---

## ✨ Features

### 🚘 Interactive 3D Formula 1 Car
- Explore a procedurally constructed 3D Formula 1 car.
- Discover individual car components and their functions.
- Understand the engineering behind different parts.
- Interact with the 3D scene.

### 🌬️ Aerodynamics Visualization
- Explore the relationship between downforce and drag.
- Switch between Corner Mode and Straight Mode.
- Understand how aerodynamic elements influence performance.
- Discover the aerodynamic concepts behind Formula 1 cars.

### ⚡ Power Unit Exploration
- Discover the major components of a Formula 1 hybrid power unit.
- Explore the interaction between combustion and electrical power.
- Use the X-ray visualization to examine the power unit.

### 🛞 Tyres and Pit Stops
- Explore different tyre compounds.
- Understand tyre characteristics and racing applications.
- Experience an interactive pit-stop visualization.
- Learn about tyre strategies and racing regulations.

### 🏎️ Race Weekend
- Explore Grand Prix and Sprint weekend formats.
- Understand qualifying sessions and race structures.
- Learn about racing flags, regulations, and championship points.

### 🏆 Teams and Drivers
- Explore Formula 1 teams and drivers.
- Discover team and driver information.
- Switch between team colours and visualize different liveries.

*Team colours are representative visualizations and are not official team liveries.*

### 📊 Season Standings
- Explore the 2026 Formula 1 championship standings included in the project data.
- Switch between Drivers' and Constructors' standings.
- Discover championship information and results.

### 📅 Racing Calendar
- Explore the Formula 1 race calendar.
- Discover Grand Prix rounds and Sprint weekends.
- Navigate the season schedule.

### 📜 Formula 1 History
- Explore historical Formula 1 champions.
- Discover championship records and achievements.
- Learn about important moments in Formula 1 history.

### 🖼️ Interactive 3D Gallery
- Explore different views of the 3D Formula 1 car.
- Generate snapshots from the active 3D model.
- Open images through an interactive lightbox.
- Navigate between gallery views.

### 🔄 360° Studio
- Explore the Formula 1 car in an interactive 3D environment.
- Rotate the car to inspect different angles.
- Use zoom and camera controls.

### 🟢 Start Line Reaction Game
- Experience a Formula 1-inspired starting-light sequence.
- React when all five red lights go out.
- Measure your reaction time.
- Save your personal best locally in your browser.

### 🔊 Synthesized Engine Sound
- Experience a procedurally synthesized engine sound using the Web Audio API.
- Engine behavior responds to scrolling and existing interaction logic.
- Sound is off by default and can be controlled through the website.

### ⭐ Five-Star Rating
- Submit a rating from one to five stars.
- Restore your previous rating on future visits.
- Change your rating whenever you want.
- Store ratings locally in your browser.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure and semantic content |
| CSS3 | Styling, responsive layouts, and animations |
| Vanilla JavaScript | Interactive functionality and application logic |
| Three.js | 3D car and visualizations |
| Web Audio API | Synthesized engine sound |
| LocalStorage API | Local rating and reaction-game persistence |
| Git & GitHub | Version control and source-code hosting |
| Vercel | Static website hosting and deployment |

**3D Library:** Three.js r149

---

## 📁 Project Structure

```text
APEX_RACING_F1/
│
├── index.html
├── README.md
├── .gitignore
│
├── assets/
│   └── fonts/
│       └── orbitron/
│           ├── Orbitron-VariableFont_wght.ttf
│           └── OFL.txt
│
├── css/
│   ├── fonts.css
│   └── style.css
│
└── js/
    ├── app.js
    │
    ├── core/
    │   └── utils.js
    │
    ├── data/
    │   └── data.js
    │
    ├── features/
    │   ├── gallery.js
    │   ├── rating.js
    │   ├── reaction-game.js
    │   └── sections.js
    │
    ├── lib/
    │   ├── three.min.js
    │   └── three.LICENSE.txt
    │
    └── three/
        ├── car.js
        └── stage.js
```

### Architecture Overview

- **index.html:** Main website entry point and content structure.
- **css/:** Typography, visual styling, responsive layouts, and animations.
- **js/app.js:** Application initialization and feature integration.
- **js/core/:** Shared utilities, browser storage, and common functionality.
- **js/data/:** Formula 1 content and datasets.
- **js/features/:** Independent interactive website features.
- **js/lib/:** Locally bundled third-party libraries.
- **js/three/:** Three.js car construction and 3D scene management.
- **assets/:** Local fonts and static resources.

---

## 🚀 Getting Started

Apex Racing uses a lightweight frontend architecture. No JavaScript framework, package manager, or build process is required.

### Prerequisites

- A modern web browser.
- Git.
- A local development server (recommended).

### 1. Clone the repository

```bash
git clone https://github.com/Aaryan08-web/APEX_RACING_F1.git
```

### 2. Navigate to the project

```bash
cd APEX_RACING_F1
```

### 3. Run the website

Open `index.html` in your browser or use a local development server.

**Using VS Code Live Server:**

1. Open the project folder in VS Code.
2. Install the Live Server extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

The website will open in your browser.

---

## 🌐 Live Deployment

Apex Racing is deployed using Vercel.

[![Deployed on Vercel](https://img.shields.io/badge/DEPLOYED_ON-VERCEL-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://apex-racing-f1.vercel.app/)

**Live URL:** https://apex-racing-f1.vercel.app/

**Deployment Type:** Static Website

The project is connected to GitHub for source control and deployment updates.

---

## 🧪 Testing and Quality Assurance

The final release audit included:

- JavaScript syntax validation across all application scripts.
- HTML, CSS, JavaScript, and font resource verification.
- Browser console and runtime error checks.
- Three.js rendering and WebGL verification.
- Interactive feature regression testing.
- Rating persistence, overwrite, and storage-failure testing.
- Reaction-game best-time persistence testing.
- Synthesized engine sound behavior testing.
- Responsive layout testing across nine viewport sizes.
- Keyboard interaction and accessibility checks.
- GitHub repository and Vercel deployment-readiness checks.

### Responsive Viewports Tested

| Device | Resolution |
|---|---|
| Small mobile | 320 × 700 |
| Mobile | 360 × 800 |
| Mobile | 390 × 844 |
| Large mobile | 430 × 932 |
| Tablet portrait | 768 × 1024 |
| Tablet landscape | 1024 × 768 |
| Laptop | 1366 × 768 |
| Desktop | 1440 × 900 |
| Large desktop | 1920 × 1080 |

**Tested environments:** Chrome and Microsoft Edge 136, including browser-based mobile and tablet emulation.

**Not yet tested:** Firefox, Safari, and physical mobile/tablet devices.

---

## 🔐 Storage and Privacy

Apex Racing is a frontend-only project.

- No backend server is required.
- No database is required.
- Visitor ratings are stored locally using the browser's LocalStorage API.
- Reaction-game best times are stored locally.
- Ratings are not transmitted to the website owner.
- Clearing browser storage may remove saved ratings and personal bests.

The website does not provide a central rating or visitor-feedback dashboard.

---

## 📜 Credits and Licenses

This project uses locally bundled third-party resources.

- **Three.js:** Used for 3D graphics and visualization. Distributed with its MIT license in `js/lib/three.LICENSE.txt`.
- **Orbitron:** Font distributed under the SIL Open Font License 1.1. License information is included in `assets/fonts/orbitron/OFL.txt`.

Other fonts and resources should be used in accordance with their respective licenses and attribution requirements.

### Formula 1 Disclaimer

Apex Racing is an independent educational and visualization project. It is not affiliated with, endorsed by, or officially associated with Formula 1, FIA, or any Formula 1 team.

Formula 1 names and related marks belong to their respective owners. Racing data and visualizations are provided for educational and informational purposes.

---

## 🔮 Future Improvements

Potential future enhancements include:

- Additional interactive 3D engineering visualizations.
- More detailed component-level explanations.
- Expanded historical Formula 1 datasets.
- Additional racing scenarios and interactive learning experiences.
- Further accessibility and cross-browser improvements.

These are potential future enhancements, not currently implemented features.

---

## 👨‍💻 Author

**Aashish Chippa**

[![GitHub](https://img.shields.io/badge/GITHUB-AARYAN08--WEB-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Aaryan08-web)

---

### 🏁 APEX RACING

*Built for the love of speed, engineering, and Formula 1.*

**[VISIT THE LIVE WEBSITE →](https://apex-racing-f1.vercel.app/)**