# 🏎️ APEX RACING — Formula 1

\<p align="center">   \<strong>Explore the machine. Understand the engineering. Experience the race.\</strong> \</p>

\<p align="center">   \<a href="[https://apex-racing-f1.vercel.app/](https://apex-racing-f1.vercel.app/)">     \<img src="[https://img.shields.io/badge/🌐\_LIVE_DEMO-Visit_Apex_Racing-E10600?style=for-the-badge](https://img.shields.io/badge/🌐_LIVE_DEMO-Visit_Apex_Racing-E10600?style=for-the-badge)" alt="Visit Live Website">   \</a>   \<a href="[https://github.com/Aaryan08-web/APEX_RACING_F1](https://github.com/Aaryan08-web/APEX_RACING_F1)">     \<img src="[https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge\&logo=github)" alt="GitHub Repository">   \</a> \</p>

---

## 🏁 About the Project

**Apex Racing** is an interactive Formula 1 educational and visualization website designed to make the engineering, technology, teams, rules, and history of Formula 1 easier to explore.

Instead of presenting information through static articles, Apex Racing combines interactive 3D visualizations, animations, engineering explanations, racing data, and hands-on experiences to create an immersive Formula 1 learning environment.

Explore a Formula 1 car, understand how aerodynamics works, discover the power unit, learn about tyre compounds and pit stops, explore teams and championships, and experience interactive racing features — all in one website.

**The goal:** Make Formula 1 engineering and racing technology engaging, interactive, and accessible.

