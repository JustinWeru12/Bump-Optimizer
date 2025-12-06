import './style.css';
import { Card } from './components/Card.js';
import { SliderControl } from './components/SliderControl.js';
import { ShapeSelector } from './components/ShapeSelector.js';
import { ResultsPanel } from './components/ResultsPanel.js';
import { calculateBumpEfficiency } from './utils/calculations.js';
import { CarAnimation } from './components/CarAnimation.js';
import { createSpeedGraph, updateSpeedGraph, createAccelGraph, updateAccelGraph } from './components/Graphs.js';

// Initial State
const state = {
    v0_kmh: 60,
    vb_kmh: 20,
    ab: 6,
    aa: 2,
    tReact: 1,
    L: 2,
    shape: 'circular',
    h: 0.1,
    w: 1,
    aMax: 2
};

let currentResults = null;
let speedChart = null;
let accelChart = null;

function render() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <header class="flex items-center justify-between py-6 mb-8 border-b border-neutral-border">
            <div class="flex items-center gap-3">
                <img src="/logo.svg" alt="Logo" class="w-10 h-10 rounded-lg shadow-sm">
                <h1 class="text-xl font-bold text-text-primary">Bump Efficiency Optimizer</h1>
            </div>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <!-- Left Column: Controls (4 cols) -->
            <div class="lg:col-span-4 space-y-6">
                ${Card({
                    title: "Driver Parameters",
                    children: `
                        ${SliderControl({ id: 'v0', label: 'Initial Speed (v₀)', min: 10, max: 400, step: 1, value: state.v0_kmh, unit: 'km/h' })}
                        ${SliderControl({ id: 'vb', label: 'Bump Crossing Speed (v_b)', min: 5, max: 80, step: 1, value: state.vb_kmh, unit: 'km/h' })}
                        
                        <div class="relative">
                            ${SliderControl({ id: 'ab', label: 'Braking Decel (a_b)', min: 1, max: 25, step: 0.1, value: state.ab, unit: 'm/s²' })}
                            <div id="ab-extra-info" class="flex items-center gap-2 mt-[-10px] mb-4 text-xs text-text-secondary bg-neutral-surfaceMuted p-2 rounded-lg border border-neutral-border">
                                <!-- Icon and Text will be injected here -->
                            </div>
                        </div>

                        <div class="relative">
                            ${SliderControl({ id: 'aa', label: 'Accel After Bump (a_a)', min: 0.5, max: 15, step: 0.1, value: state.aa, unit: 'm/s²' })}
                            <div id="aa-extra-info" class="flex items-center gap-2 mt-[-10px] mb-4 text-xs text-text-secondary bg-neutral-surfaceMuted p-2 rounded-lg border border-neutral-border">
                                <!-- Icon and Text will be injected here -->
                            </div>
                        </div>

                        ${SliderControl({ id: 'tReact', label: 'Reaction Time', min: 0.1, max: 3, step: 0.1, value: state.tReact, unit: 's' })}
                    `
                })}

                ${Card({
                    title: "Bump Design",
                    children: `
                        ${ShapeSelector({ 
                            id: 'shape', 
                            value: state.shape 
                        })}
                        ${SliderControl({ id: 'L', label: 'Bump Length (L)', min: 0.5, max: 10, step: 0.1, value: state.L, unit: 'm' })}
                        ${SliderControl({ id: 'h', label: 'Bump Height (h)', min: 0.01, max: 0.3, step: 0.01, value: state.h, unit: 'm' })}
                        ${SliderControl({ id: 'w', label: 'Half-Width (w)', min: 0.1, max: 5, step: 0.1, value: state.w, unit: 'm' })}
                        ${SliderControl({ id: 'aMax', label: 'Max Safe Vertical Accel', min: 0.5, max: 5, step: 0.1, value: state.aMax, unit: 'm/s²' })}
                    `
                })}
            </div>

            <!-- Right Column: Visualization & Results (8 cols) -->
            <div class="lg:col-span-8 space-y-6">
                <!-- Results Header -->
                ${ResultsPanel()}

                <!-- Animation -->
                ${Card({
                    title: "Live Simulation",
                    children: `<div id="animation-container" class="w-full h-[300px] bg-neutral-background rounded-lg overflow-hidden relative"></div>`
                })}

                <!-- Graphs -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    ${Card({
                        title: "Speed Profile",
                        children: `<div class="relative h-64"><canvas id="speedChart"></canvas></div>`
                    })}
                    ${Card({
                        title: "Vertical Force",
                        children: `<div class="relative h-64"><canvas id="accelChart"></canvas></div>`
                    })}
                </div>
            </div>
        </div>

        <footer class="mt-12 py-8 border-t border-neutral-border text-center">
            <p class="text-sm text-text-tertiary">
                Powered by <a href="https://oriomnis.com" target="_blank" class="text-brand-primary hover:text-brand-primaryHover font-medium transition-colors">Orion Omis</a>
            </p>
        </footer>
    `;

    bindEvents();
    initCharts();
    initAnimation();
    update();
}

function bindEvents() {
    // Sliders & Inputs sync
    const keys = ['v0', 'vb', 'ab', 'aa', 'tReact', 'L', 'h', 'w', 'aMax'];
    
    keys.forEach(key => {
        const slider = document.getElementById(`${key}-slider`);
        const badge = document.querySelector(`[data-id="${key}"] .text-caption`);

        // Update state and UI on change
        const handler = (e) => {
            const val = parseFloat(e.target.value);
            state[key === 'v0' ? 'v0_kmh' : key === 'vb' ? 'vb_kmh' : key] = val;
            
            // Update badge text
            const unit = key.includes('v') ? 'km/h' : key.includes('a') ? 'm/s²' : key === 'tReact' ? 's' : 'm';
            if(badge) badge.innerText = `${val} ${unit}`;

            if (key === 'ab') {
                updateBrakeInfo(val);
            }
            if (key === 'aa') {
                updateAccelInfo(val);
            }

            update();
        };

        slider.addEventListener('input', handler);
        // Init info
        if (key === 'ab') updateBrakeInfo(state.ab);
        if (key === 'aa') updateAccelInfo(state.aa);
    });

    // Shape Selector
    document.addEventListener('shape-change', (e) => {
        state.shape = e.detail;
        
        // Update UI classes
        const buttons = document.querySelectorAll('.shape-btn');
        buttons.forEach(btn => {
            const isSelected = btn.dataset.value === state.shape;
            if (isSelected) {
                btn.className = "shape-btn flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all border-brand-primary bg-brand-primarySoft text-brand-primary";
            } else {
                btn.className = "shape-btn flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all border-neutral-border bg-neutral-surface hover:border-brand-primarySoft text-text-secondary";
            }
        });

        update();
    });
}

function updateBrakeInfo(val) {
    const el = document.getElementById('ab-extra-info');
    if (!el) return;

    const g = (val / 9.81).toFixed(2);
    let type = 'Normal/Comfort';
    let iconColor = 'text-status-success';
    
    if (val > 20) {
        type = 'Formula 1 (Peak)';
        iconColor = 'text-status-danger';
    } else if (val > 10) {
        type = 'High-Performance / Sports';
        iconColor = 'text-status-warning';
    } else if (val > 7) {
        type = 'Emergency Braking';
        iconColor = 'text-status-info';
    } else if (val > 4) {
        type = 'Hard Braking';
        iconColor = 'text-status-info';
    }

    el.innerHTML = `
        <svg class="w-4 h-4 ${iconColor}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <div class="flex flex-col">
            <span class="font-semibold text-text-primary">${g} g</span>
            <span class="text-[10px] uppercase tracking-wider">${type}</span>
        </div>
    `;
}

function updateAccelInfo(val) {
    const el = document.getElementById('aa-extra-info');
    if (!el) return;

    const g = (val / 9.81).toFixed(2);
    let type = 'Normal / Economy';
    let iconColor = 'text-status-success';
    
    if (val > 10) {
        type = 'Formula 1 (Launch)';
        iconColor = 'text-status-danger';
    } else if (val > 6) {
        type = 'Supercar / EV';
        iconColor = 'text-status-warning';
    } else if (val > 3) {
        type = 'Sports Car';
        iconColor = 'text-status-info';
    }

    el.innerHTML = `
        <svg class="w-4 h-4 ${iconColor}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <div class="flex flex-col">
            <span class="font-semibold text-text-primary">${g} g</span>
            <span class="text-[10px] uppercase tracking-wider">${type}</span>
        </div>
    `;
}

function initCharts() {
    const ctxSpeed = document.getElementById('speedChart').getContext('2d');
    const ctxAccel = document.getElementById('accelChart').getContext('2d');
    
    speedChart = createSpeedGraph(ctxSpeed);
    accelChart = createAccelGraph(ctxAccel);
}

function initAnimation() {
    new CarAnimation('animation-container', () => currentResults);
}

function update() {
    currentResults = calculateBumpEfficiency(state);

    // Update Results DOM
    document.getElementById('res-penalty').innerText = currentResults.timePenalty.toFixed(2);
    
    const safeEl = document.getElementById('res-safespeed');
    const safeStatus = document.getElementById('res-safestatus');
    
    if (currentResults.vBumpMax === Infinity) {
        safeEl.innerText = "∞";
        safeStatus.innerHTML = `<span class="w-2 h-2 rounded-full bg-status-success"></span> Safe`;
        safeStatus.className = "inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-caption font-medium bg-status-successSoft text-status-success";
    } else {
        const maxKmh = (currentResults.vBumpMax * 3.6).toFixed(1);
        safeEl.innerText = maxKmh;
        
        if (state.vb_kmh <= parseFloat(maxKmh)) {
            safeStatus.innerHTML = `<span class="w-2 h-2 rounded-full bg-status-success"></span> Safe`;
            safeStatus.className = "inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-caption font-medium bg-status-successSoft text-status-success";
        } else {
            safeStatus.innerHTML = `<span class="w-2 h-2 rounded-full bg-status-danger"></span> Unsafe`;
            safeStatus.className = "inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-caption font-medium bg-status-dangerSoft text-status-danger";
        }
    }

    document.getElementById('res-totaldist').innerText = currentResults.Dtotal.toFixed(1) + " m";
    document.getElementById('res-brakedist').innerText = currentResults.dBrake.toFixed(1) + " m";
    document.getElementById('res-actualtime').innerText = currentResults.Tactual.toFixed(2) + " s";
    document.getElementById('res-idealtime').innerText = currentResults.Tideal.toFixed(2) + " s";

    // Update Graphs
    if (speedChart) updateSpeedGraph(speedChart, currentResults);
    if (accelChart) updateAccelGraph(accelChart, currentResults);
}

// Start
document.addEventListener('DOMContentLoaded', render);

