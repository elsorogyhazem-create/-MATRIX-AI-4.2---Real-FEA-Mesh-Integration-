# MATRIX AI - Engineering Materials Intelligence Platform

A high-performance engineering materials intelligence platform built with React, Vite, and Tailwind CSS (v4). MATRIX AI enables materials engineers, aerospace designers, and structural analysts to select, compare, and analyze metallurgy specimens under multiaxial fatigue, thermal limits, and stress envelopes.

## Features

- **Interactive Navigation HUD**: Seamless switching between structural modules with real-time platform system status.
- **Microstructural & Fatigue Dashboard**: Dynamic visualization of shear stress limits, UTS (Ultimate Tensile Strength), elastic modulus, and failure thresholds.
- **Material Lookup & Phase Analysis**: Explore chemical composition, crystal structures (e.g., HCP/BCC dual-phase), and thermal limits for aerospace alloys.
- **Thermal & Environmental Requirement Search**: Query-driven engine for thermal conductivity boundaries, specific stiffness optimization, and corrosive scaling thresholds.
- **Multialloy Trade-Space Comparison**: Side-by-side spec comparison tool highlighting weight, cost, thermal capacity, and weldability metrics.
- **Hyper-Threaded AI Co-Pilot**: An engineering chat assistant designed to execute chain-of-thought analysis for complex alloy profiles and thermal recommendations.
- **Simulation Pipeline Roadmap**: Live interactive preview of planned modules (Digital Twins, Generative Design, FEM solver exports).

## Core Technologies

- **Frontend Framework**: React 18+ (TypeScript)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Animations**: Motion (framer-motion)

---

## Local Development & Setup

Follow these steps to run the MATRIX AI platform on your local workstation:

### Prerequisites

Ensure you have **Node.js (v18 or higher)** and **npm** installed on your system.

### 1. Extract the Project Files
If you downloaded this project as a ZIP archive, extract its contents to a directory of your choice:
```bash
unzip matrix-materials-intelligence.zip -d matrix-materials-intelligence
cd matrix-materials-intelligence
```

### 2. Install Dependencies
Run the package installation command to pull down required libraries (React, Vite, Motion, Lucide, Recharts, and Tailwind CSS):
```bash
npm install
```

### 3. Run the Development Server
Launch the local dev environment:
```bash
npm run dev
```
Once the server starts, open your browser and navigate to the address displayed in your terminal (usually `http://localhost:5173` or `http://localhost:3000`).

### 4. Build for Production
To bundle and compile the application for production deployment:
```bash
npm run build
```
This will compile all TypeScript, JSX, and CSS files into a highly optimized, static bundle in the `dist/` directory. You can host this folder on any static web server (Netlify, Vercel, Firebase Hosting, Cloud Run, AWS S3, etc.).

---

## Project Structure

```text
├── src/
│   ├── main.tsx                # React application entrypoint
│   ├── App.tsx                 # Main layout router and footer HUD
│   ├── index.css               # Global stylesheet importing Tailwind CSS v4
│   ├── types.ts                # Shared materials databases, alloys database, and chat types
│   └── components/             # Reusable engineering modules
│       ├── LandingPage.tsx     # Platform splash and entry matrix
│       ├── Navigation.tsx      # Terminal-style top status bar and active tab switches
│       ├── Dashboard.tsx       # Live interactive stress/strain visualizers & fatigue graphs
│       ├── MaterialLookup.tsx  # Detailed metallurgy and chemical composition viewer
│       ├── RequirementSearch.tsx # Structural requirement query filters
│       ├── MaterialComparison.tsx # Dual alloy side-by-side benchmarking matrix
│       ├── MaterialDetailsView.tsx # Dedicated deep-dive structural specifications sheet
│       ├── AIAssistant.tsx     # Chain-of-thought chat simulator for thermal/stress envelopes
│       └── Roadmap.tsx         # Future timeline and FEA/sensor integration roadmap
├── public/                     # Static assets served directly (contains the ZIP archive)
├── package.json                # Project dependencies and workspace scripts
├── tsconfig.json               # TypeScript compiler config
├── vite.config.ts              # Vite configuration (React & Tailwind v4 plugin integrations)
└── README.md                   # Project documentation and setup guidelines
```

---

*Licensed under the Apache-2.0 License. Designed for aerospace materials optimization and advanced metallurgy research.*
