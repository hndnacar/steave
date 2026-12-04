/**
 * SEAT EVO PRO — Procedural Web Audio Synthesizer
 * Generates realistic engine hum, stage-dependent road rumble, rain ambience,
 * laser scan sweeps, impact thuds, and sci-fi UI chimes with zero external audio assets.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.AudioEngine = (function () {
    let ctx = null;
    let masterGain = null;
    let engineOsc = null;
    let engineOsc2 = null;
    let engineGain = null;
    let rumbleGain = null;
    let rumbleFilter = null;
    let rainGain = null;
    let initialized = false;
    let muted = false;

    function init() {
        if (initialized) {
            if (ctx && ctx.state === 'suspended') ctx.resume();
            return;
        }
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            ctx = new AudioCtx();

            masterGain = ctx.createGain();
            masterGain.gain.value = muted ? 0 : 0.42;
            masterGain.connect(ctx.destination);

            // 1. Dual-oscillator subtle engine hum
            engineOsc = ctx.createOscillator();
            engineOsc2 = ctx.createOscillator();
            engineOsc.type = 'sawtooth';
            engineOsc2.type = 'triangle';
            engineOsc.frequency.value = 52;
            engineOsc2.frequency.value = 104;

            const engineFilter = ctx.createBiquadFilter();
            engineFilter.type = 'lowpass';
            engineFilter.frequency.value = 180;

            engineGain = ctx.createGain();
            engineGain.gain.value = 0.0;

            engineOsc.connect(engineFilter);
            engineOsc2.connect(engineFilter);
            engineFilter.connect(engineGain);
            engineGain.connect(masterGain);

            engineOsc.start();
            engineOsc2.start();

            // 2. White noise buffer for road vibration rumble & rain
            const bufferSize = ctx.sampleRate * 2;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            // Road rumble channel (lowpass noise scaled by seat vibration RMS)
            const rumbleSrc = ctx.createBufferSource();
            rumbleSrc.buffer = noiseBuffer;
            rumbleSrc.loop = true;

            rumbleFilter = ctx.createBiquadFilter();
            rumbleFilter.type = 'lowpass';
            rumbleFilter.frequency.value = 120;

            rumbleGain = ctx.createGain();
            rumbleGain.gain.value = 0.0;

            rumbleSrc.connect(rumbleFilter);
            rumbleFilter.connect(rumbleGain);
            rumbleGain.connect(masterGain);
            rumbleSrc.start();

            // Rain ambience channel (bandpass noise for Stage 4 storm)
            const rainSrc = ctx.createBufferSource();
            rainSrc.buffer = noiseBuffer;
            rainSrc.loop = true;

            const rainFilter = ctx.createBiquadFilter();
            rainFilter.type = 'bandpass';
            rainFilter.frequency.value = 1400;
            rainFilter.Q.value = 0.7;

            rainGain = ctx.createGain();
            rainGain.gain.value = 0.0;

            rainSrc.connect(rainFilter);
            rainFilter.connect(rainGain);
            rainGain.connect(masterGain);
            rainSrc.start();

            initialized = true;
        } catch (err) {
            console.warn("Web Audio initialization skipped:", err);
        }
    }

    function updateContinuous(speedRatio, rmsNormalized, rainIntensity) {
        if (!initialized || !ctx || ctx.state !== 'running') return;
        const now = ctx.currentTime;

        // Engine pitch & volume smoothly follow speed
        const baseFreq = 46 + speedRatio * 95;
        engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
        engineOsc2.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.08);
        engineGain.gain.setTargetAtTime(0.035 + speedRatio * 0.09, now, 0.1);

        // Road & seat shake rumble
        const rumbleVol = Math.min(0.24, rmsNormalized * 0.22 * (0.15 + speedRatio * 0.85));
        rumbleGain.gain.setTargetAtTime(rumbleVol, now, 0.08);
        rumbleFilter.frequency.setTargetAtTime(90 + rmsNormalized * 160, now, 0.1);

        // Dynamic rain storm sound
        rainGain.gain.setTargetAtTime(Math.max(0, Math.min(0.16, rainIntensity * 0.14)), now, 0.2);
    }

    function playTone(freqStart, freqEnd, duration, type = 'sine', volume = 0.18) {
        if (!initialized || muted || !ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    function playImpact() {
        playTone(130, 32, 0.24, 'triangle', 0.36);
        playTone(85, 25, 0.3, 'sawtooth', 0.16);
    }

    function playStageUpgrade() {
        if (!initialized || muted) return;
        playTone(330, 440, 0.14, 'sine', 0.14);
        setTimeout(() => playTone(440, 660, 0.18, 'sine', 0.15), 110);
        setTimeout(() => playTone(660, 880, 0.25, 'triangle', 0.15), 230);
    }

    function playAiAlert() {
        if (!initialized || muted) return;
        playTone(587, 880, 0.12, 'sine', 0.14);
        setTimeout(() => playTone(880, 1174, 0.2, 'sine', 0.14), 120);
    }

    function playCalibration() {
        playTone(280, 920, 0.28, 'sine', 0.14);
    }

    function playUiClick() {
        playTone(620, 480, 0.06, 'sine', 0.08);
    }

    function playError() {
        playTone(220, 140, 0.22, 'sawtooth', 0.14);
    }

    function playPickup(isRepair = false) {
        if (!initialized || muted) return;
        if (isRepair) {
            playTone(440, 660, 0.12, 'sine', 0.16);
            setTimeout(() => playTone(660, 880, 0.18, 'triangle', 0.16), 95);
        } else {
            playTone(580, 980, 0.14, 'sine', 0.15);
            setTimeout(() => playTone(980, 1320, 0.16, 'sine', 0.13), 80);
        }
    }

    function playGameOver() {
        if (!initialized || muted) return;
        playTone(320, 220, 0.22, 'sawtooth', 0.18);
        setTimeout(() => playTone(220, 150, 0.25, 'sawtooth', 0.18), 180);
        setTimeout(() => playTone(150, 75, 0.45, 'triangle', 0.22), 380);
    }

    function toggleMute() {
        muted = !muted;
        if (masterGain && ctx) {
            masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, ctx.currentTime, 0.05);
        }
        return muted;
    }

    function isMuted() {
        return muted;
    }

    return {
        init,
        updateContinuous,
        playImpact,
        playStageUpgrade,
        playAiAlert,
        playCalibration,
        playUiClick,
        playError,
        playPickup,
        playGameOver,
        toggleMute,
        isMuted
    };
})();
