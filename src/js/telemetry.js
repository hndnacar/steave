/**
 * SEAT EVO PRO — Real-Time Engineering Telemetry Visualizations
 * Renders live Canvas 2D Oscilloscope (Road vs Seat ISO 2631 Vibration),
 * 2D Ergonomic Seat Pressure Heatmap (kPa), and Motorsport G-Force Circle.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.TelemetryUI = (function () {
    const HISTORY_LEN = 90;
    const roadWave = new Array(HISTORY_LEN).fill(0);
    const seatWave = new Array(HISTORY_LEN).fill(0);

    let oscCanvas, oscCtx;
    let heatCanvas, heatCtx;
    let gCanvas, gCtx;
    let initialized = false;

    function init() {
        oscCanvas = document.getElementById('canvas-oscilloscope');
        heatCanvas = document.getElementById('canvas-heatmap');
        gCanvas = document.getElementById('canvas-gmeter');
        if (!oscCanvas || !heatCanvas || !gCanvas) return;

        oscCtx = oscCanvas.getContext('2d');
        heatCtx = heatCanvas.getContext('2d');
        gCtx = gCanvas.getContext('2d');
        initialized = true;
    }

    function pushSample(roadVal, seatVal) {
        roadWave.shift();
        roadWave.push(roadVal);
        seatWave.shift();
        seatWave.push(seatVal);
    }

    function drawOscilloscope(dampingPct, rmsValue) {
        const w = oscCanvas.width;
        const h = oscCanvas.height;
        const mid = h / 2;

        oscCtx.fillStyle = '#040914';
        oscCtx.fillRect(0, 0, w, h);

        // Subtle engineering grid
        oscCtx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
        oscCtx.lineWidth = 1;
        for (let x = 0; x < w; x += 24) {
            oscCtx.beginPath();
            oscCtx.moveTo(x, 0);
            oscCtx.lineTo(x, h);
            oscCtx.stroke();
        }
        oscCtx.beginPath();
        oscCtx.moveTo(0, mid);
        oscCtx.lineTo(w, mid);
        oscCtx.stroke();

        const stepX = w / (HISTORY_LEN - 1);

        // Channel 1: Raw Road Vibration (Rose)
        oscCtx.strokeStyle = 'rgba(244, 63, 94, 0.62)';
        oscCtx.lineWidth = 1.4;
        oscCtx.beginPath();
        for (let i = 0; i < HISTORY_LEN; i++) {
            const y = mid - Math.max(-mid + 4, Math.min(mid - 4, roadWave[i] * (mid * 0.85)));
            if (i === 0) oscCtx.moveTo(0, y);
            else oscCtx.lineTo(i * stepX, y);
        }
        oscCtx.stroke();

        // Channel 2: Filtered Seat Surface Vibration (Cyan)
        oscCtx.strokeStyle = '#22d3ee';
        oscCtx.lineWidth = 2;
        oscCtx.beginPath();
        for (let i = 0; i < HISTORY_LEN; i++) {
            const y = mid - Math.max(-mid + 4, Math.min(mid - 4, seatWave[i] * (mid * 0.85)));
            if (i === 0) oscCtx.moveTo(0, y);
            else oscCtx.lineTo(i * stepX, y);
        }
        oscCtx.stroke();

        // Inline telemetry text
        oscCtx.fillStyle = '#94a3b8';
        oscCtx.font = 'bold 9px monospace';
        oscCtx.fillText(`İZOLASYON: %${dampingPct}`, 6, 12);
        oscCtx.fillStyle = rmsValue > 4 ? '#fb7185' : rmsValue > 2 ? '#fbbf24' : '#34d399';
        oscCtx.fillText(`RMS: ${rmsValue.toFixed(2)} m/s²`, w - 88, 12);
    }

    function drawPressureHeatmap(latG, impactLevel, stageNum, vipActive) {
        const w = heatCanvas.width;
        const h = heatCanvas.height;

        heatCtx.fillStyle = '#040914';
        heatCtx.fillRect(0, 0, w, h);

        // Seat ergonomic contour outline
        heatCtx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        heatCtx.lineWidth = 1.5;

        if (stageNum === 1) {
            // Round wooden stool silhouette
            heatCtx.beginPath();
            heatCtx.arc(w / 2, h / 2, 34, 0, Math.PI * 2);
            heatCtx.stroke();
        } else {
            // Automotive seat backrest + cushion silhouette
            heatCtx.beginPath();
            heatCtx.roundRect(w / 2 - 36, 10, 72, 46, 12); // Backrest
            heatCtx.roundRect(w / 2 - 38, 60, 76, 36, 10); // Cushion
            heatCtx.stroke();
        }

        // Compute left/right bolster pressure shift from lateral G
        const shiftX = Math.max(-24, Math.min(24, latG * 26));
        const baseIntensity = stageNum === 1 ? 0.92 : stageNum === 2 ? 0.78 : stageNum === 3 ? 0.56 : 0.42;
        const peakIntensity = Math.min(1, baseIntensity + Math.abs(latG) * 0.45 + impactLevel * 2.2);

        function drawBlob(cx, cy, radius, intensity, isThermal) {
            const grad = heatCtx.createRadialGradient(cx, cy, 2, cx, cy, radius);
            if (isThermal) {
                grad.addColorStop(0, `rgba(255, 68, 0, ${0.75 * intensity})`);
                grad.addColorStop(0.5, `rgba(251, 146, 60, ${0.42 * intensity})`);
                grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
            } else {
                const r = Math.round(60 + intensity * 195);
                const g = Math.round(220 - intensity * 150);
                const b = Math.round(255 - intensity * 210);
                grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.9)`);
                grad.addColorStop(0.55, `rgba(${r}, ${Math.min(255, g + 40)}, ${b}, 0.42)`);
                grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
            }
            heatCtx.fillStyle = grad;
            heatCtx.beginPath();
            heatCtx.arc(cx, cy, radius, 0, Math.PI * 2);
            heatCtx.fill();
        }

        if (stageNum === 1) {
            // Concentrated harsh pressure point on stool center
            drawBlob(w / 2 + shiftX * 0.6, h / 2, 28, peakIntensity, false);
        } else {
            // Distributed lumbar & cushion pressure
            drawBlob(w / 2 + shiftX, 34, 24, peakIntensity * 0.85, vipActive);
            drawBlob(w / 2 + shiftX * 0.7, 77, 26, peakIntensity * 0.9, vipActive);

            // Side bolster flare during cornering
            if (latG > 0.14) {
                drawBlob(w / 2 + 27, 34, 18, Math.min(1, latG * 1.15), false);
            } else if (latG < -0.14) {
                drawBlob(w / 2 - 27, 34, 18, Math.min(1, -latG * 1.15), false);
            }
        }

        const peakKpa = Math.round(28 + peakIntensity * 68);
        heatCtx.fillStyle = '#cbd5e1';
        heatCtx.font = 'bold 9px monospace';
        heatCtx.fillText(`${peakKpa} kPa`, 6, h - 6);
        if (vipActive) {
            heatCtx.fillStyle = '#fb923c';
            heatCtx.fillText('37°C', w - 28, h - 6);
        }
    }

    function drawGMeter(latG, longG) {
        const w = gCanvas.width;
        const h = gCanvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const rMax = Math.min(w, h) / 2 - 8;

        gCtx.fillStyle = '#040914';
        gCtx.fillRect(0, 0, w, h);

        // Concentric G rings
        gCtx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        gCtx.lineWidth = 1;
        [0.5, 1.0].forEach(frac => {
            gCtx.beginPath();
            gCtx.arc(cx, cy, rMax * frac, 0, Math.PI * 2);
            gCtx.stroke();
        });

        // Crosshair
        gCtx.beginPath();
        gCtx.moveTo(cx - rMax, cy);
        gCtx.lineTo(cx + rMax, cy);
        gCtx.moveTo(cx, cy - rMax);
        gCtx.lineTo(cx, cy + rMax);
        gCtx.stroke();

        // Clamp vector to circle
        const gx = Math.max(-1, Math.min(1, latG));
        const gy = Math.max(-1, Math.min(1, longG));
        const px = cx + gx * rMax * 0.9;
        const py = cy + gy * rMax * 0.9;

        // Vector trail line
        gCtx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
        gCtx.lineWidth = 1.5;
        gCtx.beginPath();
        gCtx.moveTo(cx, cy);
        gCtx.lineTo(px, py);
        gCtx.stroke();

        // Glowing G dot
        const totalG = Math.hypot(latG, longG);
        gCtx.fillStyle = totalG > 0.65 ? '#f43f5e' : totalG > 0.35 ? '#fbbf24' : '#22d3ee';
        gCtx.beginPath();
        gCtx.arc(px, py, 4.5, 0, Math.PI * 2);
        gCtx.fill();

        gCtx.fillStyle = '#94a3b8';
        gCtx.font = 'bold 9px monospace';
        gCtx.fillText(`${totalG.toFixed(2)}G`, 4, h - 4);
    }

    function update(state) {
        if (!initialized) return;
        pushSample(state.rawRoadShake, state.filteredSeatShake);
        drawOscilloscope(Math.round(state.dampingRatio * 100), state.currentRms);
        drawPressureHeatmap(state.latG, state.impactShake, state.currentStage, state.vipActive);
        drawGMeter(state.latG, state.longG);
    }

    return { init, update };
})();
