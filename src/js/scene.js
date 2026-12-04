/**
 * SEAT EVO PRO — AAA Arcade 3D Racing World, AI Traffic Cars, Boost Pads,
 * Gradient Sky Dome, Warp Speed Lines, Checkered Finish Arch & Live Cockpit.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.SceneManager = (function () {
    function createAsphaltTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#181e29';
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 16000; i++) {
            const v = 20 + Math.random() * 28;
            ctx.fillStyle = `rgb(${v},${v},${v + 7})`;
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
        }
        // Subtle 3-lane dashed guide lines
        ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
        for (let y = 0; y < 512; y += 64) {
            ctx.fillRect(172, y, 6, 32);
            ctx.fillRect(334, y, 6, 32);
        }
        // Crisp racing shoulder lines + red/white FIA curbs
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(20, 0, 12, 512);
        ctx.fillRect(480, 0, 12, 512);
        for (let y = 0; y < 512; y += 64) {
            ctx.fillStyle = (y / 64) % 2 === 0 ? '#ef4444' : '#f8fafc';
            ctx.fillRect(4, y, 11, 64);
            ctx.fillRect(497, y, 11, 64);
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 22);
        return tex;
    }

    function createBoostPadTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 512;
        const ctx = c.getContext('2d');
        ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
        ctx.fillRect(0, 0, 256, 512);

        // Glowing neon cyan chevrons >>>
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let y = 90; y < 480; y += 130) {
            ctx.beginPath();
            ctx.moveTo(45, y + 60);
            ctx.lineTo(128, y);
            ctx.lineTo(211, y + 60);
            ctx.stroke();
        }
        return new THREE.CanvasTexture(c);
    }

    function createCheckeredBannerTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 128;
        const ctx = c.getContext('2d');
        const sq = 32;
        for (let y = 0; y < 128; y += sq) {
            for (let x = 0; x < 512; x += sq) {
                ctx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? '#f8fafc' : '#0f172a';
                ctx.fillRect(x, y, sq, sq);
            }
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(116, 26, 280, 76);
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 4;
        ctx.strokeRect(116, 26, 280, 76);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 44px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FINISH', 256, 80);
        return new THREE.CanvasTexture(c);
    }

    function createSkyTexture(topHex, horizonHex) {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 256;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0.0, topHex);
        g.addColorStop(0.58, horizonHex);
        g.addColorStop(1.0, '#020617');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 256);
        return new THREE.CanvasTexture(c);
    }

    function createTrafficCarMesh(bodyColorHex) {
        const car = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({
            color: bodyColorHex,
            metalness: 0.65,
            roughness: 0.25
        });
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            metalness: 0.9,
            roughness: 0.1
        });
        const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
        const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
        const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

        // Lower chassis
        const lower = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.56, 3.9), bodyMat);
        lower.position.y = 0.48;
        lower.castShadow = true;
        car.add(lower);

        // Sleek cabin top
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 2.0), glassMat);
        cabin.position.set(0, 0.94, -0.1);
        car.add(cabin);

        // Roof panel
        const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 1.55), bodyMat);
        roofPanel.position.set(0, 1.19, -0.05);
        car.add(roofPanel);

        // Rear spoiler
        const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.06, 0.24), bodyMat);
        spoiler.position.set(0, 0.84, 1.75);
        car.add(spoiler);

        // Glowing red taillights (facing player!)
        [-0.62, 0.62].forEach(x => {
            const tail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.06), tailLightMat);
            tail.position.set(x, 0.56, 1.96);
            car.add(tail);

            const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.06), headLightMat);
            head.position.set(x, 0.52, -1.96);
            car.add(head);
        });

        // Rear neon light bar
        const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.05), tailLightMat);
        tailBar.position.set(0, 0.56, 1.96);
        car.add(tailBar);

        // 4 Wheels
        [[-0.86, 1.2], [0.86, 1.2], [-0.86, -1.2], [0.86, -1.2]].forEach(([wx, wz]) => {
            const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 14), wheelMat);
            w.rotation.z = Math.PI / 2;
            w.position.set(wx, 0.3, wz);
            car.add(w);
        });

        return car;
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

            ctx.strokeStyle = data.accentColor || '#22d3ee';
            ctx.lineWidth = 4;
            ctx.strokeRect(6, 6, 500, 244);

            ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
            ctx.fillRect(10, 10, 492, 42);
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 20px Orbitron, monospace';
            ctx.fillText('SEAT EVO RACING OS', 24, 38);

            ctx.fillStyle = data.accentColor || '#10b981';
            ctx.font = 'bold 17px monospace';
            ctx.fillText(data.modeLabel || 'ACTIVE', 370, 37);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 66px Orbitron, monospace';
            ctx.fillText(`${data.kmh}`, 24, 130);
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText(`KM/H • VİTES ${data.gear || 1}`, 24, 162);

            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 18px monospace';
            ctx.fillText(`ISO RMS : ${data.rms.toFixed(2)} m/s²`, 252, 92);
            ctx.fillText(`LAT G   : ${data.latG.toFixed(2)} G`, 252, 122);
            ctx.fillText(`CABIN   : ${data.seatTemp}°C`, 252, 152);
            ctx.fillText(`OUTSIDE : ${data.outsideTemp}°C`, 252, 182);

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
        scene.background = new THREE.Color(0x0b2265);
        scene.fog = new THREE.FogExp2(0x38bdf8, 0.0095);

        const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 280);
        camera.position.set(0, 1.65, 2.38);
        camera.lookAt(0, 1.05, -12);

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        container.appendChild(renderer.domElement);

        // Lighting
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 0.9);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
        sunLight.position.set(16, 28, -22);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        scene.add(sunLight);

        const cabinRimLight = new THREE.PointLight(0x38bdf8, 0.9, 7);
        cabinRimLight.position.set(0, 2.15, 0.95);
        scene.add(cabinRimLight);

        const inspectionLight = new THREE.PointLight(0xffffff, 0.3, 6);
        inspectionLight.position.set(0, 1.75, -1.0);
        scene.add(inspectionLight);

        // Gradient Sky Dome + Glowing Sun/Moon Disc + Night Starfield!
        const skyMat = new THREE.MeshBasicMaterial({
            map: createSkyTexture('#0b2265', '#38bdf8'),
            side: THREE.BackSide,
            fog: false
        });
        const skyDome = new THREE.Mesh(new THREE.SphereGeometry(235, 24, 16), skyMat);
        scene.add(skyDome);

        const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false });
        const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(14, 32), sunDiscMat);
        sunDisc.position.set(0, 32, -195);
        scene.add(sunDisc);

        const starCount = 260;
        const starGeo = new THREE.BufferGeometry();
        const starPos = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            starPos[i * 3] = (Math.random() - 0.5) * 320;
            starPos[i * 3 + 1] = 22 + Math.random() * 90;
            starPos[i * 3 + 2] = -90 - Math.random() * 120;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        const starField = new THREE.Points(
            starGeo,
            new THREE.PointsMaterial({ color: 0xe0f2fe, size: 1.1, transparent: true, opacity: 0.85, fog: false })
        );
        starField.visible = false;
        scene.add(starField);

        // Night Headlights
        const headlightsGroup = new THREE.Group();
        [-1.1, 1.1].forEach(x => {
            const spot = new THREE.SpotLight(0xe0f2fe, 3.4, 72, Math.PI / 5, 0.55, 1.1);
            spot.position.set(x, 0.75, -2.0);
            spot.target.position.set(x * 0.4, 0.0, -36);
            headlightsGroup.add(spot, spot.target);

            const beam = new THREE.Mesh(
                new THREE.ConeGeometry(3.4, 28, 20, 1, true),
                new THREE.MeshBasicMaterial({
                    color: 0xbae6fd,
                    transparent: true,
                    opacity: 0.06,
                    side: THREE.DoubleSide,
                    depthWrite: false
                })
            );
            beam.rotation.x = Math.PI / 2;
            beam.position.set(x, 0.62, -16);
            headlightsGroup.add(beam);
        });
        headlightsGroup.visible = false;
        scene.add(headlightsGroup);

        // =====================================================================
        // WINDING S-CURVE RACING WORLD
        // =====================================================================
        const worldGroup = new THREE.Group();
        scene.add(worldGroup);

        const asphaltTex = createAsphaltTexture();

        const groundMat = new THREE.MeshStandardMaterial({ color: 0x2a451c, roughness: 0.95 });
        const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(380, 260), groundMat);
        groundMesh.rotation.x = -Math.PI / 2;
        groundMesh.position.set(0, -0.15, -95);
        groundMesh.receiveShadow = true;
        worldGroup.add(groundMesh);

        const roadGeo = new THREE.PlaneGeometry(12.2, 210, 1, 80);
        const roadBaseX = new Float32Array(roadGeo.attributes.position.count);
        for (let i = 0; i < roadGeo.attributes.position.count; i++) {
            roadBaseX[i] = roadGeo.attributes.position.getX(i);
        }
        const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.68, metalness: 0.16 });
        const roadMesh = new THREE.Mesh(roadGeo, roadMat);
        roadMesh.rotation.x = -Math.PI / 2;
        roadMesh.position.set(0, -0.04, -92);
        roadMesh.receiveShadow = true;
        worldGroup.add(roadMesh);

        // Center lane dashes & roadside guard posts + glowing racing arches every 7th segment!
        const roadLines = [];
        const railMetalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
        const reflectorMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const archGlowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

        for (let i = 0; i < 28; i++) {
            const zPos = -i * 6.8 - 2;
            const lineGroup = new THREE.Group();
            lineGroup.position.z = zPos;

            [-5.8, 5.8].forEach(x => {
                const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.14), railMetalMat);
                post.position.set(x, 0.34, 0);
                const ref = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.09), reflectorMat);
                ref.position.set(x > 0 ? x - 0.06 : x + 0.06, 0.56, 0);
                lineGroup.add(post, ref);
            });

            // Sleek overhead racing gantry arch every 9th marker!
            if (i % 9 === 4) {
                const leftCol = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.28), railMetalMat);
                leftCol.position.set(-6.1, 3.1, 0);
                const rightCol = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.28), railMetalMat);
                rightCol.position.set(6.1, 3.1, 0);
                const topBeam = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.34, 0.34), railMetalMat);
                topBeam.position.set(0, 6.1, 0);
                const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.12, 0.38), archGlowMat);
                neonStrip.position.set(0, 5.9, 0);
                lineGroup.add(leftCol, rightCol, topBeam, neonStrip);
            }

            worldGroup.add(lineGroup);
            roadLines.push(lineGroup);
        }

        // Horizon Mountains
        const horizonGroup = new THREE.Group();
        const mountainMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92, flatShading: true });
        [[-72, -172, 46], [-28, -180, 58], [22, -176, 52], [66, -166, 44]].forEach(([x, z, h]) => {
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
            const zPos = -i * 6.4 - 4;
            const side = i % 2 === 0 ? -1 : 1;
            const xOffset = side * (9.0 + (i % 5) * 3.0);

            const itemGroup = new THREE.Group();
            itemGroup.position.set(xOffset, 0, zPos);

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

            const cityGroup = new THREE.Group();
            const bh = 12 + (i % 6) * 4.2;
            const bldg = new THREE.Mesh(new THREE.BoxGeometry(3.8, bh, 3.8), bldgMat);
            bldg.position.set(side * 2.8, bh / 2, 0);
            cityGroup.add(bldg);

            for (let wy = 2; wy < bh - 1.5; wy += 1.6) {
                const wStrip = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.34), winGlowMat);
                wStrip.position.set(side * 0.88, wy, 0);
                wStrip.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
                cityGroup.add(wStrip);
            }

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

        // =====================================================================
        // 3D AI TRAFFIC CARS (Weave & Overtake at High Speed!)
        // =====================================================================
        const trafficCars = [];
        const carColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xa855f7];
        const lanes = [-3.2, 0, 3.2];
        for (let i = 0; i < 4; i++) {
            const laneX = lanes[i % 3];
            const tCar = createTrafficCarMesh(carColors[i % carColors.length]);
            tCar.position.set(laneX, 0, -45 - i * 42);
            tCar.userData = {
                laneX,
                speedFactor: 0.32 + (i % 3) * 0.08, // Cruises slower than player so player overtakes!
                passed: false,
                nearMissed: false
            };
            worldGroup.add(tCar);
            trafficCars.push(tCar);
        }

        // =====================================================================
        // STAGE-CONTEXTUAL ROAD HAZARDS
        // =====================================================================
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

        for (let i = 0; i < 3; i++) {
            const laneX = i % 2 === 0 ? -3.1 : 3.1;
            const obsGroup = new THREE.Group();
            obsGroup.position.set(laneX, 0, -28 - i * 52);
            obsGroup.userData = { laneX, passed: false, nearMissed: false };

            const v1 = new THREE.Group();
            const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.76, 14), coneMat);
            cone.position.y = 0.38;
            const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.14, 14), stripeWhiteMat);
            ring.position.y = 0.48;
            const strip = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.44), ledBeaconMat);
            strip.position.y = 0.04;
            v1.add(cone, ring, strip);

            const v2 = new THREE.Group();
            const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), dirtRockMat);
            boulder.scale.set(1.45, 0.72, 1.15);
            boulder.position.y = 0.26;
            v2.add(boulder);
            v2.visible = false;

            const v3 = new THREE.Group();
            const bar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.62, 0.38), barrierRedMat);
            bar.position.y = 0.31;
            const barStripe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.63, 0.4), stripeWhiteMat);
            barStripe.position.y = 0.31;
            v3.add(bar, barStripe);
            v3.visible = false;

            const v4 = new THREE.Group();
            const puddle = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.03, 20), puddleMat);
            puddle.position.y = 0.015;
            const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.78, 12), coneMat);
            pylon.position.set(0.68, 0.39, 0);
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), ledBeaconMat);
            beacon.position.set(0.68, 0.84, 0);
            v4.add(puddle, pylon, beacon);
            v4.visible = false;

            obsGroup.add(v1, v2, v3, v4);
            obsGroup.userData.variants = { 1: v1, 2: v2, 3: v3, 4: v4 };

            worldGroup.add(obsGroup);
            obstacles.push(obsGroup);
        }

        // =====================================================================
        // 3D GLOWING NEON BOOST PADS (>>> on the Asphalt!)
        // =====================================================================
        const boostPads = [];
        const boostPadTex = createBoostPadTexture();
        const boostPadMat = new THREE.MeshBasicMaterial({
            map: boostPadTex,
            transparent: true,
            opacity: 0.92,
            depthWrite: false
        });
        for (let i = 0; i < 2; i++) {
            const laneX = i === 0 ? 0 : -3.1;
            const pad = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 5.2), boostPadMat);
            pad.rotation.x = -Math.PI / 2;
            pad.position.set(laneX, 0.01, -68 - i * 85);
            pad.userData = { laneX, triggered: false };
            worldGroup.add(pad);
            boostPads.push(pad);
        }

        // =====================================================================
        // 3D COLLECTIBLE POWER-UPS (Gold Coin, Blue Shield Orb, Green Repair Kit)
        // =====================================================================
        const pickups = [];
        const starMat = new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            emissive: 0xd97706,
            emissiveIntensity: 0.7,
            metalness: 0.7,
            roughness: 0.2
        });
        const shieldMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.85,
            metalness: 0.4,
            roughness: 0.15,
            transparent: true,
            opacity: 0.9
        });
        const repairMat = new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x059669,
            emissiveIntensity: 0.75,
            metalness: 0.5,
            roughness: 0.25
        });

        const pickupDefs = [
            { type: 'star', laneX: 3.1, z: -42 },
            { type: 'star', laneX: -3.1, z: -96 },
            { type: 'shield', laneX: 0, z: -125 },
            { type: 'repair', laneX: 0, z: -158 }
        ];
        pickupDefs.forEach(def => {
            const pGroup = new THREE.Group();
            pGroup.position.set(def.laneX, 0.7, def.z);
            pGroup.userData = { laneX: def.laneX, type: def.type, collected: false };

            if (def.type === 'repair') {
                const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.2), repairMat);
                const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 0.2), repairMat);
                const ring = new THREE.Mesh(
                    new THREE.TorusGeometry(0.45, 0.032, 8, 24),
                    new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
                );
                pGroup.add(box1, box2, ring);
            } else if (def.type === 'shield') {
                const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 1), shieldMat);
                const ring1 = new THREE.Mesh(
                    new THREE.TorusGeometry(0.52, 0.028, 8, 24),
                    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
                );
                const ring2 = ring1.clone();
                ring2.rotation.x = Math.PI / 2;
                pGroup.add(orb, ring1, ring2);
            } else {
                const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), starMat);
                const ring = new THREE.Mesh(
                    new THREE.TorusGeometry(0.48, 0.028, 8, 24),
                    new THREE.MeshBasicMaterial({ color: 0xfef08a })
                );
                ring.rotation.x = Math.PI / 2;
                pGroup.add(gem, ring);
            }

            worldGroup.add(pGroup);
            pickups.push(pGroup);
        });

        // =====================================================================
        // 3D CHECKERED FINISH LINE ARCH!
        // =====================================================================
        const finishArch = new THREE.Group();
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
        [-6.2, 6.2].forEach(x => {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 7.2, 0.55), pillarMat);
            col.position.set(x, 3.6, 0);
            const strip = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.0, 0.14), archGlowMat);
            strip.position.set(x, 3.5, 0.28);
            finishArch.add(col, strip);
        });
        const finishBanner = new THREE.Mesh(
            new THREE.BoxGeometry(13.0, 2.0, 0.4),
            new THREE.MeshBasicMaterial({ map: createCheckeredBannerTexture() })
        );
        finishBanner.position.set(0, 6.6, 0);
        finishArch.add(finishBanner);
        finishArch.visible = false;
        worldGroup.add(finishArch);

        // =====================================================================
        // HIGH-SPEED WARP STREAKS (SPEED LINES) & RAIN PARTICLES
        // =====================================================================
        const speedLineCount = 60;
        const speedLineGeo = new THREE.BufferGeometry();
        const speedLinePos = new Float32Array(speedLineCount * 6);
        for (let i = 0; i < speedLineCount; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const x = side * (2.6 + Math.random() * 5.5);
            const y = 0.6 + Math.random() * 3.8;
            const z = -Math.random() * 65;
            speedLinePos[i * 6] = x;
            speedLinePos[i * 6 + 1] = y;
            speedLinePos[i * 6 + 2] = z;
            speedLinePos[i * 6 + 3] = x;
            speedLinePos[i * 6 + 4] = y;
            speedLinePos[i * 6 + 5] = z + 3.8;
        }
        speedLineGeo.setAttribute('position', new THREE.BufferAttribute(speedLinePos, 3));
        const speedLineMat = new THREE.LineBasicMaterial({
            color: 0xbae6fd,
            transparent: true,
            opacity: 0
        });
        const speedLines = new THREE.LineSegments(speedLineGeo, speedLineMat);
        scene.add(speedLines);

        // Rain particles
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

        // Active Energy Shield Dome visual around the cabin when player picks up Blue Shield!
        const shieldAura = new THREE.Mesh(
            new THREE.SphereGeometry(2.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6),
            new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.12,
                wireframe: true
            })
        );
        shieldAura.position.set(0, 0.35, -0.4);
        shieldAura.visible = false;
        carInterior.add(shieldAura);

        // Seat Anchors
        const leftSeatAnchor = new THREE.Group();
        leftSeatAnchor.position.set(-0.78, 0.08, -0.15);
        leftSeatAnchor.scale.set(0.88, 0.88, 0.88);
        carInterior.add(leftSeatAnchor);

        const rightSeatAnchor = new THREE.Group();
        rightSeatAnchor.position.set(0.78, 0.08, -0.15);
        rightSeatAnchor.scale.set(0.88, 0.88, 0.88);
        carInterior.add(rightSeatAnchor);

        const laserBeam = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 0.02, 0.03),
            new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 })
        );
        laserBeam.position.set(0, 0.85, 0.05);
        laserBeam.visible = false;
        carInterior.add(laserBeam);

        // 3D Impact Spark Burst System
        const sparkCount = 56;
        const sparkGeo = new THREE.BufferGeometry();
        const sparkPos = new Float32Array(sparkCount * 3);
        const sparkVel = new Float32Array(sparkCount * 3);
        sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
        const sparkMat = new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.15, transparent: true, opacity: 0 });
        const sparkSystem = new THREE.Points(sparkGeo, sparkMat);
        sparkSystem.visible = false;
        scene.add(sparkSystem);

        let sparkLife = 0;

        function triggerImpactSparks(colorHex = 0xf97316) {
            sparkLife = 0.78;
            sparkMat.color.setHex(colorHex);
            sparkMat.opacity = 1;
            sparkSystem.visible = true;
            for (let i = 0; i < sparkCount; i++) {
                sparkPos[i * 3] = (Math.random() - 0.5) * 1.5;
                sparkPos[i * 3 + 1] = 0.35 + Math.random() * 0.5;
                sparkPos[i * 3 + 2] = -1.6 + Math.random() * 0.8;

                sparkVel[i * 3] = (Math.random() - 0.5) * 5.6;
                sparkVel[i * 3 + 1] = 2.4 + Math.random() * 4.0;
                sparkVel[i * 3 + 2] = 2.5 + Math.random() * 4.8;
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
                sparkVel[i * 3 + 1] -= 9.5 * dt;
            }
            sparkGeo.attributes.position.needsUpdate = true;
            if (sparkLife <= 0) sparkSystem.visible = false;
        }

        function updateSpeedLines(dt, speedRatio, turboActive) {
            const intensity = turboActive ? 0.75 : Math.max(0, (speedRatio - 0.62) * 1.2);
            speedLineMat.opacity = intensity;
            speedLineMat.color.setHex(turboActive ? 0x38bdf8 : 0xe2e8f0);
            if (intensity <= 0.01) return;

            const arr = speedLineGeo.attributes.position.array;
            const vz = (turboActive ? 145 : 85) * dt;
            for (let i = 0; i < speedLineCount; i++) {
                arr[i * 6 + 2] += vz;
                arr[i * 6 + 5] += vz;
                if (arr[i * 6 + 2] > 4) {
                    const zNew = -60 - Math.random() * 20;
                    arr[i * 6 + 2] = zNew;
                    arr[i * 6 + 5] = zNew + (turboActive ? 6.5 : 3.8);
                }
            }
            speedLineGeo.attributes.position.needsUpdate = true;
        }

        function setSkyTheme(topHex, horizonHex, sunHex, showStars) {
            const old = skyMat.map;
            skyMat.map = createSkyTexture(topHex, horizonHex);
            skyMat.needsUpdate = true;
            if (old) old.dispose();
            sunDiscMat.color.setHex(sunHex);
            starField.visible = showStars;
            archGlowMat.color.setHex(showStars ? 0xa855f7 : 0x22d3ee);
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
            trafficCars,
            obstacles,
            boostPads,
            pickups,
            finishArch,
            rainSystem,
            rainMat,
            sunLight,
            cabinRimLight,
            inspectionLight,
            headlightsGroup,
            groundMat,
            ambientStrips,
            ambientStripMat,
            shieldAura,
            steeringGroup,
            leftSeatAnchor,
            rightSeatAnchor,
            laserBeam,
            infotainment,
            triggerImpactSparks,
            updateImpactSparks,
            updateSpeedLines,
            setSkyTheme,
            setObstacleVariant,
            setRoofVisibility
        };
    }

    return { init };
})();
