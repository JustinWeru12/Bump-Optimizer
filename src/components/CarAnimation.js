
const CAR_SVG_PATHS = {
    detail1: "M766.976 508.736c80.576 0 152.448 32.128 199.232 82.176",
    body: "M64.704 684.992c10.816 19.2 32.064 32.192 56.576 32.192h784.64c35.84 0 64.832-27.648 64.832-61.76v-17.408h-36.608a15.744 15.744 0 0 1-16.064-15.296v-71.808a277.57 277.57 0 0 0-150.144-44.16h1.6l-55.04-.256c-53.632-115.2-157.504-210.752-294.208-210.752-136.512 0-251.008 89.728-282.176 210.688H121.28c-35.456 0-56.128 27.392-56.128 61.184",
    tailLight: "M64.704 654.464h13.76a39.17 39.17 0 0 0 40.064-38.272v-17.6c0-21.12-17.92-38.208-40.064-38.208H65.088",
    rearWheel: "M160 684.992a101.632 96.832 0 1 0 203.264 0 101.632 96.832 0 1 0-203.264 0",
    rearRim: "M218.88 684.992a42.752 40.768 0 1 0 85.504 0 42.752 40.768 0 1 0-85.504 0",
    frontWheel: "M652.032 684.992a101.568 96.832 0 1 0 203.136 0 101.568 96.832 0 1 0-203.136 0",
    frontRim: "M710.912 684.992a42.752 40.768 0 1 0 85.504 0 42.752 40.768 0 1 0-85.504 0",
    headLight: "M966.272 591.104v-.192a258 258 0 0 0-48.192-40v71.808c0 8.448 7.232 15.296 16.064 15.296h36.608v-42.304z",
    windows: "M405.568 335.616c-104.896 6.336-191.296 76.8-216.64 170.816h216.64zm40.128 170.816h216.64c-41.216-86.848-117.12-159.616-216.64-170.048z"
};

export class CarAnimation {
    constructor(containerId, getParams) {
        this.container = document.getElementById(containerId);
        this.getParams = getParams;
        this.canvas = document.createElement('canvas');
        this.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        
        // Create Path2D objects
        this.carPaths = {};
        Object.keys(CAR_SVG_PATHS).forEach(key => {
            this.carPaths[key] = new Path2D(CAR_SVG_PATHS[key]);
        });
        
        // Ensure proper display style
        this.canvas.style.display = 'block';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';

        this.resize();
        // Use ResizeObserver for robust resizing
        this.observer = new ResizeObserver(() => this.resize());
        this.observer.observe(this.container);

        this.carPos = 0; // x position in meters
        this.lastTime = 0;
        
        this.roadY = 0; // calculated in draw
        
        this.startLoop();
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.container.getBoundingClientRect();
        
        // Set actual canvas size (accounting for DPI)
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        // Scale context to match DPI
        this.ctx.scale(dpr, dpr);
        
        // Store logical dimensions for drawing calculations
        this.width = rect.width;
        this.height = rect.height;
        
        this.roadY = this.height - 80;
    }

