/**
 * SEAT EVO PRO — Arcade Racing Web Audio Engine & Procedural Synthwave Beat
 * Synthesizes 6-gear RPM engine note, subtle synthwave racing groove,
 * nitro jet boost, near-miss whoosh, countdown tones, shield block, and victory fanfare.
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

    // Subtle procedural synthwave bass beat timer
    let beatTimer = null;
    let beatStep = 0;
    let racingIntensity = 0;
    const bassNotes = [55, 55, 65.4, 55, 73.4, 73.4, 65.4, 49]; // A1-C2-D2-G1 driving synth groove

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

            // 1. Multi-gear racing engine oscillators
            engineOsc = ctx.createOscillator();
            engineOsc2 = ctx.createOscillator();
            engineOsc.type = 'sawtooth';
            engineOsc2.type = 'triangle';
            engineOsc.frequency.value = 58;
            engineOsc2.frequency.value = 116;

            const engineFilter = ctx.createBiquadFilter();
            engineFilter.type = 'lowpass';
            engineFilter.frequency.value = 260;

            engineGain = ctx.createGain();
            engineGain.gain.value = 0.0;

            engineOsc.connect(engineFilter);
            engineOsc2.connect(engineFilter);
            engineFilter.connect(engineGain);
            engineGain.connect(masterGain);

            engineOsc.start();
            engineOsc2.start();

            // 2. Noise buffer for road rumble & rain
            const bufferSize = ctx.sampleRate * 2;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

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

            const rainSrc = ctx.createBufferSource();
            rainSrc.buffer = noiseBuffer;
            rainSrc.loop = true;

            const rainFilter = ctx.createBiquadFilter();
            rainFilter.type = 'bandpass';
            rainFilter.frequency.value = 1450;
            rainFilter.Q.value = 0.7;

            rainGain = ctx.createGain();
            rainGain.gain.value = 0.0;

            rainSrc.connect(rainFilter);
            rainFilter.connect(rainGain);
            rainGain.connect(masterGain);
            rainSrc.start();

            // 3. Subtle procedural driving synthwave pulse (plays smoothly when car is moving!)
            beatTimer = setInterval(() => {
                if (!ctx || ctx.state !== 'running' || muted || racingIntensity < 0.15) return;
                const now = ctx.currentTime;
                const note = bassNotes[beatStep % bassNotes.length];
                beatStep++;

                const osc = ctx.createOscillator();
                const flt = ctx.createBiquadFilter();
                const g = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(note, now);
                flt.type = 'lowpass';
                flt.frequency.setValueAtTime(220 + racingIntensity * 320, now);
                flt.frequency.exponentialRampToValueAtTime(110, now + 0.16);

                const vol = 0.045 * Math.min(1, racingIntensity);
                g.gain.setValueAtTime(vol, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

                osc.connect(flt);
                flt.connect(g);
                g.connect(masterGain);
                osc.start(now);
                osc.stop(now + 0.19);
            }, 220);

            initialized = true;
        } catch (err) {
            console.warn('Web Audio skipped:', err);
        }
    }

    function updateContinuous(speedRatio, rmsNormalized, rainIntensity, rpmNormalized = 0.3, turboActive = false) {
        if (!initialized || !ctx || ctx.state !== 'running') return;
        const now = ctx.currentTime;
        racingIntensity = turboActive ? 1.0 : speedRatio;

        // Realistic RPM-linked engine pitch (drops smoothly on gear shifts!)
        const rpmFreq = 52 + rpmNormalized * 115 + (turboActive ? 35 : 0);
        engineOsc.frequency.setTargetAtTime(rpmFreq, now, 0.05);
        engineOsc2.frequency.setTargetAtTime(rpmFreq * 1.5, now, 0.05);
        engineGain.gain.setTargetAtTime(0.032 + speedRatio * 0.075 + (turboActive ? 0.03 : 0), now, 0.08);

        const rumbleVol = Math.min(0.22, rmsNormalized * 0.2 * (0.12 + speedRatio * 0.88));
        rumbleGain.gain.setTargetAtTime(rumbleVol, now, 0.08);
        rumbleFilter.frequency.setTargetAtTime(90 + rmsNormalized * 165, now, 0.1);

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

    function playCountdown(isGo = false) {
        if (isGo) {
            playTone(587, 880, 0.28, 'triangle', 0.24);
            setTimeout(() => playTone(880, 1175, 0.34, 'sine', 0.22), 70);
        } else {
            playTone(440, 440, 0.16, 'triangle', 0.18);
        }
    }

    function playNearMiss() {
        playTone(680, 260, 0.19, 'sine', 0.16);
        setTimeout(() => playTone(920, 1280, 0.14, 'triangle', 0.12), 50);
    }

    function playBoostPad() {
        playTone(220, 960, 0.32, 'sawtooth', 0.14);
        playTone(440, 1320, 0.35, 'sine', 0.15);
    }

    function playShieldBlock() {
        playTone(880, 320, 0.26, 'sine', 0.22);
        playTone(520, 1040, 0.2, 'triangle', 0.16);
    }

    function playImpact() {
        playTone(135, 30, 0.26, 'triangle', 0.38);
        playTone(88, 24, 0.32, 'sawtooth', 0.18);
    }

    function playStageUpgrade() {
        if (!initialized || muted) return;
        playTone(330, 440, 0.14, 'sine', 0.14);
        setTimeout(() => playTone(440, 660, 0.18, 'sine', 0.15), 110);
        setTimeout(() => playTone(660, 880, 0.25, 'triangle', 0.15), 230);
    }

    function playVictory() {
        if (!initialized || muted) return;
        [523, 659, 784, 1046].forEach((f, idx) => {
            setTimeout(() => playTone(f, f * 1.02, 0.24, 'triangle', 0.18), idx * 110);
        });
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

    function playPickup(type = 'star') {
        if (!initialized || muted) return;
        if (type === 'repair') {
            playTone(440, 660, 0.12, 'sine', 0.16);
            setTimeout(() => playTone(660, 880, 0.18, 'triangle', 0.16), 95);
        } else if (type === 'shield') {
            playTone(392, 784, 0.22, 'sine', 0.18);
            setTimeout(() => playTone(784, 1174, 0.22, 'triangle', 0.16), 100);
        } else {
            playTone(620, 1040, 0.13, 'sine', 0.15);
            setTimeout(() => playTone(1040, 1420, 0.15, 'triangle', 0.13), 75);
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
        playCountdown,
        playNearMiss,
        playBoostPad,
        playShieldBlock,
        playImpact,
        playStageUpgrade,
        playVictory,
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
