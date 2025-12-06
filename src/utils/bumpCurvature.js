// Radius calculation based on shape
export function calculateCurvatureRadius(shape, h, w) {
    if (shape === "flat") {
        return Infinity;
    } else if (shape === "circular") {
        // Radius of circular arc given height h and half-width w
        // R^2 = (R-h)^2 + w^2 => R^2 = R^2 - 2Rh + h^2 + w^2 => 2Rh = h^2 + w^2 => R = (h^2 + w^2) / (2h)
        return (w * w + h * h) / (2 * h);
    } else if (shape === "parabolic") {
        // Parabolic bump y = -a x^2 + h (vertex at 0,h). 
        // Or standard form y = a x^2. 
        // curvature k = |y''| / (1 + y'^2)^(3/2). At peak (x=0), y'=0, so k = |y''|.
        // y = h - (h/w^2)x^2. y'' = -2h/w^2. 
        // R = 1/|y''| = w^2 / (2h).
        const a = h / (w * w);
        return 1 / (2 * a);
    }
    return Infinity;
}

export function calculateMaxSafeSpeed(R, aMax) {
    if (R === Infinity) return Infinity;
    // Centripetal acceleration a = v^2 / R => v = sqrt(a * R)
    return Math.sqrt(aMax * R);
}

