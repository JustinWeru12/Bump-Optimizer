import Chart from 'chart.js/auto';

export function createSpeedGraph(ctx) {
    return new Chart(ctx, {
        type: 'line',
        data: {
            datasets: [{
                label: 'Speed (km/h)',
                borderColor: '#6C63FF',
                backgroundColor: 'rgba(108, 99, 255, 0.1)',
                borderWidth: 2,
                pointRadius: 0,
                fill: true,
                tension: 0.4,
                data: []
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    type: 'linear',
                    title: { display: true, text: 'Distance (m)' },
                    grid: { color: '#ECEFF6' }
                },
                y: {
                    title: { display: true, text: 'Speed (km/h)' },
                    grid: { color: '#ECEFF6' },
                    beginAtZero: true
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

export function updateSpeedGraph(chart, params) {
    const { v0, vb, dReact, dBrake, L, dAcc } = params;
    // Generate points
    // 0 -> dReact: v0
    // dReact -> +dBrake: v0 -> vb
    // +L: vb
    // +dAcc: vb -> v0
    
    const d1 = dReact;
    const d2 = d1 + dBrake;
    const d3 = d2 + L;
    const d4 = d3 + dAcc;
    
    const v0k = v0 * 3.6;
    const vbk = vb * 3.6;
    
    const points = [
        { x: 0, y: v0k },
        { x: d1, y: v0k },
        { x: d2, y: vbk },
        { x: d3, y: vbk },
        { x: d4, y: v0k }
    ];
    
    chart.data.datasets[0].data = points;
    chart.update();
}

export function createAccelGraph(ctx) {
    return new Chart(ctx, {
        type: 'line',
        data: {
            datasets: [{
                label: 'Vertical Accel (g)',
                borderColor: '#EB5757',
                backgroundColor: 'rgba(235, 87, 87, 0.1)',
                borderWidth: 2,
                pointRadius: 0,
                fill: true,
                tension: 0.1,
                data: []
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    type: 'linear',
                    title: { display: true, text: 'Distance (m)' }, // Use distance for consistency with other graph
                    grid: { color: '#ECEFF6' }
                },
                y: {
                    title: { display: true, text: 'Vertical Accel (g)' },
                    grid: { color: '#ECEFF6' }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

export function updateAccelGraph(chart, params) {
    const { dReact, dBrake, L, dAcc, R, vb } = params;
    // Vertical accel only on bump
    // a = v^2 / R
    // On flat part a = 0.
    
    const d1 = dReact;
    const d2 = d1 + dBrake;
    const d3 = d2 + L;
    const d4 = d3 + dAcc;

    let aVert = 0;
    if (R !== Infinity && R > 0) {
        aVert = (vb * vb) / R; 
    }
    const aVertG = aVert / 9.81;

    const points = [
        { x: 0, y: 0 },
        { x: d2, y: 0 },
        { x: d2 + 0.01, y: aVertG },
        { x: d3 - 0.01, y: aVertG },
        { x: d3, y: 0 },
        { x: d4, y: 0 }
    ];
    
    chart.data.datasets[0].data = points;
    chart.update();
}