🔗 **Explore the live website:** [https://apex-racing-f1.vercel.app/](https://apex-racing-f1.vercel.app/)

---

## ✨ Key Features

### 🚘 1. Interactive 3D Formula 1 Car

- Explore a procedurally constructed 3D Formula 1 car.
- Discover individual car components and their functions.
- Understand the engineering behind different parts of the machine.
- Interact with the 3D scene and explore the vehicle.

### 🌬️ 2. Aerodynamics Visualization

- Explore the relationship between downforce and drag.
- Switch between Corner Mode and Straight Mode.
- Understand how adjustable aerodynamic elements influence performance.
- Learn about the aerodynamic concepts behind modern Formula 1 cars.

### ⚡ 3. Power Unit Exploration

- Discover the major components of a Formula 1 hybrid power unit.
- Explore the interaction between combustion and electrical power.
- Use the X-ray visualization to examine the power unit.

### 🛞 4. Tyres and Pit Stops

- Explore different tyre compounds.
- Understand tyre characteristics and racing applications.
- Experience an interactive pit-stop visualization.
- Learn about tyre strategies and race regulations.

### 🏎️ 5. Race Weekend Experience

- Understand Grand Prix and Sprint weekend formats.
- Explore qualifying sessions and race structures.
- Learn about racing flags, regulations, and championship points.

### 🏆 6. Teams and Drivers

- Explore the Formula 1 team lineup.
- Discover driver and team information.
- Switch between team colours and visualize different liveries.

*Team colours are representative visualizations and are not official team liveries.*

### 📊 7. Season Standings

- Explore the 2026 Formula 1 championship standings included in the project data.
- Switch between Drivers' and Constructors' standings.
- Discover championship results and performance information.

### 📅 8. Racing Calendar

- Explore the Formula 1 race calendar.
- Discover Grand Prix rounds and Sprint weekends.
- Navigate the season schedule.

### 📜 9. Formula 1 History

- Explore historical Formula 1 champions.
- Discover championship records and achievements.
- Learn about important moments in Formula 1 history.

### 🖼️ 10. Interactive 3D Gallery

- Explore different views of the 3D Formula 1 car.
- Generate visual snapshots from the active 3D model.
- Open images through an interactive lightbox.
- Navigate between gallery views.

### 🔄 11. 360° Studio

- Explore the Formula 1 car in an interactive 3D environment.
- Rotate the car to inspect different angles.
- Use zoom and camera controls.
- Experience the vehicle through an immersive studio interface.

### 🟢 12. Start Line Reaction Game

- Experience a Formula 1-inspired starting-light sequence.
- React when all five red lights go out.
- Measure your reaction time.
- Save your personal best locally in your browser.

### 🔊 13. Synthesized Engine Sound

- Experience a procedurally synthesized engine sound using the Web Audio API.
- Engine behavior responds to scrolling and the existing interaction logic.
- Sound is off by default and can be controlled through the website interface.

### ⭐ 14. Visitor Rating

- Submit a five-star experience rating.
- Restore your previous rating on future visits.
- Change your rating whenever you want.
- Store ratings locally in your browser.

**Privacy note:** Ratings are stored only on the visitor's device. They are not sent to a server or collected centrally by the website owner.

---

## 🛠️ Technology Stack

Apex Racing is built using a lightweight frontend architecture without a backend or build system.

| Technology           | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| HTML5                | Website structure and semantic content               |
| CSS3                 | Styling, responsive layouts, and animations          |
| JavaScript (Vanilla) | Interactive functionality and application logic      |
| Three.js             | Interactive 3D car and visualization                 |
| Web Audio API        | Procedurally synthesized engine sound                |
| LocalStorage API     | Local rating and reaction-game best-time persistence |
| Vercel               | Static website hosting and deployment                |
| Git & GitHub         | Version control and source-code hosting              |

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
- **js/app.js:** Application initialization and integration of feature modules.
- **js/core/:** Shared utilities, browser storage, and common functionality.
- **js/data/:** Structured Formula 1 content and datasets.
- **js/features/:** Independent interactive website features.
- **js/lib/:** Locally bundled third-party JavaScript libraries.
- **js/three/:** Three.js car construction and 3D scene management.
- **assets/:** Local fonts and other static resources.

---

## 🚀 Getting Started

You can run Apex Racing locally without installing a JavaScript framework or package manager.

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

You can open `index.html` directly in your browser, or use a local development server.

For example, with the VS Code Live Server extension:

1. Open the project folder in VS Code.
2. Install the Live Server extension if needed.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

The website should open in your browser.

**No npm installation, dependency installation, compilation, or build command is required.**

---

## 🌐 Live Deployment

Apex Racing is deployed on Vercel.

\<p align="center">   \<a href="[https://apex-racing-f1.vercel.app/](https://apex-racing-f1.vercel.app/)">     \<img src="[https://img.shields.io/badge/OPEN_APEX_RACING-E10600?style=for-the-badge&logo=vercel&logoColor=white](https://img.shields.io/badge/OPEN_APEX_RACING-E10600?style=for-the-badge\&logo=vercel\&logoColor=white)" alt="Open Apex Racing">   \</a> \</p>

**Production URL:** [https://apex-racing-f1.vercel.app/](https://apex-racing-f1.vercel.app/)

**Hosting:** Vercel

**Deployment type:** Static website

The project is connected to GitHub for source control and deployment updates.

---

## 🧪 Testing and Quality Assurance

The final release audit included:

- JavaScript syntax validation across all application scripts.
- Local HTML, CSS, JavaScript, and font resource verification.
- Browser console and runtime error checks.
- Three.js rendering and WebGL verification.
- Interactive feature regression testing.
- Rating persistence, overwrite, and storage-failure testing.
- Reaction-game best-time persistence testing.
- Synthesized engine sound behavior testing.
- Responsive layout testing across nine viewport sizes.
- Keyboard interaction and accessibility checks.
- GitHub repository and Vercel deployment-readiness check

|   |   |
| - | - |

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

These are potential future enhancements, not claims about currently implemented functionality.

---

## 👨‍💻 Author

**Aashish Chippa**

Designed and developed as an interactive Formula 1 engineering and visualization project.

\<p align="left">   \<a href="[https://github.com/Aaryan08-web](https://github.com/Aaryan08-web)">     \<img src="[https://img.shields.io/badge/GitHub-Aaryan08--web-181717?style=for-the-badge&logo=github](https://img.shields.io/badge/GitHub-Aaryan08--web-181717?style=for-the-badge\&logo=github)" alt="GitHub Profile">   \</a>   \<a href="[https://apex-racing-f1.vercel.app/](https://apex-racing-f1.vercel.app/)">     \<img src="[https://img.shields.io/badge/Portfolio_Project-APEX_RACING-E10600?style=for-the-badge](https://img.shields.io/badge/Portfolio_Project-APEX_RACING-E10600?style=for-the-badge)" alt="Apex Racing">   \</a> \</p>

---

\<p align="center">   \<strong>APEX RACING\</strong>   \<br>   \<em>Built for the love of speed, engineering, and Formula 1.\</em>   \<br>\<br>   \<a href="[https://apex-racing-f1.vercel.app/](https://apex-racing-f1.vercel.app/)">Visit Live Website ↗\</a> \</p>