    startLoop() {
        const loop = (time) => {
            this.update(time);
            this.draw();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    update(time) {
        const dt = (time - this.lastTime) / 1000;
        this.lastTime = time;
        if (isNaN(dt) || dt > 0.1) return; // skip huge jumps

        const params = this.getParams();
        if (!params) return;

        // Determine current speed based on position
        // Zones:
        // 0 -> dReact: v0
        // dReact -> dReact + dBrake: Decelerate v0 -> vb
        // ... -> ... + L: Constant vb (on bump)
        // ... -> ... + dAcc: Accelerate vb -> v0
        // Total simulation loop distance
        
        const { v0, vb, dReact, dBrake, L, dAcc, Dtotal } = params;
        const totalSimDist = Dtotal + 20; // Add some buffer start/end
        
        let v = v0;
        let currentZone = 'react';
        
        // Relative positions
        const p1 = dReact;
        const p2 = p1 + dBrake;
        const p3 = p2 + L;
        const p4 = p3 + dAcc;

        if (this.carPos < p1) {
            v = v0;
            currentZone = 'react';
        } else if (this.carPos < p2) {
            // v^2 = v0^2 + 2*a*d
            // a = (vb^2 - v0^2) / (2*dBrake)
            // d = this.carPos - p1
            // v = sqrt(v0^2 + 2*a*d)
            if (dBrake > 0.01) {
                const distInZone = this.carPos - p1;
                const ratio = distInZone / dBrake;
                // Linear approx or physics exact? Let's use linear speed for visual smoothness or exact physics?
                // Exact: v = sqrt(v0^2 + (vb^2 - v0^2) * ratio)
                const vSq = v0*v0 + (vb*vb - v0*v0) * ratio;
                v = Math.sqrt(Math.max(0, vSq));
            } else {
                v = vb;
            }
            currentZone = 'brake';
        } else if (this.carPos < p3) {
            v = vb;
            currentZone = 'bump';
            currentZone = 'bump';
        } else if (this.carPos < p4) {
             if (dAcc > 0.01) {
                const distInZone = this.carPos - p2 - L;
                const ratio = distInZone / dAcc;
                const vSq = vb*vb + (v0*v0 - vb*vb) * ratio;
                v = Math.sqrt(Math.max(0, vSq));
             } else {
                v = v0;
             }
             currentZone = 'accel';
        } else {
            v = v0;
            currentZone = 'cruise';
        }

        // Move car
        // Visual speed scaling: Real 60km/h is too fast for screen.
        // Scale: 100 pixels = 1 meter? No, too big. 
        // L=2m. If L is 50px, 1m=25px.
        // Total dist ~ 100m maybe? 2500px. Fits in scrolling or scaled view.
        // Let's fit the whole sequence in width.
        
        const scale = (this.width - 100) / (Math.max(Dtotal, 20)); // Keep some minimum scale
        this.scale = scale;
        
        // Speed up simulation time? Real-time is boring (10s waiting).
        // Let's speed up x2 or x3.
        const timeScale = 2.0;
        
        this.carPos += v * dt * timeScale;
        
        if (this.carPos > totalSimDist) {
            this.carPos = 0;
        }
        
        this.currentV = v;
        this.currentZone = currentZone;
    }

    draw() {
        const ctx = this.ctx;
        // Use logical dimensions
        const w = this.width;
        const h = this.height;
        const params = this.getParams();
        if (!params) return;

        const { dReact, dBrake, L, dAcc, h: bumpH, w: bumpW, shape, Dtotal } = params;
        
        // Safety check for NaN values to prevent drawing errors
        if (isNaN(dReact) || isNaN(dBrake) || isNaN(L) || isNaN(dAcc)) return;

        // Clear
        ctx.fillStyle = '#F5F7FB';
        ctx.fillRect(0, 0, w, h);

        const groundY = this.roadY;
        
        // Calculate startX to center the road if it's smaller than the canvas width
        const scale = this.scale;
        const totalVisualWidth = (Dtotal + dReact + dBrake + L + dAcc) * scale; // Approx logical width? 
        // Actually Dtotal ALREADY includes dReact? 
        // Let's check calculations.js: "const distanceTraversed = dReact + dBrake + L + dAcc;" -> Yes.
        
        const visualContentWidth = Dtotal * scale;
        let startX = 50;
        
        // If the content is smaller than available width (minus padding), center it.
        if (visualContentWidth < w - 100) {
            startX = (w - visualContentWidth) / 2;
        }
        
        // --- Draw Road ---
        ctx.beginPath();
        ctx.strokeStyle = '#2D3748'; // Dark road
        ctx.lineWidth = 3;
        ctx.moveTo(0, groundY);
        
        // Draw bump profile
        const bumpStartX = startX + (dReact + dBrake) * scale;
        const bumpEndX = bumpStartX + L * scale;
        
        // Draw flat road before bump
        ctx.lineTo(bumpStartX, groundY);
        
        // Draw bump
        // We need to sample points or use bezier.
        const bumpVisualHeight = bumpH * scale * 5; // Exaggerate height for visibility? 
        // Real 10cm height vs 20m length is tiny.
        // Let's exaggerate height x5 or x10 relative to length scale, 
        // but physically the car moves along it?
        // Let's just draw it visually distinct.
        
        if (shape === 'flat') {
            ctx.lineTo(bumpEndX, groundY); // It's flat but maybe painted?
        } else {
             // Parabolic or circular
             // Simple quadratic curve for both visually
             const cpX = (bumpStartX + bumpEndX) / 2;
             const cpY = groundY - bumpVisualHeight * 2; // Control point higher for quadratic
             // Actually, to match height exactly with Quad curve:
             // Midpoint of quad curve is at t=0.5. y = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
             // At t=0.5: 0.25*0 + 0.5*P1 + 0.25*0 = 0.5*P1 (relative to baseline).
             // So P1 height needs to be 2 * peak_height.
             
             ctx.quadraticCurveTo(cpX, groundY - bumpVisualHeight * 2, bumpEndX, groundY);
        }
        
        // Draw road after bump
        ctx.lineTo(w, groundY);
        ctx.stroke();

        // --- Draw Zones (Debug/Info) ---
        // Markers for Brake Start, Bump Start, Accel Start
        const yText = groundY + 20;
        ctx.fillStyle = '#aaa';
        ctx.font = '10px Inter';
        ctx.fillText('React', startX, yText);
        ctx.fillText('Brake', startX + dReact * scale, yText);
        ctx.fillText('Bump', bumpStartX, yText);
        ctx.fillText('Accel', bumpEndX, yText);

        // --- Draw Car ---
        const carX = startX + this.carPos * scale;
        
        // Calculate Car Y (follow bump)
        let carY = groundY;
        let onBump = false;
        if (carX >= bumpStartX && carX <= bumpEndX) {
            onBump = true;
            const progress = (carX - bumpStartX) / (bumpEndX - bumpStartX); // 0 to 1
            // Normalized bump shape y(x) for x in 0..1
            // Parabola: y = 4h * x * (1-x)
            if (shape !== 'flat') {
                carY = groundY - (4 * bumpVisualHeight * progress * (1 - progress));
            }
        }

        // Suspension bounce
        // If on bump, and speed is high, chassis bounces.
        // Use time from loop for consistent animation
        let bounce = 0;
        if (onBump && shape !== 'flat') {
            const speedRatio = this.currentV / (params.vBumpMax || 10); // heuristic
            // Use this.lastTime (ms) for consistent phase
            bounce = Math.sin(this.lastTime / 50) * Math.min(5, speedRatio * 2);
        }

        // Car Body
        ctx.save();
        ctx.translate(carX, carY - bounce);
        
        // Rotate car to match slope
        if (onBump && shape !== 'flat') {
            // slope in pixels: dy/dx
            const progress = (carX - bumpStartX) / (bumpEndX - bumpStartX);
            const H = bumpVisualHeight;
            const W = bumpEndX - bumpStartX;
            
            let slope = 0;
            if (W > 1) {
                slope = (-4 * H * (1 - 2*progress)) / W;
            }
            const angle = Math.atan(slope);
            ctx.rotate(angle);
        }

        // SVG Car Drawing
        const carScale = 0.06; // SVG is ~1024px wide, we want ~60px
        
        // Center the car horizontally (SVG center X ~ 512) and vertically bottom (SVG wheels bottom ~ 786)
        ctx.scale(carScale, carScale);
        ctx.translate(-512, -786);

        const carColor = params.isSafe ? '#6C63FF' : '#EB5757';

        // Draw parts
        // 1. Detail (Blue/Grey)
        ctx.fillStyle = '#AEBCC3';
        ctx.fill(this.carPaths.detail1);
        
        // 2. Body (Adaptive)
        ctx.fillStyle = carColor;
        ctx.fill(this.carPaths.body);

        // 3. Tail Light (Yellow)
        ctx.fillStyle = '#F5BB1D';
        ctx.fill(this.carPaths.tailLight);

        // 4. Wheels (Dark Grey)
        ctx.fillStyle = '#455963';
        ctx.fill(this.carPaths.rearWheel);
        ctx.fill(this.carPaths.frontWheel);

        // 5. Rims (Light Blue/Grey)
        ctx.fillStyle = '#AEBCC3';
        ctx.fill(this.carPaths.rearRim);
        ctx.fill(this.carPaths.frontRim);

        // 6. Headlight (Yellow)
        ctx.fillStyle = '#F5BB1D';
        ctx.fill(this.carPaths.headLight);

        // 7. Windows (Dark Red/Purple from SVG, keeping it or maybe making it dark?)
        // Original was #631536. If body is red #EB5757, this is darker red.
        // If body is purple #6C63FF, dark red might clash but let's stick to SVG color or make it neutral.
        // Let's use a dark neutral for windows so it works with both body colors.
        ctx.fillStyle = '#2D3748'; // Dark grey/blue
        ctx.fill(this.carPaths.windows);

        ctx.restore();

        // Speed Text
        ctx.fillStyle = '#1C2340';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'center';
        // Adjust text position based on car height (approx 30px above ground)
        ctx.fillText(`${Math.round(this.currentV * 3.6)} km/h`, carX, carY - bounce - 35);

    }
}
