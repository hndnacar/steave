/**
 * SEAT EVO PRO — 3D World, Winding S-Curve Road, Dynamic Cockpit & Live Infotainment Screen
 * Builds the Three.js scene, environment hazards per stage, night headlights, and cockpit.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.SceneManager = (function () {
    function createAsphaltTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#1b212c';
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 16000; i++) {
            const v = 22 + Math.random() * 28;
            ctx.fillStyle = `rgb(${v},${v},${v + 6})`;
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
        }
        // Shoulder white boundary lines + subtle red/white rumble edge
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(20, 0, 12, 512);
        ctx.fillRect(480, 0, 12, 512);

        for (let y = 0; y < 512; y += 64) {
            ctx.fillStyle = (y / 64) % 2 === 0 ? '#ef4444' : '#f8fafc';
            ctx.fillRect(4, y, 10, 64);
            ctx.fillRect(498, y, 10, 64);
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 20);
        return tex;
    }

    function createInfotainmentDisplay() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        const texture = new THREE.CanvasTexture(canvas);

        function update(data) {
            ctx.fillStyle = '#040a17';
            ctx.fillRect(0, 0, 512, 256);

            // Border glow
            ctx.strokeStyle = data.accentColor || '#22d3ee';
            ctx.lineWidth = 4;
            ctx.strokeRect(6, 6, 500, 244);

            // Header bar
            ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
            ctx.fillRect(10, 10, 492, 42);
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 20px Orbitron, monospace';
            ctx.fillText('SEAT EVO OS • AI COCKPIT', 24, 38);

            ctx.fillStyle = '#10b981';
            ctx.font = 'bold 16px monospace';
            ctx.fillText(data.modeLabel || 'ACTIVE', 390, 37);

            // Speed & RMS
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 64px Orbitron, monospace';
            ctx.fillText(`${data.kmh}`, 28, 128);
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText('KM/H', 165, 126);

            // Telemetry stats on right
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 18px monospace';
            ctx.fillText(`ISO RMS : ${data.rms.toFixed(2)} m/s²`, 255, 92);
            ctx.fillText(`LAT G   : ${data.latG.toFixed(2)} G`, 255, 122);
            ctx.fillText(`CABIN   : ${data.seatTemp}°C`, 255, 152);
            ctx.fillText(`OUTSIDE : ${data.outsideTemp}°C`, 255, 182);

            // Footer AI Status
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.fillRect(16, 200, 480, 40);
            ctx.fillStyle = data.statusColor || '#6ee7b7';
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText(data.statusText || 'AI SENSORS NOMINAL', 28, 226);

            texture.needsUpdate = true;
        }

        return { texture, update };
    }

    function init(container) {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x1d4ed8);
        scene.fog = new THREE.FogExp2(0x60a5fa, 0.011);

        const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 240);
        camera.position.set(0, 1.65, 2.38);
        camera.lookAt(0, 1.05, -12);

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        container.appendChild(renderer.domElement);

        // Lighting
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 0.85);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
        sunLight.position.set(16, 26, -18);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        scene.add(sunLight);

        const cabinRimLight = new THREE.PointLight(0x38bdf8, 0.85, 7);
        cabinRimLight.position.set(0, 2.15, 0.95);
        scene.add(cabinRimLight);

        // Dedicated Lab Inspection Fill Light (boosted in Orbit / Front Camera)
        const inspectionLight = new THREE.PointLight(0xffffff, 0.3, 6);
        inspectionLight.position.set(0, 1.75, -1.0);
        scene.add(inspectionLight);

        // Night Headlights (active in Stage 4)
        const headlightsGroup = new THREE.Group();
        [-1.1, 1.1].forEach(x => {
            const spot = new THREE.SpotLight(0xe0f2fe, 3.2, 65, Math.PI / 5, 0.55, 1.2);
            spot.position.set(x, 0.75, -2.0);
            spot.target.position.set(x * 0.4, 0.0, -32);
            headlightsGroup.add(spot, spot.target);

            // Subtle volumetric beam cone
            const beamGeo = new THREE.ConeGeometry(3.2, 26, 20, 1, true);
            const beamMat = new THREE.MeshBasicMaterial({
                color: 0xbae6fd,
                transparent: true,
                opacity: 0.055,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const beam = new THREE.Mesh(beamGeo, beamMat);
            beam.rotation.x = Math.PI / 2;
            beam.position.set(x, 0.62, -15.5);
            headlightsGroup.add(beam);
        });
        headlightsGroup.visible = false;
        scene.add(headlightsGroup);

        // =====================================================================
        // EXTERNAL WINDING S-CURVE WORLD
        // =====================================================================
        const worldGroup = new THREE.Group();
        scene.add(worldGroup);

        const asphaltTex = createAsphaltTexture();

        const groundMat = new THREE.MeshStandardMaterial({ color: 0x2a451c, roughness: 0.95 });
        const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(360, 250), groundMat);
        groundMesh.rotation.x = -Math.PI / 2;
        groundMesh.position.set(0, -0.15, -95);
        groundMesh.receiveShadow = true;
        worldGroup.add(groundMesh);

        const roadGeo = new THREE.PlaneGeometry(11.6, 205, 1, 80);
        const roadBaseX = new Float32Array(roadGeo.attributes.position.count);
        for (let i = 0; i < roadGeo.attributes.position.count; i++) {
            roadBaseX[i] = roadGeo.attributes.position.getX(i);
        }
        const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.72, metalness: 0.12 });
        const roadMesh = new THREE.Mesh(roadGeo, roadMat);
        roadMesh.rotation.x = -Math.PI / 2;
        roadMesh.position.set(0, -0.04, -92);
        roadMesh.receiveShadow = true;
        worldGroup.add(roadMesh);

        // Center dashes & roadside guard posts
        const roadLines = [];
        const railMetalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
        const reflectorMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

        for (let i = 0; i < 28; i++) {
            const zPos = -i * 6.6 - 2;
            const lineGroup = new THREE.Group();
            lineGroup.position.z = zPos;

            const centerDash = new THREE.Mesh(
                new THREE.PlaneGeometry(0.24, 3.0),
                new THREE.MeshBasicMaterial({ color: 0xfacc15 })
            );
            centerDash.rotation.x = -Math.PI / 2;
            centerDash.position.y = -0.02;
            lineGroup.add(centerDash);

            [-5.5, 5.5].forEach(x => {
                const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.14), railMetalMat);
                post.position.set(x, 0.3, 0);
                const ref = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), reflectorMat);
                ref.position.set(x > 0 ? x - 0.06 : x + 0.06, 0.52, 0);
                lineGroup.add(post, ref);
            });

            worldGroup.add(lineGroup);
            roadLines.push(lineGroup);
        }

        // Horizon Mountains (attached to scene so they don't awkwardly slide laterally!)
        const horizonGroup = new THREE.Group();
        const mountainMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92, flatShading: true });
        [[-65, -168, 44], [-25, -176, 56], [18, -172, 50], [58, -162, 42]].forEach(([x, z, h]) => {
            const mt = new THREE.Mesh(new THREE.ConeGeometry(h * 1.15, h, 6), mountainMat);
            mt.position.set(x, h / 2 - 4, z);
            horizonGroup.add(mt);
        });
        scene.add(horizonGroup);

        // Roadside Nature & Night City Skyscrapers
        const envObjects = [];
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.9 });
        const pineMat = new THREE.MeshStandardMaterial({ color: 0x1e3f20, roughness: 0.85, flatShading: true });
        const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9, flatShading: true });
        const bldgMat = new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.6, roughness: 0.25 });
        const winGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

        for (let i = 0; i < 30; i++) {
            const zPos = -i * 6.3 - 4;
            const side = i % 2 === 0 ? -1 : 1;
            const xOffset = side * (8.6 + (i % 5) * 3.0);

            const itemGroup = new THREE.Group();
            itemGroup.position.set(xOffset, 0, zPos);

            // Nature group
            const natureGroup = new THREE.Group();
            const scale = 0.85 + (i % 4) * 0.22;
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 1.8 * scale, 7), trunkMat);
            trunk.position.y = 0.9 * scale;
            const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.5 * scale, 2.6 * scale, 7), pineMat);
            c1.position.y = 2.4 * scale;
            const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.2 * scale, 2.2 * scale, 7), pineMat);
            c2.position.y = 3.6 * scale;
            const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.85 * scale, 1.8 * scale, 7), pineMat);
            c3.position.y = 4.6 * scale;

            const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 * scale, 1), rockMat);
            rock.scale.set(1.4, 0.7, 1.1);
            rock.position.set(side * -1.5, 0.3, 0.8);
            natureGroup.add(trunk, c1, c2, c3, rock);
            itemGroup.add(natureGroup);

            // Night City group (buildings + highway streetlamps)
            const cityGroup = new THREE.Group();
            const bh = 11 + (i % 6) * 3.8;
            const bldg = new THREE.Mesh(new THREE.BoxGeometry(3.8, bh, 3.8), bldgMat);
            bldg.position.set(side * 2.8, bh / 2, 0);
            cityGroup.add(bldg);

            for (let wy = 2; wy < bh - 1.5; wy += 1.6) {
                const wStrip = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.32), winGlowMat);
                wStrip.position.set(side * 0.88, wy, 0);
                wStrip.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
                cityGroup.add(wStrip);
            }

            // Streetlamp closer to road
            const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5.2, 8), railMetalMat);
            lampPost.position.set(side * -2.2, 2.6, 0);
            const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.25), lampGlowMat);
            lampHead.position.set(side * -2.6, 5.15, 0);
            cityGroup.add(lampPost, lampHead);

            cityGroup.visible = false;
            itemGroup.add(cityGroup);

            worldGroup.add(itemGroup);
            envObjects.push({ group: itemGroup, natureGroup, cityGroup, baseX: xOffset });
        }

        // Stage-Contextual Road Hazards (Realistic per environment!)
        const obstacles = [];
        const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
        const stripeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
        const dirtRockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, flatShading: true });
        const barrierRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
        const puddleMat = new THREE.MeshStandardMaterial({
            color: 0x0c4a6e,
            roughness: 0.08,
            metalness: 0.85,
            transparent: true,
            opacity: 0.78
        });
        const ledBeaconMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

        for (let i = 0; i < 4; i++) {
            const laneX = (i % 2 === 0 ? -1.85 : 1.85);
            const obsGroup = new THREE.Group();
            obsGroup.position.set(laneX, 0, -32 - i * 34);
            obsGroup.userData.laneX = laneX;

            // Variant 1: Traffic Cone + Speed Strip (Stage 1)
            const v1 = new THREE.Group();
            const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 14), coneMat);
            cone.position.y = 0.36;
            const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.14, 14), stripeWhiteMat);
            ring.position.y = 0.46;
            const strip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.42), ledBeaconMat);
            strip.position.y = 0.04;
            v1.add(cone, ring, strip);

            // Variant 2: Off-road Boulder (Stage 2)
            const v2 = new THREE.Group();
            const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 1), dirtRockMat);
            boulder.scale.set(1.45, 0.72, 1.15);
            boulder.position.y = 0.24;
            v2.add(boulder);
            v2.visible = false;

            // Variant 3: Mountain Chicane Barrier (Stage 3)
            const v3 = new THREE.Group();
            const bar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.58, 0.36), barrierRedMat);
            bar.position.y = 0.29;
            const barStripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.59, 0.38), stripeWhiteMat);
            barStripe.position.y = 0.29;
            v3.add(bar, barStripe);
            v3.visible = false;

            // Variant 4: Night Highway Puddle + Illuminated Work-Zone Pylon (Stage 4)
            const v4 = new THREE.Group();
            const puddle = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.03, 20), puddleMat);
            puddle.position.y = 0.015;
            const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.75, 12), coneMat);
            pylon.position.set(0.65, 0.38, 0);
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), ledBeaconMat);
            beacon.position.set(0.65, 0.82, 0);
            v4.add(puddle, pylon, beacon);
            v4.visible = false;

            obsGroup.add(v1, v2, v3, v4);
            obsGroup.userData.variants = { 1: v1, 2: v2, 3: v3, 4: v4 };

            worldGroup.add(obsGroup);
            obstacles.push(obsGroup);
        }

        // Collectible 3D Road Pickups (Gold Turbo Stars + Emerald Repair Kits!)
        const pickups = [];
        const starMat = new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            emissive: 0xd97706,
            emissiveIntensity: 0.65,
            metalness: 0.7,
            roughness: 0.2
        });
        const repairMat = new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x059669,
            emissiveIntensity: 0.7,
            metalness: 0.5,
            roughness: 0.25
        });

        for (let i = 0; i < 3; i++) {
            const isRepair = i === 2;
            const pGroup = new THREE.Group();
            const laneX = isRepair ? 0 : i === 0 ? 1.9 : -1.9;
            pGroup.position.set(laneX, 0.62, -52 - i * 48);
            pGroup.userData = {
                laneX,
                type: isRepair ? 'repair' : 'star',
                collected: false
            };

            if (isRepair) {
                // Glowing green cross/kit
                const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.18), repairMat);
                const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.18), repairMat);
                const ring = new THREE.Mesh(
                    new THREE.TorusGeometry(0.42, 0.03, 8, 24),
                    new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
                );
                pGroup.add(box1, box2, ring);
            } else {
                // Glowing golden diamond crystal
                const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), starMat);
                const ring = new THREE.Mesh(
                    new THREE.TorusGeometry(0.46, 0.025, 8, 24),
                    new THREE.MeshBasicMaterial({ color: 0xfef08a })
                );
                ring.rotation.x = Math.PI / 2;
                pGroup.add(gem, ring);
            }

            worldGroup.add(pGroup);
            pickups.push(pGroup);
        }

        // Dynamic Rain Particle System
        const rainGeo = new THREE.BufferGeometry();
        const rainCount = 850;
        const rainPos = new Float32Array(rainCount * 3);
        for (let i = 0; i < rainCount * 3; i += 3) {
            rainPos[i] = (Math.random() - 0.5) * 34;
            rainPos[i + 1] = Math.random() * 16;
            rainPos[i + 2] = -Math.random() * 68;
        }
        rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
        const rainMat = new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.11, transparent: true, opacity: 0.0 });
        const rainSystem = new THREE.Points(rainGeo, rainMat);
        rainSystem.visible = false;
        scene.add(rainSystem);

        // =====================================================================
        // CAR COCKPIT INTERIOR
        // =====================================================================
        const carInterior = new THREE.Group();
        scene.add(carInterior);

        const cabinDarkMat = new THREE.MeshStandardMaterial({ color: 0x0d121c, roughness: 0.5, metalness: 0.28 });
        const softTouchMat = new THREE.MeshStandardMaterial({ color: 0x161f2e, roughness: 0.4, metalness: 0.3 });
        const chromeTrimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
        const ambientStripMat = new THREE.MeshBasicMaterial({ color: 0x00d2ff });

        const floor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 5), cabinDarkMat);
        floor.receiveShadow = true;
        carInterior.add(floor);

        const centerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 2.3), softTouchMat);
        centerConsole.position.set(0, 0.28, -0.35);
        carInterior.add(centerConsole);

        const armrest = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.12, 0.85),
            new THREE.MeshStandardMaterial({ color: 0x1e2536, roughness: 0.35 })
        );
        armrest.position.set(0, 0.56, 0.22);
        carInterior.add(armrest);

        const dashboard = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.68, 0.95), cabinDarkMat);
        dashboard.position.set(0, 0.58, -1.65);
        carInterior.add(dashboard);

        // Live Dynamic Infotainment Screen
        const infotainment = createInfotainmentDisplay();
        const screenBezel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.4, 0.05), chromeTrimMat);
        screenBezel.position.set(0, 0.98, -1.2);
        const screenGlass = new THREE.Mesh(
            new THREE.PlaneGeometry(0.72, 0.36),
            new THREE.MeshBasicMaterial({ map: infotainment.texture })
        );
        screenGlass.position.set(0, 0.98, -1.17);
        carInterior.add(screenBezel, screenGlass);

        const clusterHood = new THREE.Mesh(
            new THREE.CylinderGeometry(0.26, 0.3, 0.35, 24, 1, false, 0, Math.PI),
            softTouchMat
        );
        clusterHood.rotation.z = Math.PI / 2;
        clusterHood.rotation.y = Math.PI / 2;
        clusterHood.position.set(-0.78, 0.95, -1.35);
        carInterior.add(clusterHood);

        const steeringGroup = new THREE.Group();
        steeringGroup.position.set(-0.78, 0.95, -1.08);
        steeringGroup.rotation.x = 0.3;
        const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 16, 48), cabinDarkMat);
        const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 20), softTouchMat);
        wheelHub.rotation.x = Math.PI / 2;
        const wheelSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.025), chromeTrimMat);
        steeringGroup.add(wheelRim, wheelHub, wheelSpoke);
        carInterior.add(steeringGroup);

        const roofParts = [];
        [-1.85, 1.85].forEach(x => {
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.1, 16), cabinDarkMat);
            pillar.position.set(x, 1.85, -1.45);
            pillar.rotation.z = x > 0 ? 0.2 : -0.2;
            pillar.rotation.x = 0.22;

            const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 3.2), softTouchMat);
            doorPanel.position.set(x, 0.48, -0.1);
            carInterior.add(pillar, doorPanel);
            roofParts.push(pillar);
        });

        const roof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 3.6), cabinDarkMat);
        roof.position.set(0, 2.75, 0.1);
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.04), cabinDarkMat);
        mirror.position.set(0, 2.38, -1.18);
        carInterior.add(roof, mirror);
        roofParts.push(roof, mirror);

        const ambientStrips = new THREE.Group();
        const dashStrip = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.026, 0.026), ambientStripMat);
        dashStrip.position.set(0, 0.84, -1.18);
        ambientStrips.add(dashStrip);
        [-1.74, 1.74].forEach(x => {
            const doorStrip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.026, 2.6), ambientStripMat);
            doorStrip.position.set(x, 0.8, -0.1);
            ambientStrips.add(doorStrip);
        });
        ambientStrips.visible = false;
        carInterior.add(ambientStrips);

        // Seat Anchors
        const leftSeatAnchor = new THREE.Group();
        leftSeatAnchor.position.set(-0.78, 0.08, -0.15);
        leftSeatAnchor.scale.set(0.88, 0.88, 0.88);
        carInterior.add(leftSeatAnchor);

        const rightSeatAnchor = new THREE.Group();
        rightSeatAnchor.position.set(0.78, 0.08, -0.15);
        rightSeatAnchor.scale.set(0.88, 0.88, 0.88);
        carInterior.add(rightSeatAnchor);

        // 3D Inspection Laser Scanner (only visible during X-Ray / Lab Scan / Transitions!)
        const laserBeam = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 0.02, 0.03),
            new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 })
        );
        laserBeam.position.set(0, 0.85, 0.05);
        laserBeam.visible = false;
        carInterior.add(laserBeam);

        // 3D Impact Spark / Debris Burst System (triggers visually when hitting hazards!)
        const sparkCount = 48;
        const sparkGeo = new THREE.BufferGeometry();
        const sparkPos = new Float32Array(sparkCount * 3);
        const sparkVel = new Float32Array(sparkCount * 3);
        sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
        const sparkMat = new THREE.PointsMaterial({
            color: 0xfbbf24,
            size: 0.14,
            transparent: true,
            opacity: 0
        });
        const sparkSystem = new THREE.Points(sparkGeo, sparkMat);
        sparkSystem.visible = false;
        scene.add(sparkSystem);

        let sparkLife = 0;

        function triggerImpactSparks(colorHex = 0xf97316) {
            sparkLife = 0.75;
            sparkMat.color.setHex(colorHex);
            sparkMat.opacity = 1;
            sparkSystem.visible = true;
            for (let i = 0; i < sparkCount; i++) {
                sparkPos[i * 3] = (Math.random() - 0.5) * 1.4;
                sparkPos[i * 3 + 1] = 0.35 + Math.random() * 0.5;
                sparkPos[i * 3 + 2] = -1.6 + Math.random() * 0.8;

                sparkVel[i * 3] = (Math.random() - 0.5) * 5.2;
                sparkVel[i * 3 + 1] = 2.2 + Math.random() * 3.8;
                sparkVel[i * 3 + 2] = 2.5 + Math.random() * 4.5;
            }
            sparkGeo.attributes.position.needsUpdate = true;
        }

        function updateImpactSparks(dt) {
            if (sparkLife <= 0) return;
            sparkLife = Math.max(0, sparkLife - dt);
            sparkMat.opacity = Math.min(1, sparkLife * 1.6);
            for (let i = 0; i < sparkCount; i++) {
                sparkPos[i * 3] += sparkVel[i * 3] * dt;
                sparkPos[i * 3 + 1] += sparkVel[i * 3 + 1] * dt;
                sparkPos[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
                sparkVel[i * 3 + 1] -= 9.5 * dt; // Gravity
            }
            sparkGeo.attributes.position.needsUpdate = true;
            if (sparkLife <= 0) sparkSystem.visible = false;
        }

        function setObstacleVariant(stageNum) {
            obstacles.forEach(obs => {
                [1, 2, 3, 4].forEach(s => {
                    obs.userData.variants[s].visible = (s === stageNum);
                });
            });
        }

        function setRoofVisibility(visible) {
            roofParts.forEach(p => { p.visible = visible; });
        }

        return {
            scene,
            camera,
            renderer,
            worldGroup,
            carInterior,
            roadGeo,
            roadBaseX,
            asphaltTex,
            roadLines,
            envObjects,
            obstacles,
            pickups,
            rainSystem,
            rainMat,
            sunLight,
            cabinRimLight,
            inspectionLight,
            headlightsGroup,
            groundMat,
            ambientStrips,
            ambientStripMat,
            steeringGroup,
            leftSeatAnchor,
            rightSeatAnchor,
            laserBeam,
            infotainment,
            triggerImpactSparks,
            updateImpactSparks,
            setObstacleVariant,
            setRoofVisibility
        };
    }

    return { init };
})();
