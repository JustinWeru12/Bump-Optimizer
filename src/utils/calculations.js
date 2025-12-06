import { calculateCurvatureRadius, calculateMaxSafeSpeed } from './bumpCurvature.js';

export function calculateBumpEfficiency(inputs) {
    const {
        v0_kmh,
        vb_kmh,
        ab,
        aa,
        tReact,
        L,
        shape,
        h,
        w,
        aMax
    } = inputs;

    // Conversions
    const v0 = v0_kmh / 3.6;
    const vb = vb_kmh / 3.6;

    // Curvature & Safe Speed
    const R = calculateCurvatureRadius(shape, h, w);
    const vBumpMax = calculateMaxSafeSpeed(R, aMax);
    const vBumpMax_kmh = vBumpMax === Infinity ? Infinity : vBumpMax * 3.6;

    // Safety check
    const isSafe = vb <= vBumpMax;

    // Distances
    const dReact = v0 * tReact;
    // braking from v0 to vb
    // v^2 = u^2 + 2as => vb^2 = v0^2 - 2*ab*d => d = (v0^2 - vb^2) / (2*ab)
    // Note: If vb > v0 (accelerating to bump? unlikely but possible), this formula gives negative distance. 
    // We assume v0 >= vb.
    const dBrake = Math.max(0, (v0 * v0 - vb * vb) / (2 * ab));
    
    // Accelerating from vb to v0
    const dAcc = Math.max(0, (v0 * v0 - vb * vb) / (2 * aa));
    
    // Total section distance involved in the slowing maneuver + bump
    const Dtotal = dBrake + L + dAcc;

    // Times
    // t = (v0 - vb) / ab
    const tBrake = Math.max(0, (v0 - vb) / ab) + tReact;
    const tBump = L / vb; // Constant speed over bump? Simplified model usually assumes so.
    const tAcc = Math.max(0, (v0 - vb) / aa);

    const Tactual = tBrake + tBump + tAcc;

    // Ideal time (if maintaining v0)
    // Note: The "total distance" includes the reaction distance which is traversed at v0 in both cases?
    // In the original calc: Tideal = Dtotal / v0. 
    // But Dtotal included dBrake + L + dAcc. It did NOT include dReact in Dtotal in original code?
    // Let's check original: "const Dtotal = dBrake + L + dAcc;" -> Yes, dReact excluded from Dtotal comparison.
    // However, tBrake included tReact. 
    // "const tBrake = tReact + (v0 - vb)/ab;"
    // So Tactual includes tReact.
    // If we compare "time to cross the zone", the zone length should probably be comparable.
    // If Tactual includes reaction time, then the distance covered during reaction (dReact) should be part of the comparison?
    // Original code:
    // Tactual = (v0 - vb)/ab + tBump + tAcc + tReact
    // Tideal = (dBrake + L + dAcc) / v0
    // This seems to mismatch distance bases. 
    // Tactual covers distance: dReact + dBrake + L + dAcc
    // Tideal covers distance: dBrake + L + dAcc
    // So Tactual is "time for (Dtotal + dReact)".
    // Tideal is "time for Dtotal".
    // This calculates "Penalty" as Tactual - Tideal. 
    // Usually "Penalty" is time lost compared to maintaining speed.
    // Time lost = (Time taken to cover Distance X) - (Time taken to cover Distance X at v0).
    // Distance X = dReact + dBrake + L + dAcc.
    // Tactual = tReact + tBrake_only + tBump + tAcc.
    // Tideal_for_X = (dReact + dBrake + L + dAcc) / v0.
    // But dReact/v0 = tReact. So the tReact term cancels out if we include it in both.
    // So the original code comparing (Tactual_with_tReact) - (Tideal_without_dReact) is...
    // Tactual = tReact + ...
    // Tideal = ...
    // Penalty = tReact + ... - ...
    // effectively adding tReact to the penalty?
    // If I react, I am still moving at v0. So I lose no time *during* reaction relative to ideal.
    // So the penalty should NOT include tReact.
    // I will stick to the physics: Time Lost = T_actual_traverse - T_ideal_traverse.
    
    const distanceTraversed = dReact + dBrake + L + dAcc;
    const timeToTraverseActual = tReact + (v0 - vb) / ab + L / vb + (v0 - vb) / aa;
    const timeToTraverseIdeal = distanceTraversed / v0;
    const timePenalty = timeToTraverseActual - timeToTraverseIdeal;

    return {
        v0, vb, R, vBumpMax, vBumpMax_kmh, isSafe,
        dReact, dBrake, dAcc, L,
        shape, h, w,
        Dtotal: distanceTraversed,
        tBrake: (v0 - vb) / ab, // purely braking time
        tReact,
        tBump,
        tAcc,
        Tactual: timeToTraverseActual,
        Tideal: timeToTraverseIdeal,
        timePenalty
    };
}

