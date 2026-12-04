/**
 * SEAT EVO PRO — Core Simulation Engine, Certification Stakes & Showroom Integration
 * Features:
 * - Real Structural Integrity (100% -> 0%) & Driver Spine Fatigue (0% -> 100%) failure physics
 * - Clean Dodge Streak rewards (+25 pts) & Impact Penalties (-40 pts + 3D sparks + damage visuals)
 * - 3D Seat Configurator & B2B Quote Studio live integration
 * - DeltaTime physics, 360° Orbit Lab, X-Ray mode, Dynamic Night Weather & Final OEM Certificate
 */
(function () {
    const CONFIG = window.SeatEvo.CONFIG;
    const STAGES = window.SeatEvo.STAGES;
    const DRIVE_MODES = window.SeatEvo.DRIVE_MODES;

    // =========================================================================
    // 1. SIMULATION STATE
    // =========================================================================
    const state = {
        started: false,
        freeDriveMode: false,
        showroomMode: false,
        currentStage: 1,
        score: 0,
        distanceDriven: 0,
        totalDistance: 0,
        crashCount: 0,
        cleanStreak: 0,
        bestStreak: 0,
        quizOpen: false,
        failedOpen: false,
        vipActive: false,
        vipAutoTriggered: false,
        visionEnabled: true,
        xrayEnabled: false,
        telemetryOpen: true,
        weldNokState: false,
        driveMode: 'comfort',
        cameraMode: 'cockpit',

        // Real Certification Stakes!
        integrity: 100,   // 100% -> 0% (0% = Seat Structural Failure!)
        fatigue: 0,       // 0% -> 100% (100% = Driver ISO 2631 Fatigue Failure!)

        // Custom-configured add-ons active during test drive
        customAddons: {
            thermal: true,
            bolster: true,
            shm: true,
            massage: false,
            airbag: false
        },

        // Physics & live telemetry
        carSpeed: 0,
        kmh: 0,
        carSteerX: 0,
        curvePhase: 0,
        latG: 0,
        longG: 0,
        prevSpeed: 0,
        impactShake: 0,
        rawRoadShake: 0,
        filteredSeatShake: 0,
        currentRms: 0,
        dampingRatio: 0.08,
        outsideTemp: 22,
        seatTemp: 22,
        rainIntensity: 0,
        scanSweepTimer: 0,
        fps: 60,

        stageStats: {
            1: { maxRms: 0, crashes: 0, completed: false },
            2: { maxRms: 0, crashes: 0, completed: false },
            3: { maxRms: 0, crashes: 0, completed: false },
            4: { maxRms: 0, crashes: 0, completed: false }
        }
    };

    const keys = { up: false, down: false, left: false, right: false };

    const orbit = {
        dragging: false,
        lastX: 0,
        lastY: 0,
        yaw: 0.58,
        pitch: 0.32,
        radius: 2.2
    };

    // Pre-allocated scratch vectors
    const targetSeatScale = new THREE.Vector3(0.88, 0.88, 0.88);
    const cvTempVec = new THREE.Vector3();
    const camTargetPos = new THREE.Vector3();
    const camLookTarget = new THREE.Vector3();
    const colorYellowFoam = new THREE.Color(0xfacc15);
    const colorHotBolster = new THREE.Color(0xf97316);
    const colorColdHeat = new THREE.Color(0x3b1212);
    const colorWarmHeat = new THREE.Color(0xff3300);

    // =========================================================================
    // 2. INITIALIZE 3D SCENE, SEATS, TELEMETRY & CONFIGURATOR
    // =========================================================================
    const container = document.getElementById('canvas-container');
    const scn = window.SeatEvo.SceneManager.init(container);
    const seatSystem = window.SeatEvo.SeatFactory.createSeatSystem();

    const leftStages = {};
    const rightStages = {};
    [1, 2, 3, 4].forEach(s => {
        leftStages[s] = seatSystem.buildSeatForStage(s, true);
        rightStages[s] = seatSystem.buildSeatForStage(s, false);
        leftStages[s].visible = (s === 1);
        rightStages[s].visible = (s === 1);
        scn.leftSeatAnchor.add(leftStages[s]);
        scn.rightSeatAnchor.add(rightStages[s]);
    });

    window.SeatEvo.TelemetryUI.init();

    // =========================================================================
    // 3. FLOATING SCORE / EVENT TOAST & INTEGRITY / FATIGUE GAUGES
    // =========================================================================
    function showFloatingToast(text, type = 'good') {
        const el = document.getElementById('event-toast');
        if (!el) return;
        el.innerText = text;
        el.className = `show-toast ${type === 'bad' ? 'toast-bad' : type === 'warn' ? 'toast-warn' : 'toast-good'}`;
        clearTimeout(el._t);
        el._t = setTimeout(() => {
            el.classList.remove('show-toast');
        }, 1600);
    }

    function updateVitalGaugesUI() {
        const intVal = Math.max(0, Math.round(state.integrity));
        const fatVal = Math.min(100, Math.round(state.fatigue));

        const intText = document.getElementById('vital-integrity-text');
        const intBar = document.getElementById('vital-integrity-bar');
        const fatText = document.getElementById('vital-fatigue-text');
        const fatBar = document.getElementById('vital-fatigue-bar');
        const streakBadge = document.getElementById('hud-streak');

        if (intText) {
            intText.innerText = `${intVal}%`;
            intText.className = `text-[10px] font-tech font-bold ${
                intVal > 60 ? 'text-emerald-400' : intVal > 30 ? 'text-amber-400' : 'text-rose-400 animate-pulse'
            }`;
        }
        if (intBar) {
            intBar.style.width = `${intVal}%`;
            intBar.className = `h-full transition-all duration-150 ${
                intVal > 60
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                    : intVal > 30
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                    : 'bg-gradient-to-r from-rose-600 to-red-400'
            }`;
        }

        if (fatText) {
            fatText.innerText = `${fatVal}%`;
            fatText.className = `text-[10px] font-tech font-bold ${
                fatVal < 45 ? 'text-sky-400' : fatVal < 75 ? 'text-amber-400' : 'text-rose-400 animate-pulse'
            }`;
        }
        if (fatBar) {
            fatBar.style.width = `${fatVal}%`;
            fatBar.className = `h-full transition-all duration-150 ${
                fatVal < 45
                    ? 'bg-gradient-to-r from-sky-500 to-cyan-400'
                    : fatVal < 75
                    ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                    : 'bg-gradient-to-r from-rose-600 to-pink-500'
            }`;
        }

        if (streakBadge) {
            streakBadge.innerText = `x${state.cleanStreak}`;
            streakBadge.className = `text-xs font-tech font-bold ${
                state.cleanStreak >= 3 ? 'text-amber-300' : 'text-slate-300'
            }`;
        }
    }

    function triggerTestFailure(reasonType) {
        if (state.failedOpen || state.quizOpen || state.freeDriveMode || state.showroomMode) return;
        state.failedOpen = true;
        state.carSpeed = 0;
        keys.up = false;
        window.SeatEvo.AudioEngine?.playError();

        const info = STAGES[state.currentStage];
        const titleEl = document.getElementById('fail-title');
        const reasonEl = document.getElementById('fail-reason');
        const upgradeBtn = document.getElementById('btn-fail-upgrade');

        if (titleEl) {
            titleEl.innerText =
                reasonType === 'integrity'
                    ? 'KOLTUK YAPISAL BÜTÜNLÜĞÜ KAYBEDİLDİ!'
                    : 'ISO 2631 SÜRÜCÜ YORGUNLUK LİMİTİ AŞILDI!';
        }
        if (reasonEl) {
            reasonEl.innerText = reasonType === 'integrity' ? info.failMsgIntegrity : info.failMsgFatigue;
        }
        document.getElementById('fail-stat-stage').innerText = `STEP ${state.currentStage} (${info.shortName})`;
        document.getElementById('fail-stat-crashes').innerText = `${state.stageStats[state.currentStage].crashes} Darbe`;
        document.getElementById('fail-stat-rms').innerText = `${state.stageStats[state.currentStage].maxRms.toFixed(1)} m/s²`;

        if (upgradeBtn) {
            if (state.currentStage < 4) {
                const nextTitle = STAGES[state.currentStage + 1].shortName;
                upgradeBtn.innerText = `⚡ ÜST TEKNOLOJİYE GEÇ (STEP ${state.currentStage + 1}: ${nextTitle.toUpperCase()})`;
                upgradeBtn.classList.remove('hidden');
            } else {
                upgradeBtn.classList.add('hidden');
            }
        }

        document.getElementById('fail-modal').classList.add('active-modal');
    }

    function retryCurrentStage() {
        document.getElementById('fail-modal').classList.remove('active-modal');
        state.failedOpen = false;
        applyStage(state.currentStage);
    }

    function upgradeFromFailure() {
        document.getElementById('fail-modal').classList.remove('active-modal');
        state.failedOpen = false;
        applyStage(Math.min(4, state.currentStage + 1));
    }

    // =========================================================================
    // 4. COMPUTER VISION 3D -> 2D OVERLAY ENGINE
    // =========================================================================
    const cvOverlay = document.getElementById('cv-overlay');
    let activeCvMarkers = [];

    function addCvMarker(parentGroup, localVec, text, extraClass, id) {
        const el = document.createElement('div');
        el.className = `cv-box ${extraClass}`;
        el.id = `cv-${id}`;
        el.innerText = text;
        cvOverlay.appendChild(el);
        activeCvMarkers.push({ parentGroup, localVec, el, id });
    }

    function setupCvMarkersForStage(stageIdx) {
        cvOverlay.innerHTML = '';
        activeCvMarkers = [];

        if (stageIdx === 1) {
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(0, 1.16, 0), '⚠️ ECE R17: UNPROTECTED STOOL', 'cv-nok', 'stool-warn');
        } else if (stageIdx === 2) {
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(-0.38, 1.18, 0.22), 'SHM-1 WELD: OK 99.6%', '', 'w1');
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(0.38, 1.18, 0.22), 'SHM-2 WELD: OK 99.4%', '', 'w2');
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(-0.38, 0.56, 0.14), 'SHM-3 WELD: OK 99.5%', '', 'w3');
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(0.38, 0.56, 0.14), 'SHM-4 WELD: OK 99.5%', '', 'w4-target');
        } else if (stageIdx === 3) {
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(0, 1.5, 0.22), '✓ STAMP OCR: VERIFIED 98.9%', '', 'stamp');
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(0, 0.84, 0.22), 'PRESSURE MAP: 32 kPa', 'cv-info', 'foam-map');
        } else if (stageIdx === 4) {
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(0, 1.5, 0.22), 'ACTIVE BOLSTER: STANDBY', 'cv-info', 'bio-ai');
            addCvMarker(scn.leftSeatAnchor, new THREE.Vector3(0, 0.78, 0.22), 'THERMAL AI: 22°C', 'cv-info', 'thermal-ai');
        }
    }

    function updateCvMarkersScreenPos() {
        if (!state.visionEnabled || !state.started || state.showroomMode) {
            cvOverlay.style.display = 'none';
            return;
        }
        cvOverlay.style.display = 'block';

        activeCvMarkers.forEach(m => {
            cvTempVec.copy(m.localVec);
            m.parentGroup.localToWorld(cvTempVec);
            cvTempVec.project(scn.camera);
            if (cvTempVec.z > 1) {
                m.el.style.opacity = '0';
                return;
            }
            m.el.style.opacity = '1';
            const x = (cvTempVec.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-(cvTempVec.y * 0.5) + 0.5) * window.innerHeight;
            m.el.style.left = `${x}px`;
            m.el.style.top = `${y}px`;
        });
    }

    // =========================================================================
    // 5. ROAD CURVE MATH & STAGE MANAGEMENT
    // =========================================================================
    function getRoadCurveOffset(zWorld) {
        const distAhead = Math.max(0, -zWorld);
        return Math.sin(distAhead * 0.027 + state.curvePhase) * (distAhead * 0.082);
    }

    function showTransitionBanner(titleText, subtitle = 'YENİ AŞAMA & AI MODÜLÜ AKTİF') {
        const banner = document.getElementById('stage-transition-banner');
        document.getElementById('banner-sub').innerText = subtitle;
        document.getElementById('banner-title').innerText = titleText;
        banner.classList.add('show-banner');
        clearTimeout(banner._t);
        banner._t = setTimeout(() => banner.classList.remove('show-banner'), 2300);
    }

    function showAutonomousAiPopup(msg) {
        const popup = document.getElementById('ai-autonomous-popup');
        document.getElementById('ai-popup-text').innerText = msg;
        popup.classList.add('show-ai-popup');
        clearTimeout(popup._t);
        popup._t = setTimeout(() => popup.classList.remove('show-ai-popup'), 4800);
    }

    function triggerImpactFlash() {
        const flash = document.getElementById('impact-flash');
        if (!flash) return;
        flash.classList.add('flash-active');
        setTimeout(() => flash.classList.remove('flash-active'), 180);
    }

    function resetObstaclesAhead() {
        scn.obstacles.forEach((obs, i) => {
            const laneX = i % 2 === 0 ? -1.85 : 1.85;
            obs.position.set(laneX, 0, -36 - i * 34);
            obs.userData.laneX = laneX;
            obs.userData.passed = false;
        });
    }

    function applyStage(idx, silent = false) {
        const stageNum = Math.max(1, Math.min(4, idx));
        state.currentStage = stageNum;
        state.distanceDriven = 0;
        state.integrity = 100;
        state.fatigue = 0;
        state.cleanStreak = 0;
        state.quizOpen = false;
        state.failedOpen = false;
        state.vipActive = false;
        state.vipAutoTriggered = false;
        state.weldNokState = false;
        state.scanSweepTimer = silent ? 0 : 1.5;
        state.stageStats[stageNum].crashes = 0;

        const info = STAGES[stageNum];
        state.dampingRatio = info.dampingRatio;
        state.outsideTemp = info.ambientTempC;
        state.seatTemp = 22;
        state.rainIntensity = 0;

        [1, 2, 3, 4].forEach(s => {
            leftStages[s].visible = (s === stageNum);
            rightStages[s].visible = (s === stageNum);
        });
        seatSystem.setDamageVisual(100, stageNum);
        scn.leftSeatAnchor.scale.set(0.76, 0.76, 0.76);
        scn.rightSeatAnchor.scale.set(0.76, 0.76, 0.76);

        scn.scene.background.setHex(info.skyColor);
        scn.scene.fog.color.setHex(info.fogColor);
        scn.groundMat.color.setHex(info.groundColor);
        scn.setObstacleVariant(stageNum);
        resetObstaclesAhead();

        const isNight = (stageNum === 4);
        scn.rainSystem.visible = isNight;
        scn.rainMat.opacity = 0;
        scn.headlightsGroup.visible = isNight;
        scn.sunLight.intensity = isNight ? 0.32 : 1.45;
        scn.cabinRimLight.intensity = isNight ? 1.2 : 0.85;

        scn.envObjects.forEach(obj => {
            obj.natureGroup.visible = !isNight;
            obj.cityGroup.visible = isNight;
        });

        scn.ambientStrips.visible = false;
        seatSystem.refs.heatCoilMat.color.copy(colorColdHeat);
        if (seatSystem.refs.nokCornerSphere) {
            seatSystem.refs.nokCornerSphere.material = seatSystem.refs.weldOkMat;
        }

        document.getElementById('stage2-ai-fix').classList.add('hidden');
        document.getElementById('stage4-controls').classList.toggle('hidden', stageNum !== 4);
        document.getElementById('drive-mode-bar').classList.toggle('hidden', stageNum !== 4 && !state.freeDriveMode);

        document.getElementById('left-step-label').innerText = info.stepLabel;
        document.getElementById('left-title').innerText = info.title;
        document.getElementById('left-env-name').innerText = info.environmentName;
        document.getElementById('ai-module-badge').innerText = info.aiBadge;
        document.getElementById('ai-live-log').innerHTML = info.aiDefaultLog;

        const shakeBadge = document.getElementById('seat-shake-badge');
        shakeBadge.innerText = info.shakeText;
        shakeBadge.className = `text-[9.5px] font-tech font-bold ${info.shakeColor}`;

        document.getElementById('hud-stage-num').innerText = `${stageNum} / 4`;
        document.getElementById('hud-safety').innerText = `${info.safety}%`;
        document.getElementById('hud-comfort').innerText = `${info.comfort}%`;

        document.getElementById('mission-badge').innerText = state.freeDriveMode
            ? `SERBEST TEST • STEP ${stageNum}`
            : `STEP ${stageNum} SERTİFİKASYON HEDEFİ`;
        document.getElementById('mission-desc').innerText = state.freeDriveMode
            ? 'Serbest Test Modu: Kendi tasarladığın koltuğu, sürüş modlarını ve 360° incelemeyi sınırsız test et!'
            : info.missionText;

        document.querySelectorAll('.stage-btn').forEach(btn => {
            btn.classList.toggle('active-stage', parseInt(btn.dataset.stage, 10) === stageNum);
        });

        updateVipButtonUI();
        updateVitalGaugesUI();
        updateMissionUI();
        setupCvMarkersForStage(stageNum);

        if (!silent) {
            showTransitionBanner(`STEP ${stageNum}: ${info.title.toUpperCase()}`);
            window.SeatEvo.AudioEngine?.playStageUpgrade();
        }
    }

    // =========================================================================
    // 6. INTERACTIVE FEATURES (SHM, VIP, Drive Modes, Cameras, X-Ray, Configurator)
    // =========================================================================
    function triggerWeldNokAnomaly() {
        if (state.currentStage !== 2 || state.weldNokState) return;
        state.weldNokState = true;
        if (seatSystem.refs.nokCornerSphere) {
            seatSystem.refs.nokCornerSphere.material = seatSystem.refs.weldNokMat;
        }
        const w4El = document.getElementById('cv-w4-target');
        if (w4El) {
            w4El.className = 'cv-box cv-nok';
            w4El.innerText = '⚠️ SHM-4: STRAIN BLEED!';
        }
        document.getElementById('ai-live-log').innerHTML =
            "🚨 <b class='text-rose-400'>OSB SHM Alarmı:</b> Darbe gerinim sapması oluşturdu! <b>[R]</b> ile kalibre etmezsen karkas bütünlüğü azalmaya devam eder!";
        document.getElementById('stage2-ai-fix').classList.remove('hidden');
    }

    function recalibrateWeld() {
        if (!state.weldNokState) return;
        state.weldNokState = false;
        if (seatSystem.refs.nokCornerSphere) {
            seatSystem.refs.nokCornerSphere.material = seatSystem.refs.weldOkMat;
        }
        const w4El = document.getElementById('cv-w4-target');
        if (w4El) {
            w4El.className = 'cv-box';
            w4El.innerText = 'SHM-4 WELD: OK 99.8% (CALIBRATED)';
        }
        document.getElementById('stage2-ai-fix').classList.add('hidden');
        document.getElementById('ai-live-log').innerHTML =
            "✅ <b class='text-emerald-400'>SHM Kalibrasyon Tamam:</b> Gergi torku dengelendi, bütünlük sızıntısı durduruldu (+50 Puan).";
        state.score += 50;
        state.integrity = Math.min(100, state.integrity + 12);
        document.getElementById('hud-score').innerText = state.score;
        updateVitalGaugesUI();
        showFloatingToast('🔧 SHM KALİBRE EDİLDİ (+50 Puan, +12% Bütünlük)', 'good');
        window.SeatEvo.AudioEngine?.playCalibration();
    }

    function setDriveMode(modeId) {
        if (!DRIVE_MODES[modeId]) return;
        state.driveMode = modeId;
        const mode = DRIVE_MODES[modeId];

        scn.ambientStripMat.color.setHex(mode.ambientHex);
        seatSystem.refs.vipPipingMat.color.setHex(mode.ambientHex);
        scn.cabinRimLight.color.setHex(mode.ambientHex);

        document.querySelectorAll('.drive-mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === modeId);
        });

        if (state.currentStage === 4) {
            document.getElementById('ai-live-log').innerHTML =
                `⚡ <b class='text-cyan-300'>${mode.label} Modu Aktif:</b> ${mode.desc}`;
        }
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function updateVipButtonUI() {
        const btn = document.getElementById('btn-vip-toggle');
        if (!btn) return;
        if (state.vipActive) {
            btn.innerHTML = '✅ 37°C Termal & Aktif Yan Destek AKTİF';
            btn.className = 'w-full py-1.5 px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold transition';
        } else {
            btn.innerHTML = '🔥 37°C Isıtma & Ambiyansı Aç [H]';
            btn.className = 'w-full py-1.5 px-2.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-bold transition';
        }
    }

    function toggleVipFeatures(triggeredByAi = false) {
        if (state.currentStage !== 4) return false;
        state.vipActive = triggeredByAi ? true : !state.vipActive;
        scn.ambientStrips.visible = state.vipActive;
        updateVipButtonUI();

        const thermalMarker = document.getElementById('cv-thermal-ai');
        const bioMarker = document.getElementById('cv-bio-ai');

        if (state.vipActive) {
            if (thermalMarker) {
                thermalMarker.className = 'cv-box cv-warm';
                thermalMarker.innerText = '🔥 THERMAL AI: RAMPING -> 37°C';
            }
            if (bioMarker) {
                bioMarker.className = 'cv-box';
                bioMarker.innerText = 'ACTIVE BOLSTER: LOCKED';
            }
            if (triggeredByAi) {
                document.getElementById('ai-live-log').innerHTML =
                    "🤖 <b class='text-emerald-300'>Otonom AI Müdahalesi:</b> Dış sıcaklık 8°C altına düştü! <b>Pnömatik yan destekler kilitlendi, 37°C ısıtma açıldı.</b>";
                showAutonomousAiPopup(
                    'Dış sıcaklık 8°C altına düştü ve fırtına başladı! Pnömatik yan destekler fiziksel olarak kilitlendi, 37°C Karbon-Fiber Isıtma ve Adaptif Ambiyans devreye alındı!'
                );
                window.SeatEvo.AudioEngine?.playAiAlert();
            } else {
                window.SeatEvo.AudioEngine?.playUiClick();
            }
        } else {
            if (thermalMarker) {
                thermalMarker.className = 'cv-box cv-info';
                thermalMarker.innerText = `THERMAL AI: STANDBY (${Math.round(state.seatTemp)}°C)`;
            }
            if (bioMarker) {
                bioMarker.className = 'cv-box cv-info';
                bioMarker.innerText = 'ACTIVE BOLSTER: STANDBY';
            }
            window.SeatEvo.AudioEngine?.playUiClick();
        }
        return true;
    }

    function setCameraMode(mode) {
        const modes = ['cockpit', 'orbit', 'front'];
        if (!mode) {
            const idx = modes.indexOf(state.cameraMode);
            mode = modes[(idx + 1) % modes.length];
        }
        state.cameraMode = mode;

        const labels = {
            cockpit: 'Kokpit Sürüş',
            orbit: '360° İnceleme',
            front: 'Ön Kabin'
        };

        scn.setRoofVisibility(mode !== 'orbit');
        scn.inspectionLight.intensity = mode === 'cockpit' ? 0.28 : 1.55;
        container.classList.toggle('orbit-active', mode === 'orbit');

        const hint = document.getElementById('orbit-hint');
        if (hint) hint.classList.toggle('visible', mode === 'orbit');

        document.querySelectorAll('.cam-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.cam === mode);
        });

        window.SeatEvo.AudioEngine?.playUiClick();
        return labels[mode];
    }

    function toggleXRayMode() {
        state.xrayEnabled = !state.xrayEnabled;
        seatSystem.setXRayMode(state.xrayEnabled);
        document.body.classList.toggle('xray-mode', state.xrayEnabled);

        const btn = document.getElementById('btn-xray-toggle');
        if (btn) btn.classList.toggle('active', state.xrayEnabled);

        window.SeatEvo.AudioEngine?.playCalibration();
        return state.xrayEnabled;
    }

    function toggleVisionOverlay() {
        state.visionEnabled = !state.visionEnabled;
        const txt = document.getElementById('vision-status-text');
        if (txt) {
            txt.innerText = state.visionEnabled ? 'Vision: Açık' : 'Vision: Kapalı';
            txt.className = state.visionEnabled ? 'text-emerald-400 font-semibold' : 'text-slate-500 font-semibold';
        }
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function toggleTelemetryDock() {
        state.telemetryOpen = !state.telemetryOpen;
        const dock = document.getElementById('telemetry-dock');
        if (dock) dock.classList.toggle('dock-hidden', !state.telemetryOpen);
        const btn = document.getElementById('btn-telemetry-toggle');
        if (btn) btn.classList.toggle('active', state.telemetryOpen);
        window.SeatEvo.AudioEngine?.playUiClick();
        return state.telemetryOpen;
    }

    function toggleAudioMute() {
        const muted = window.SeatEvo.AudioEngine.toggleMute();
        const btn = document.getElementById('btn-audio-toggle');
        if (btn) {
            btn.innerText = muted ? '🔇 SES' : '🔊 SES';
            btn.classList.toggle('active', !muted);
        }
        return muted;
    }

    // =========================================================================
    // 7. INITIALIZE 3D SHOWROOM CONFIGURATOR CALLBACKS
    // =========================================================================
    window.SeatEvo.Configurator.init({
        onOpen: (fromStart, stageNum) => {
            if (fromStart && !state.started) {
                state.started = true;
                window.SeatEvo.AudioEngine.init();
                document.getElementById('start-screen').classList.add('hidden-screen');
                document.getElementById('game-hud').classList.add('active-hud');
            }
            document.getElementById('fail-modal').classList.remove('active-modal');
            state.failedOpen = false;
            state.showroomMode = true;
            state.carSpeed = 0;
            keys.up = false;

            if (state.currentStage !== stageNum) {
                applyStage(stageNum, true);
            }
            orbit.yaw = 2.55; // Show the front-3/4 luxury angle of the seat!
            orbit.pitch = 0.26;
            orbit.radius = 2.05;
            setCameraMode('orbit');
        },
        onClose: () => {
            state.showroomMode = false;
            setCameraMode('cockpit');
        },
        onVisualChange: cfg => {
            if (state.showroomMode && state.currentStage !== cfg.stageNum) {
                applyStage(cfg.stageNum, true);
            }
            seatSystem.applyCustomization({
                upholsteryHex: cfg.upholsteryHex,
                bolsterHex: cfg.bolsterHex,
                stitchCss: cfg.stitchCss,
                pipingHex: cfg.pipingHex,
                roughness: cfg.roughness
            });
            scn.ambientStripMat.color.setHex(cfg.pipingHex);
            scn.ambientStrips.visible = cfg.stageNum === 4;
            scn.cabinRimLight.color.setHex(cfg.pipingHex);

            // Preview thermal coils & active bolster clamping in showroom!
            if (cfg.stageNum === 4) {
                seatSystem.refs.heatCoilMat.color.copy(cfg.thermalOn ? colorWarmHeat : colorColdHeat);
                const squeeze = cfg.bolsterOn ? 0.045 : 0;
                const rot = cfg.bolsterOn ? 0.14 : 0;
                const b = seatSystem.refs.stage4Bolsters;
                if (b.driverLeft && b.driverRight) {
                    b.driverLeft.position.x = b.driverLeft.userData.baseX + squeeze;
                    b.driverLeft.rotation.y = rot;
                    b.driverRight.position.x = b.driverRight.userData.baseX - squeeze;
                    b.driverRight.rotation.y = -rot;
                }
            }
        },
        onTestDrive: ({ stageNum, addons, quote }) => {
            state.customAddons = { ...addons };
            state.showroomMode = false;
            applyStage(stageNum);
            setCameraMode('cockpit');
            if (stageNum === 4 && addons.thermal) {
                toggleVipFeatures(false);
            }
            showTransitionBanner(
                `ÖZEL TASARIM PİSTTE: ${quote.tier.name.toUpperCase()}`,
                `${quote.upholstery.name.toUpperCase()} • ${quote.totalWeightKg} KG • $${quote.unitNetUsd}`
            );
        }
    });

    // =========================================================================
    // 8. MISSION, QUIZ & FINAL OEM CERTIFICATE MODAL
    // =========================================================================
    function updateMissionUI() {
        const target = STAGES[state.currentStage].targetDist;
        const pct = state.freeDriveMode ? 100 : Math.min(100, Math.floor((state.distanceDriven / target) * 100));
        document.getElementById('mission-progress-text').innerText = state.freeDriveMode
            ? `${Math.floor(state.totalDistance)} m (Serbest)`
            : `${Math.floor(state.distanceDriven)} / ${target} m`;
        document.getElementById('mission-bar').style.width = `${pct}%`;

        if (!state.freeDriveMode && !state.showroomMode && state.distanceDriven >= target && !state.quizOpen && !state.failedOpen) {
            if (state.currentStage === 4 && !state.vipActive) {
                toggleVipFeatures(true);
            }
            state.stageStats[state.currentStage].completed = true;
            openStageQuiz();
        }
    }

    function openStageQuiz() {
        state.quizOpen = true;
        keys.up = false;
        const quizData = STAGES[state.currentStage].quiz;
        document.getElementById('quiz-question').innerText = quizData.q;
        document.getElementById('quiz-feedback').classList.add('hidden');

        const optContainer = document.getElementById('quiz-options');
        optContainer.innerHTML = '';

        quizData.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'w-full text-left p-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-400 text-xs font-semibold text-slate-200 transition cursor-pointer';
            btn.innerText = opt.text;
            btn.onclick = () => handleQuizSelection(opt);
            optContainer.appendChild(btn);
        });

        document.getElementById('quiz-modal').classList.add('active-modal');
    }

    function handleQuizSelection(opt) {
        const fb = document.getElementById('quiz-feedback');
        fb.classList.remove('hidden');
        fb.innerText = opt.msg;

        if (opt.correct) {
            fb.className = 'p-3 rounded-xl text-xs font-semibold bg-emerald-500/20 border border-emerald-400/50 text-emerald-200';
            state.score += 250;
            document.getElementById('hud-score').innerText = state.score;
            window.SeatEvo.AudioEngine?.playAiAlert();

            setTimeout(() => {
                document.getElementById('quiz-modal').classList.remove('active-modal');
                if (state.currentStage < 4) {
                    applyStage(state.currentStage + 1);
                } else {
                    openFinalReportModal();
                }
            }, 900);
        } else {
            fb.className = 'p-3 rounded-xl text-xs font-semibold bg-rose-500/20 border border-rose-400/50 text-rose-300';
            window.SeatEvo.AudioEngine?.playError();
        }
    }

    function openFinalReportModal() {
        state.quizOpen = true;
        const s1Rms = state.stageStats[1].maxRms || STAGES[1].baseRms;
        const s4Rms = state.stageStats[4].maxRms || STAGES[4].baseRms;
        const reductionPct = Math.max(85, Math.min(96, Math.round((1 - s4Rms / Math.max(1, s1Rms)) * 100)));
        const grade = state.crashCount <= 2 ? 'S+' : state.crashCount <= 5 ? 'A' : 'B+';

        document.getElementById('report-score').innerText = `${state.score} PUAN`;
        document.getElementById('report-grade').innerText = grade;
        document.getElementById('report-reduction').innerText = `%${reductionPct}`;
        document.getElementById('report-distance').innerText = `${Math.floor(state.totalDistance)} m`;
        document.getElementById('report-crashes').innerText = `${state.crashCount} Darbe (En İyi Seri: x${state.bestStreak})`;

        document.getElementById('report-modal').classList.add('active-modal');
    }

    function downloadEngineeringReport() {
        const payload = {
            project: 'Seat Evo Pro — OEM Certification & Automotive Seating Simulation',
            timestamp: new Date().toISOString(),
            totalScore: state.score,
            bestCleanStreak: state.bestStreak,
            totalDistanceMeters: Math.floor(state.totalDistance),
            totalImpacts: state.crashCount,
            iso2631VibrationBenchmark: {
                stage1WoodenStoolRms: Number((state.stageStats[1].maxRms || STAGES[1].baseRms).toFixed(2)),
                stage2MetalFrameRms: Number((state.stageStats[2].maxRms || STAGES[2].baseRms).toFixed(2)),
                stage3PuFoamRms: Number((state.stageStats[3].maxRms || STAGES[3].baseRms).toFixed(2)),
                stage4VipCabinRms: Number((state.stageStats[4].maxRms || STAGES[4].baseRms).toFixed(2))
            },
            showroomConfiguration: window.SeatEvo.Configurator.computeQuote(),
            stageTelemetry: state.stageStats
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `seat-evo-oem-certificate-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function enterFreeDriveMode() {
        state.freeDriveMode = true;
        state.quizOpen = false;
        document.getElementById('report-modal').classList.remove('active-modal');
        document.getElementById('drive-mode-bar').classList.remove('hidden');
        applyStage(4);
        showTransitionBanner('SERBEST MÜHENDİSLİK MODU', 'TÜM KAMERALAR & KONFİGÜRATÖR AÇIK');
    }

    function restartSimulation() {
        state.freeDriveMode = false;
        state.quizOpen = false;
        state.failedOpen = false;
        state.score = 0;
        state.crashCount = 0;
        state.totalDistance = 0;
        state.bestStreak = 0;
        document.getElementById('hud-score').innerText = '0';
        document.getElementById('report-modal').classList.remove('active-modal');
        document.getElementById('fail-modal').classList.remove('active-modal');
        applyStage(1);
    }

    function startGame() {
        state.started = true;
        state.showroomMode = false;
        window.SeatEvo.AudioEngine.init();
        document.getElementById('start-screen').classList.add('hidden-screen');
        document.getElementById('game-hud').classList.add('active-hud');
        applyStage(1);
    }

    // =========================================================================
    // 9. INPUT LISTENERS (KEYBOARD + 360° ORBIT MOUSE DRAG / WHEEL)
    // =========================================================================
    window.addEventListener('keydown', e => {
        if (document.activeElement && (document.activeElement.id === 'ai-chat-input' || document.activeElement.tagName === 'INPUT')) return;
        const k = e.key.toLowerCase();
        if (k === 'w' || e.key === 'ArrowUp') keys.up = true;
        if (k === 's' || e.key === 'ArrowDown') keys.down = true;
        if (k === 'a' || e.key === 'ArrowLeft') keys.left = true;
        if (k === 'd' || e.key === 'ArrowRight') keys.right = true;
        if (k === 'h' && state.currentStage === 4) toggleVipFeatures(false);
        if (k === 'v') toggleVisionOverlay();
        if (k === 'c' && state.started) setCameraMode();
        if (k === 'x' && state.started) toggleXRayMode();
        if (k === 't' && state.started) toggleTelemetryDock();
        if (k === 'm' && state.started) toggleAudioMute();
        if (k === 'k' && state.started) window.SeatEvo.Configurator.toggleDrawer();
        if (k === 'r' && state.currentStage === 2 && state.weldNokState) recalibrateWeld();
    });

    window.addEventListener('keyup', e => {
        const k = e.key.toLowerCase();
        if (k === 'w' || e.key === 'ArrowUp') keys.up = false;
        if (k === 's' || e.key === 'ArrowDown') keys.down = false;
        if (k === 'a' || e.key === 'ArrowLeft') keys.left = false;
        if (k === 'd' || e.key === 'ArrowRight') keys.right = false;
    });

    container.addEventListener('mousedown', e => {
        if (state.cameraMode !== 'orbit') return;
        orbit.dragging = true;
        orbit.lastX = e.clientX;
        orbit.lastY = e.clientY;
    });
    window.addEventListener('mousemove', e => {
        if (!orbit.dragging || state.cameraMode !== 'orbit') return;
        const dx = e.clientX - orbit.lastX;
        const dy = e.clientY - orbit.lastY;
        orbit.lastX = e.clientX;
        orbit.lastY = e.clientY;
        orbit.yaw -= dx * 0.007;
        orbit.pitch = Math.max(0.06, Math.min(1.15, orbit.pitch + dy * 0.006));
    });
    window.addEventListener('mouseup', () => {
        orbit.dragging = false;
    });
    container.addEventListener(
        'wheel',
        e => {
            if (state.cameraMode !== 'orbit') return;
            orbit.radius = Math.max(1.3, Math.min(3.8, orbit.radius + e.deltaY * 0.002));
        },
        { passive: true }
    );

    window.addEventListener('resize', () => {
        scn.camera.aspect = window.innerWidth / window.innerHeight;
        scn.camera.updateProjectionMatrix();
        scn.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Connect Chatbot with live driving telemetry AND showroom configurator state!
    window.SeatEvo.Chatbot.init(
        () => ({
            ...state,
            configurator: window.SeatEvo.Configurator.getState()
        }),
        (action, arg) => {
            if (action === 'toggleXRay') return toggleXRayMode();
            if (action === 'setCamera') return setCameraMode(arg);
            if (action === 'setStage') {
                applyStage(arg);
                return arg;
            }
            if (action === 'toggleVip') return toggleVipFeatures(false);
            if (action === 'setDriveMode') {
                setDriveMode(arg);
                return arg;
            }
            if (action === 'toggleMute') return toggleAudioMute();
            if (action === 'recalibrate') {
                recalibrateWeld();
                return true;
            }
            if (action === 'toggleTelemetry') return toggleTelemetryDock();
            if (action === 'openConfigurator') {
                window.SeatEvo.Configurator.openDrawer(false);
                return true;
            }
            if (action === 'selectUpholstery') {
                window.SeatEvo.Configurator.openDrawer(false);
                window.SeatEvo.Configurator.selectUpholstery(arg);
                return true;
            }
            if (action === 'openCompare') {
                window.SeatEvo.Configurator.openComparisonModal();
                return true;
            }
            if (action === 'exportProforma') {
                window.SeatEvo.Configurator.exportProformaQuote();
                return true;
            }
            return null;
        }
    );

    window.SeatEvoApp = {
        startGame,
        applyStage,
        recalibrateWeld,
        toggleVipFeatures,
        toggleVisionOverlay,
        toggleXRayMode,
        toggleTelemetryDock,
        toggleAudioMute,
        setCameraMode,
        setDriveMode,
        retryCurrentStage,
        upgradeFromFailure,
        downloadEngineeringReport,
        enterFreeDriveMode,
        restartSimulation,
        configurator: window.SeatEvo.Configurator,
        chatbot: window.SeatEvo.Chatbot
    };

    // =========================================================================
    // 10. FRAME-RATE INDEPENDENT MAIN LOOP (THREE.Clock deltaTime)
    // =========================================================================
    const threeClock = new THREE.Clock();
    let elapsed = 0;
    let infotainmentTimer = 0;
    let fpsFrames = 0;
    let fpsTimer = 0;

    function animate() {
        requestAnimationFrame(animate);
        const dt = Math.min(threeClock.getDelta(), 0.05);
        elapsed += dt;

        fpsFrames++;
        fpsTimer += dt;
        if (fpsTimer >= 0.6) {
            state.fps = Math.round(fpsFrames / fpsTimer);
            fpsFrames = 0;
            fpsTimer = 0;
        }

        const stageInfo = STAGES[state.currentStage];
        const driveCfg = DRIVE_MODES[state.driveMode];
        const maxSpeed = CONFIG.MAX_SPEED_UNITS * (state.currentStage === 4 ? driveCfg.speedMultiplier : 1.0);
        const canDrive = state.started && !state.quizOpen && !state.failedOpen && !state.showroomMode;

        // 1) Acceleration / Braking
        state.prevSpeed = state.carSpeed;
        if (keys.up && canDrive) {
            state.carSpeed = Math.min(state.carSpeed + dt * 0.95, maxSpeed);
        } else if (keys.down || !canDrive) {
            state.carSpeed = Math.max(state.carSpeed - dt * 2.1, 0);
        } else {
            state.carSpeed = Math.max(state.carSpeed - dt * 0.52, 0);
        }

        const speedRatio = state.carSpeed / CONFIG.MAX_SPEED_UNITS;
        state.kmh = Math.round(state.carSpeed * CONFIG.KMH_FACTOR);
        state.longG = Math.max(-1.0, Math.min(1.0, ((state.carSpeed - state.prevSpeed) / Math.max(dt, 0.001)) * 0.55));
        document.getElementById('speed-indicator').innerText = `${state.kmh} km/h`;

        // 2) Winding S-Curve Road Geometry
        if (state.carSpeed > 0) {
            state.curvePhase += state.carSpeed * dt * 2.55;
        }
        const currentCurveSlope = Math.cos(state.curvePhase) * 0.58;

        const posAttr = scn.roadGeo.attributes.position;
        for (let i = 0; i < posAttr.count; i++) {
            const localY = posAttr.getY(i);
            const zWorld = -92 - localY;
            posAttr.setX(i, scn.roadBaseX[i] + getRoadCurveOffset(zWorld));
        }
        posAttr.needsUpdate = true;

        // 3) Steering & Shoulder Off-Road Penalty
        let targetSteerRot = 0;
        if (state.carSpeed > 0.04) {
            state.carSteerX -= currentCurveSlope * state.carSpeed * dt * 2.5;
        }
        if (keys.left && state.carSpeed > 0.02 && canDrive) {
            state.carSteerX -= dt * 4.5;
            targetSteerRot = 0.48;
        }
        if (keys.right && state.carSpeed > 0.02 && canDrive) {
            state.carSteerX += dt * 4.5;
            targetSteerRot = -0.48;
        }
        state.carSteerX = Math.max(-4.5, Math.min(4.5, state.carSteerX));
        const isOffRoad = Math.abs(state.carSteerX) > CONFIG.ROAD_HALF_WIDTH && state.carSpeed > 0.08;
        const offRoadRumble = isOffRoad ? 0.02 * speedRatio : 0;

        scn.steeringGroup.rotation.z += (targetSteerRot - scn.steeringGroup.rotation.z) * Math.min(1, dt * 9);
        scn.worldGroup.position.x += (-state.carSteerX - scn.worldGroup.position.x) * Math.min(1, dt * 8.5);

        const steerInputG = (keys.left ? 0.25 : 0) - (keys.right ? 0.25 : 0);
        const targetLatG = (currentCurveSlope * 1.15 + steerInputG) * speedRatio;
        state.latG += (targetLatG - state.latG) * Math.min(1, dt * 7);

        // 4) Continuous Certification Physics (Fatigue & Uncalibrated SHM Wear!)
        if (canDrive && state.carSpeed > 0.05) {
            let fatigueDelta = stageInfo.fatigueRatePerSec * speedRatio * dt;
            if (isOffRoad) {
                fatigueDelta += 5.2 * dt;
                state.integrity = Math.max(0, state.integrity - 3.2 * dt);
            }
            if (state.customAddons.massage && state.currentStage >= 3) {
                fatigueDelta -= 1.2 * dt; // Biometric Massage add-on actively reduces fatigue!
            }
            state.fatigue = Math.max(0, Math.min(100, state.fatigue + fatigueDelta));

            // Uncalibrated Stage 2 SHM alarm bleeds structural integrity until fixed with [R]!
            if (state.currentStage === 2 && state.weldNokState) {
                state.integrity = Math.max(0, state.integrity - 2.6 * dt);
            }

            seatSystem.setDamageVisual(state.integrity, state.currentStage);
            updateVitalGaugesUI();

            if (!state.freeDriveMode) {
                if (state.integrity <= 0) {
                    triggerTestFailure('integrity');
                } else if (state.fatigue >= 100) {
                    triggerTestFailure('fatigue');
                }
            }
        }

        // 5) Stage 3: PU Foam Bolster Heatmap
        if (state.currentStage === 3 && seatSystem.refs.stage3Bolsters.left && seatSystem.refs.stage3Bolsters.right) {
            const foamMarker = document.getElementById('cv-foam-map');
            const leftMat = seatSystem.refs.stage3Bolsters.left.material;
            const rightMat = seatSystem.refs.stage3Bolsters.right.material;

            if (state.latG > 0.14) {
                const intensity = Math.min(1, state.latG * 1.4);
                rightMat.color.lerpColors(colorYellowFoam, colorHotBolster, intensity);
                leftMat.color.copy(colorYellowFoam);
                const kpa = Math.round(36 + intensity * 56);
                if (foamMarker) foamMarker.innerText = `PRESSURE: RIGHT BOLSTER ${kpa} kPa`;
            } else if (state.latG < -0.14) {
                const intensity = Math.min(1, -state.latG * 1.4);
                leftMat.color.lerpColors(colorYellowFoam, colorHotBolster, intensity);
                rightMat.color.copy(colorYellowFoam);
                const kpa = Math.round(36 + intensity * 56);
                if (foamMarker) foamMarker.innerText = `PRESSURE: LEFT BOLSTER ${kpa} kPa`;
            } else {
                leftMat.color.copy(colorYellowFoam);
                rightMat.color.copy(colorYellowFoam);
                if (foamMarker) foamMarker.innerText = 'PRESSURE MAP: BALANCED (32 kPa)';
            }
        }

        // 6) Stage 4: Dynamic Night Storm, Thermal Ramp & Physical Bolster Actuation
        if (state.currentStage === 4 && !state.showroomMode) {
            const stormProgress = Math.min(1, state.distanceDriven / 75);
            state.outsideTemp = 18 - stormProgress * 14;
            state.rainIntensity = stormProgress * 0.85;
            scn.rainMat.opacity = state.rainIntensity * 0.72;

            if (!state.vipAutoTriggered && !state.vipActive && state.outsideTemp <= 8.5) {
                state.vipAutoTriggered = true;
                toggleVipFeatures(true);
            }

            const targetSeatTemp = state.vipActive ? 37 : 22;
            state.seatTemp += (targetSeatTemp - state.seatTemp) * Math.min(1, dt * 0.85);
            const heatFrac = Math.max(0, Math.min(1, (state.seatTemp - 22) / 15));
            seatSystem.refs.heatCoilMat.color.lerpColors(colorColdHeat, colorWarmHeat, heatFrac);

            const thermalMarker = document.getElementById('cv-thermal-ai');
            if (thermalMarker && state.vipActive) {
                thermalMarker.innerText = `🔥 THERMAL AI: ${state.seatTemp.toFixed(1)}°C`;
            }

            const gripFactor = state.vipActive
                ? Math.min(1, driveCfg.bolsterGrip * 0.5 + Math.abs(state.latG) * 0.9)
                : Math.abs(state.latG) * 0.25;
            const squeezeOffset = gripFactor * 0.055;
            const squeezeRot = gripFactor * 0.16;

            const b = seatSystem.refs.stage4Bolsters;
            if (b.driverLeft && b.driverRight) {
                b.driverLeft.position.x = b.driverLeft.userData.baseX + squeezeOffset;
                b.driverLeft.rotation.y = squeezeRot;
                b.driverRight.position.x = b.driverRight.userData.baseX - squeezeOffset;
                b.driverRight.rotation.y = -squeezeRot;
            }
            if (b.passLeft && b.passRight) {
                b.passLeft.position.x = b.passLeft.userData.baseX + squeezeOffset;
                b.passLeft.rotation.y = squeezeRot;
                b.passRight.position.x = b.passRight.userData.baseX - squeezeOffset;
                b.passRight.rotation.y = -squeezeRot;
            }
        }

        // 7) World Motion, Hazard Collisions (REAL DAMAGE!) & Clean Dodge Rewards
        if (state.carSpeed > 0) {
            const distDelta = state.carSpeed * dt * CONFIG.DISTANCE_RATE;
            state.distanceDriven += distDelta;
            state.totalDistance += distDelta;
            scn.asphaltTex.offset.y -= state.carSpeed * dt * 9.0;
            updateMissionUI();

            scn.roadLines.forEach(line => {
                line.position.z += state.carSpeed * dt * 112;
                if (line.position.z > 4) line.position.z = -178;
                line.position.x = getRoadCurveOffset(line.position.z);
            });

            scn.envObjects.forEach(obj => {
                obj.group.position.z += state.carSpeed * dt * 112;
                if (obj.group.position.z > 6) obj.group.position.z = -182;
                obj.group.position.x = obj.baseX + getRoadCurveOffset(obj.group.position.z);
            });

            scn.obstacles.forEach(obs => {
                obs.position.z += state.carSpeed * dt * 112;
                obs.position.x = obs.userData.laneX + getRoadCurveOffset(obs.position.z);

                // Collision check
                if (!obs.userData.passed && obs.position.z > -1.8 && obs.position.z < 1.2) {
                    const relX = obs.position.x - state.carSteerX;
                    if (Math.abs(relX) < 1.15) {
                        obs.userData.passed = true;
                        state.carSpeed *= 0.42;
                        state.crashCount += 1;
                        state.stageStats[state.currentStage].crashes += 1;
                        state.cleanStreak = 0;
                        state.impactShake = 0.26;
                        obs.position.z = -132;

                        // Apply real Structural Damage & Fatigue Spike!
                        const airbagFactor = state.customAddons.airbag ? 0.7 : 1.0;
                        const dmg = Math.round(stageInfo.damagePerHit * airbagFactor);
                        const fatHit = Math.round(stageInfo.fatiguePerHit * airbagFactor);

                        state.integrity = Math.max(0, state.integrity - dmg);
                        state.fatigue = Math.min(100, state.fatigue + fatHit);
                        state.score = Math.max(0, state.score - CONFIG.CRASH_PENALTY_POINTS);
                        document.getElementById('hud-score').innerText = state.score;

                        seatSystem.setDamageVisual(state.integrity, state.currentStage);
                        updateVitalGaugesUI();
                        triggerImpactFlash();
                        scn.triggerImpactSparks(state.currentStage === 1 ? 0xd97706 : 0xf43f5e);
                        window.SeatEvo.AudioEngine?.playImpact();

                        showFloatingToast(`💥 DARBE! -${dmg}% Bütünlük • +${fatHit}% Yorgunluk • -${CONFIG.CRASH_PENALTY_POINTS} Puan`, 'bad');

                        if (state.currentStage === 2) triggerWeldNokAnomaly();

                        if (!state.freeDriveMode) {
                            if (state.integrity <= 0) triggerTestFailure('integrity');
                            else if (state.fatigue >= 100) triggerTestFailure('fatigue');
                        }
                    }
                }

                // Clean Dodge Bonus when passing obstacle without collision!
                if (!obs.userData.passed && obs.position.z >= 1.5) {
                    obs.userData.passed = true;
                    state.cleanStreak += 1;
                    if (state.cleanStreak > state.bestStreak) state.bestStreak = state.cleanStreak;
                    const bonus = CONFIG.CLEAN_DODGE_POINTS + Math.min(25, (state.cleanStreak - 1) * 5);
                    state.score += bonus;
                    document.getElementById('hud-score').innerText = state.score;
                    updateVitalGaugesUI();
                    showFloatingToast(`✓ TEMİZ GEÇİŞ (+${bonus} Puan • Seri x${state.cleanStreak})`, 'good');
                }

                if (obs.position.z > 5) {
                    obs.position.z = -124 - Math.random() * 34;
                    obs.userData.laneX = (Math.random() - 0.5) * 6.2;
                    obs.userData.passed = false;
                }
            });
        } else {
            scn.roadLines.forEach(line => (line.position.x = getRoadCurveOffset(line.position.z)));
            scn.envObjects.forEach(obj => (obj.group.position.x = obj.baseX + getRoadCurveOffset(obj.group.position.z)));
            scn.obstacles.forEach(obs => (obs.position.x = obs.userData.laneX + getRoadCurveOffset(obs.position.z)));
        }

        // Update 3D impact sparks, rain & laser scanner
        scn.updateImpactSparks(dt);

        if (scn.rainSystem.visible && state.rainIntensity > 0.02) {
            const positions = scn.rainSystem.geometry.attributes.position.array;
            const dropSpeed = (18 + state.rainIntensity * 14) * dt;
            for (let i = 1; i < positions.length; i += 3) {
                positions[i] -= dropSpeed;
                if (positions[i] < 0) positions[i] = 15;
            }
            scn.rainSystem.geometry.attributes.position.needsUpdate = true;
        }

        if (state.scanSweepTimer > 0) {
            state.scanSweepTimer = Math.max(0, state.scanSweepTimer - dt);
        }
        const showLaser = state.xrayEnabled || state.scanSweepTimer > 0;
        scn.laserBeam.visible = showLaser;
        if (showLaser) {
            scn.laserBeam.position.y = 0.85 + Math.sin(elapsed * 3.4) * 0.45;
        }

        // 8) SEAT VIBRATION & CENTRIFUGAL ROLL
        const rawWave =
            (Math.sin(elapsed * 26) * 0.55 + Math.cos(elapsed * 43) * 0.35 + Math.sin(elapsed * 13) * 0.25) *
            (0.15 + speedRatio * 0.85) +
            state.impactShake * 3.8 +
            offRoadRumble * 22;

        const effectiveDamping =
            state.currentStage === 4 ? Math.min(0.96, stageInfo.dampingRatio * driveCfg.dampingBonus) : stageInfo.dampingRatio;
        const filteredWave = rawWave * (1 - effectiveDamping);

        state.rawRoadShake = rawWave;
        state.filteredSeatShake = filteredWave;
        state.currentRms = Math.max(
            0.12,
            stageInfo.baseRms * (0.12 + speedRatio * 0.88) + state.impactShake * 18 + offRoadRumble * 35
        );
        if (state.currentRms > state.stageStats[state.currentStage].maxRms) {
            state.stageStats[state.currentStage].maxRms = state.currentRms;
        }

        const activeBounce = stageInfo.shakeAmplitude * speedRatio + state.impactShake * (1 - effectiveDamping * 0.55) + offRoadRumble;
        state.impactShake *= Math.pow(0.06, dt);

        const verticalJolt = Math.sin(elapsed * 24) * activeBounce + Math.cos(elapsed * 44) * (activeBounce * 0.45);
        scn.leftSeatAnchor.position.y = 0.08 + verticalJolt;
        scn.rightSeatAnchor.position.y = 0.08 + verticalJolt * 0.94;

        const targetRoll = -(state.latG * stageInfo.tiltMultiplier) + Math.sin(elapsed * 19) * activeBounce * 1.3;
        const targetPitch = state.longG * stageInfo.tiltMultiplier * 0.65 + Math.cos(elapsed * 21) * activeBounce * 1.1;

        const lerpRate = Math.min(1, dt * 12);
        scn.leftSeatAnchor.rotation.z += (targetRoll - scn.leftSeatAnchor.rotation.z) * lerpRate;
        scn.rightSeatAnchor.rotation.z += (targetRoll - scn.rightSeatAnchor.rotation.z) * lerpRate;
        scn.leftSeatAnchor.rotation.x += (targetPitch - scn.leftSeatAnchor.rotation.x) * lerpRate;
        scn.rightSeatAnchor.rotation.x += (targetPitch - scn.rightSeatAnchor.rotation.x) * lerpRate;

        scn.leftSeatAnchor.scale.lerp(targetSeatScale, Math.min(1, dt * 7));
        scn.rightSeatAnchor.scale.lerp(targetSeatScale, Math.min(1, dt * 7));

        // 9) MULTI-CAMERA SMOOTH TRANSITIONS (with subtle showroom auto-turntable when idle!)
        if (state.cameraMode === 'cockpit') {
            const camShakeY = verticalJolt * (state.currentStage === 1 ? 0.55 : 0.18);
            camTargetPos.set(0, 1.65 + camShakeY, 2.38);
            camLookTarget.set(0, 1.05, -12);
            const targetFov = 54 + speedRatio * 5.5;
            if (Math.abs(scn.camera.fov - targetFov) > 0.05) {
                scn.camera.fov += (targetFov - scn.camera.fov) * Math.min(1, dt * 5);
                scn.camera.updateProjectionMatrix();
            }
        } else if (state.cameraMode === 'orbit') {
            if (state.showroomMode && !orbit.dragging) {
                orbit.yaw += dt * 0.22; // Gentle showroom turntable rotation!
            }
            const cx = -0.78;
            const cy = 0.86;
            const cz = -0.15;
            camTargetPos.set(
                cx + Math.sin(orbit.yaw) * Math.cos(orbit.pitch) * orbit.radius,
                cy + Math.sin(orbit.pitch) * orbit.radius,
                cz + Math.cos(orbit.yaw) * Math.cos(orbit.pitch) * orbit.radius
            );
            camLookTarget.set(cx, cy, cz);
        } else if (state.cameraMode === 'front') {
            camTargetPos.set(0, 1.38, -1.05);
            camLookTarget.set(0, 0.88, 0.2);
        }

        scn.camera.position.lerp(camTargetPos, Math.min(1, dt * 7.5));
        scn.camera.lookAt(camLookTarget);

        // 10) UPDATE TELEMETRY, AUDIO & 3D INFOTAINMENT
        const rmsHud = document.getElementById('hud-rms');
        if (rmsHud) {
            rmsHud.innerText = `${state.currentRms.toFixed(1)} m/s²`;
            rmsHud.className = `text-xs font-tech font-bold ${
                state.currentRms > 4.5 ? 'text-rose-400' : state.currentRms > 2.0 ? 'text-amber-400' : 'text-emerald-400'
            }`;
        }

        window.SeatEvo.TelemetryUI.update({
            rawRoadShake: state.rawRoadShake,
            filteredSeatShake: state.filteredSeatShake,
            dampingRatio: effectiveDamping,
            currentRms: state.currentRms,
            latG: state.latG,
            longG: state.longG,
            impactShake: state.impactShake,
            currentStage: state.currentStage,
            vipActive: state.vipActive
        });

        window.SeatEvo.AudioEngine?.updateContinuous(
            speedRatio,
            Math.min(1, state.currentRms / 9.0),
            state.rainIntensity
        );

        infotainmentTimer += dt;
        if (infotainmentTimer >= 0.1) {
            infotainmentTimer = 0;
            scn.infotainment.update({
                kmh: state.kmh,
                rms: state.currentRms,
                latG: state.latG,
                seatTemp: Math.round(state.seatTemp),
                outsideTemp: Math.round(state.outsideTemp),
                modeLabel: state.showroomMode ? 'STUDIO' : state.currentStage === 4 ? driveCfg.label : `INT ${Math.round(state.integrity)}%`,
                accentColor: state.integrity < 35 ? '#f43f5e' : '#22d3ee',
                statusText: state.integrity < 35
                    ? `WARNING: SEAT INTEGRITY ${Math.round(state.integrity)}%`
                    : state.weldNokState
                    ? 'ALERT: SHM-4 CALIBRATION REQUIRED [R]'
                    : state.vipActive
                    ? 'AUTONOMOUS VIP THERMAL & BOLSTERS ACTIVE'
                    : `${stageInfo.aiBadge} • NOMINAL`,
                statusColor: state.integrity < 35 || state.weldNokState ? '#fb7185' : '#6ee7b7'
            });
        }

        scn.renderer.render(scn.scene, scn.camera);
        updateCvMarkersScreenPos();
    }

    animate();
})();
