# Bump Efficiency Optimizer

A production-quality web app for calculating and visualizing speed bump efficiency and car physics.

## Features
- **Physics Engine**: Calculates braking distances, time penalties, and vertical forces.
- **Interactive Animation**: Visualizes the car traversing the bump with suspension effects.
- **Real-time Graphs**: Speed profiles and vertical acceleration plots.
- **Design System**: Built with a custom "Tickloop" design system using Tailwind CSS.

## Setup & Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open the URL provided (usually http://localhost:5173).

## Tech Stack
- **Framework**: Vanilla JS (ES Modules)
- **Styling**: Tailwind CSS
- **Charts**: Chart.js
- **Build Tool**: Vite

## Project Structure
- `/src/components`: UI components (Card, Slider, etc.)
- `/src/utils`: Physics calculations
- `/src/main.js`: App entry point
- `design.json`: Design system source of truth

