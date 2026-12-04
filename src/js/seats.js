/**
 * SEAT EVO PRO — High-Detail 4-Stage 3D Seat Builder, X-Ray Thermal Layer & Active Bolsters
 * Builds driver and passenger seats with procedural textures, SHM weld sensors,
 * pressure-reactive PU foam bolsters, quilted Nappa leather, and physical bolster actuation.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.SeatFactory = (function () {
    // Procedural textures
    function createWoodTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#9a6332';
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = '#5c3a1b';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 42; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * 6.2);
            ctx.bezierCurveTo(85, i * 6.2 + 7, 170, i * 6.2 - 7, 256, i * 6.2);
            ctx.stroke();
        }
        return new THREE.CanvasTexture(c);
    }

    function createPerforatedMetalTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 512;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, 256, 512);
        // Subtle brushed metal lines
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        for (let i = 0; i < 160; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * 3.2);
            ctx.lineTo(256, i * 3.2);
            ctx.stroke();
        }
        ctx.fillStyle = '#0f172a';
        for (let y = 36; y < 465; y += 54) {
            ctx.beginPath();
            ctx.roundRect(42, y, 66, 30, 10);
            ctx.roundRect(148, y, 66, 30, 10);
            ctx.fill();
        }
        return new THREE.CanvasTexture(c);
    }

    function createQuiltedNappaTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#151923';
        ctx.fillRect(0, 0, 256, 256);

        // Diamond quilted stitching
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1.5;
        const step = 32;
        for (let i = -256; i < 512; i += step) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i + 256, 256);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(i, 256);
            ctx.lineTo(i + 256, 0);
            ctx.stroke();
        }

        // Perforation micro-dots
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        for (let x = 8; x < 256; x += 16) {
            for (let y = 8; y < 256; y += 16) {
                ctx.beginPath();
                ctx.arc(x, y, 1.3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 2);
        return tex;
    }

    function createFoamTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#eab308';
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 4500; i++) {
            const shade = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(120,65,5,0.14)';
            ctx.fillStyle = shade;
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    function createCurvedBolsterGeo(height, radius) {
        const shape = new THREE.Shape();
        shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
        return new THREE.ExtrudeGeometry(shape, {
            depth: height,
            bevelEnabled: true,
            bevelSegments: 5,
            steps: 1,
            bevelSize: 0.028,
            bevelThickness: 0.036
        });
    }

    function createSeatSystem() {
        const woodTex = createWoodTexture();
        const perfMetalTex = createPerforatedMetalTexture();
        const nappaTex = createQuiltedNappaTexture();
        const foamTex = createFoamTexture();

        const sharedRefs = {
            weldOkMat: new THREE.MeshBasicMaterial({ color: 0x10b981 }),
            weldNokMat: new THREE.MeshBasicMaterial({ color: 0xf43f5e }),
            heatCoilMat: new THREE.MeshBasicMaterial({ color: 0x3b1212 }),
            vipPipingMat: new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }),
            nokCornerSphere: null,
            stage3Bolsters: { left: null, right: null },
            stage4Bolsters: {
                driverLeft: null,
                driverRight: null,
                passLeft: null,
                passRight: null
            },
            xrayMaterials: [], // Outer shell materials made semi-transparent during X-Ray
            xrayOnlyMeshes: [] // Internal wireframe / thermal coils amplified during X-Ray
        };

        function registerShellMaterial(mat) {
            mat.userData.origTransparent = mat.transparent;
            mat.userData.origOpacity = mat.opacity;
            mat.userData.origWireframe = mat.wireframe;
            sharedRefs.xrayMaterials.push(mat);
            return mat;
        }

        function buildSeatForStage(stageNum, isDriverSeat) {
            const group = new THREE.Group();

            // =================================================================
            // STAGE 1: WOODEN STOOL (Reference Benchmark)
            // =================================================================
            if (stageNum === 1) {
                const woodMat = registerShellMaterial(
                    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.76, metalness: 0.05 })
                );
                const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.35 });

                const seatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 32), woodMat);
                seatTop.position.y = 0.88;
                seatTop.castShadow = true;
                group.add(seatTop);

                const ironRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 12, 32), darkIronMat);
                ironRing.rotation.x = Math.PI / 2;
                ironRing.position.y = 0.88;
                group.add(ironRing);

                [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].forEach(([x, z]) => {
                    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.034, 0.88, 16), woodMat);
                    leg.position.set(x, 0.44, z);
                    leg.rotation.z = x * -0.14;
                    leg.rotation.x = z * 0.14;
                    leg.castShadow = true;
                    group.add(leg);
                });

                [0, Math.PI / 2].forEach(rot => {
                    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.6, 12), woodMat);
                    rung.rotation.z = Math.PI / 2;
                    rung.rotation.y = rot;
                    rung.position.y = 0.42;
                    group.add(rung);
                });

                // X-Ray structural warning ring
                const stressRing = new THREE.Mesh(
                    new THREE.TorusGeometry(0.36, 0.014, 8, 28),
                    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 })
                );
                stressRing.rotation.x = Math.PI / 2;
                stressRing.position.y = 0.94;
                stressRing.visible = false;
                group.add(stressRing);
                sharedRefs.xrayOnlyMeshes.push(stressRing);
            }

            // =================================================================
            // STAGE 2: OSB BARE METAL FRAME + 4-CORNER SHM SENSORS
            // =================================================================
            if (stageNum === 2) {
                const brushedSteel = registerShellMaterial(
                    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
                );
                const perfSteel = registerShellMaterial(
                    new THREE.MeshStandardMaterial({ map: perfMetalTex, metalness: 0.85, roughness: 0.24 })
                );
                const darkFrame = registerShellMaterial(
                    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 })
                );

                // Floor slide rails
                [-0.28, 0.28].forEach(x => {
                    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.78), darkFrame);
                    rail.position.set(x, 0.05, 0.0);
                    group.add(rail);
                });

                const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.65), darkFrame);
                base.position.y = 0.16;
                base.castShadow = true;
                group.add(base);

                // Side frames, tubular uprights & recliner hinge drums
                [-0.35, 0.35].forEach(x => {
                    const sidePlate = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.9, 0.22), perfSteel);
                    sidePlate.position.set(x, 0.68, 0.08);
                    sidePlate.rotation.x = 0.12;
                    sidePlate.castShadow = true;

                    const outerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.98, 20), brushedSteel);
                    outerTube.position.set(x * 1.04, 0.72, 0.16);
                    outerTube.rotation.x = 0.12;

                    const hingeDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), brushedSteel);
                    hingeDrum.rotation.z = Math.PI / 2;
                    hingeDrum.position.set(x * 1.08, 0.28, 0.16);

                    group.add(sidePlate, outerTube, hingeDrum);
                });

                [0.4, 0.62, 0.84, 1.05].forEach((y, i) => {
                    const crossPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.035), perfSteel);
                    crossPlate.position.set(0, y, 0.12 + i * 0.028);
                    group.add(crossPlate);
                });

                const topBridge = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.16), brushedSteel);
                topBridge.position.set(0, 1.18, 0.21);
                group.add(topBridge);

                [-0.14, 0.14].forEach(x => {
                    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 16), brushedSteel);
                    post.position.set(x, 1.35, 0.22);
                    group.add(post);
                });
                [1.34, 1.5].forEach(y => {
                    const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.34, 16), brushedSteel);
                    hBar.rotation.z = Math.PI / 2;
                    hBar.position.set(0, y, 0.22);
                    group.add(hBar);
                });

                // 4-Corner SHM / Vision Weld Nodes
                const cornerCoords = [
                    [-0.36, 1.12, 0.22],
                    [0.36, 1.12, 0.22],
                    [-0.36, 0.52, 0.14],
                    [0.36, 0.52, 0.14]
                ];
                cornerCoords.forEach(([cx, cy, cz], idx) => {
                    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), sharedRefs.weldOkMat);
                    sp.position.set(cx, cy, cz);
                    const ring = new THREE.Mesh(
                        new THREE.TorusGeometry(0.072, 0.008, 8, 24),
                        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
                    );
                    ring.position.set(cx, cy, cz);
                    group.add(sp, ring);
                    if (isDriverSeat && idx === 3) sharedRefs.nokCornerSphere = sp;
                });
            }

            // =================================================================
            // STAGE 3: AKÇALAR POLYURETHANE FOAM + PRESSURE BOLSTERS
            // =================================================================
            if (stageNum === 3) {
                const yellowFoam = registerShellMaterial(
                    new THREE.MeshStandardMaterial({ map: foamTex, color: 0xfacc15, roughness: 0.72, metalness: 0.04 })
                );
                const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 });

                const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.68), yellowFoam);
                seatCushion.position.set(0, 0.26, 0);
                seatCushion.castShadow = true;
                group.add(seatCushion);

                const backCore = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.88, 0.22), yellowFoam);
                backCore.position.set(0, 0.78, 0.11);
                backCore.rotation.x = 0.1;
                backCore.castShadow = true;
                group.add(backCore);

                const bolsterGeo = createCurvedBolsterGeo(0.84, 0.088);
                [-0.35, 0.35].forEach((x, idx) => {
                    const bolsterMat = registerShellMaterial(
                        new THREE.MeshStandardMaterial({ map: foamTex, color: 0xfacc15, roughness: 0.68, metalness: 0.04 })
                    );
                    const bolster = new THREE.Mesh(bolsterGeo, bolsterMat);
                    bolster.rotation.x = Math.PI / 2 + 0.1;
                    bolster.position.set(x, 1.18, 0.16);
                    bolster.castShadow = true;
                    group.add(bolster);

                    if (isDriverSeat && idx === 0) sharedRefs.stage3Bolsters.left = bolster;
                    if (isDriverSeat && idx === 1) sharedRefs.stage3Bolsters.right = bolster;

                    const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.14), chromeMat);
                    lockPlate.position.set(x * 1.08, 0.56, 0.15);
                    lockPlate.rotation.x = 0.1;
                    group.add(lockPlate);
                });

                const headGeo = createCurvedBolsterGeo(0.42, 0.105);
                const headrest = new THREE.Mesh(headGeo, yellowFoam);
                headrest.rotation.y = Math.PI / 2;
                headrest.position.set(-0.21, 1.36, 0.2);
                group.add(headrest);

                // Internal steel skeleton visible in X-Ray mode!
                const innerSkeleton = new THREE.Mesh(
                    new THREE.BoxGeometry(0.54, 0.78, 0.08),
                    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
                );
                innerSkeleton.position.set(0, 0.78, 0.11);
                innerSkeleton.rotation.x = 0.1;
                innerSkeleton.visible = false;
                group.add(innerSkeleton);
                sharedRefs.xrayOnlyMeshes.push(innerSkeleton);
            }

            // =================================================================
            // STAGE 4: AUTONOMOUS VIP SMART CABIN (Quilted Nappa + Active Bolsters + Thermal Coils)
            // =================================================================
            if (stageNum === 4) {
                const nappaLeather = registerShellMaterial(
                    new THREE.MeshStandardMaterial({
                        map: nappaTex,
                        color: 0x1e2433,
                        roughness: 0.34,
                        metalness: 0.22
                    })
                );
                const bolsterLeather = registerShellMaterial(
                    new THREE.MeshStandardMaterial({
                        color: 0x1b202d,
                        roughness: 0.38,
                        metalness: 0.18
                    })
                );

                // Seat base + thigh bolster wings
                const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.24, 0.72), nappaLeather);
                seatBase.position.set(0, 0.26, 0);
                seatBase.castShadow = true;
                group.add(seatBase);

                // Backrest core
                const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.24), nappaLeather);
                backrest.position.set(0, 0.8, 0.11);
                backrest.rotation.x = 0.1;
                backrest.castShadow = true;
                group.add(backrest);

                // Active Pneumatic Bolster Pivots (physically squeeze inward in Sport/Cornering/Autonomous!)
                const bolsterGeo = createCurvedBolsterGeo(0.86, 0.092);
                [-0.36, 0.36].forEach((x, idx) => {
                    const pivot = new THREE.Group();
                    pivot.position.set(x, 1.2, 0.16);
                    pivot.userData.baseX = x;

                    const wing = new THREE.Mesh(bolsterGeo, bolsterLeather);
                    wing.rotation.x = Math.PI / 2 + 0.1;
                    wing.castShadow = true;
                    pivot.add(wing);

                    // Ambient LED Accent Piping along outer shoulder contour
                    const piping = new THREE.Mesh(
                        new THREE.BoxGeometry(0.018, 0.74, 0.02),
                        sharedRefs.vipPipingMat
                    );
                    piping.position.set(x > 0 ? 0.06 : -0.06, -0.4, 0.06);
                    piping.rotation.x = 0.1;
                    pivot.add(piping);

                    group.add(pivot);

                    if (isDriverSeat) {
                        if (idx === 0) sharedRefs.stage4Bolsters.driverLeft = pivot;
                        if (idx === 1) sharedRefs.stage4Bolsters.driverRight = pivot;
                    } else {
                        if (idx === 0) sharedRefs.stage4Bolsters.passLeft = pivot;
                        if (idx === 1) sharedRefs.stage4Bolsters.passRight = pivot;
                    }
                });

                // Carbon-Fiber Thermal Heating Coils (on FRONT seating surface + internal X-Ray glow!)
                // Placed properly inside the seating surface (front face at z ~ -0.015) and seat cushion top (y ~ 0.385)
                [0.52, 0.64, 0.76, 0.88].forEach((y, idx) => {
                    const frontCoil = new THREE.Mesh(
                        new THREE.BoxGeometry(0.44, 0.022, 0.022),
                        sharedRefs.heatCoilMat
                    );
                    frontCoil.position.set(0, y, -0.018 + idx * 0.011);
                    group.add(frontCoil);
                });

                // Cushion thermal heating grid (top of cushion where driver sits)
                [-0.14, 0, 0.14].forEach(z => {
                    const cushionCoil = new THREE.Mesh(
                        new THREE.BoxGeometry(0.46, 0.016, 0.025),
                        sharedRefs.heatCoilMat
                    );
                    cushionCoil.position.set(0, 0.385, z);
                    group.add(cushionCoil);
                });

                // Rear subtle thermal indicator bar (clean telemetry LED strip on back shell — logically designed as status LED, not heater!)
                const rearStatusBar = new THREE.Mesh(
                    new THREE.BoxGeometry(0.38, 0.02, 0.016),
                    sharedRefs.vipPipingMat
                );
                rearStatusBar.position.set(0, 1.08, 0.255);
                group.add(rearStatusBar);

                // Sculpted VIP Headrest
                const headGeo = createCurvedBolsterGeo(0.46, 0.112);
                const headrest = new THREE.Mesh(headGeo, nappaLeather);
                headrest.rotation.y = Math.PI / 2;
                headrest.position.set(-0.23, 1.39, 0.21);
                headrest.castShadow = true;
                group.add(headrest);

                // X-Ray Internal Pneumatic Bladder & Wireframe Core
                const xrayCore = new THREE.Mesh(
                    new THREE.BoxGeometry(0.56, 0.82, 0.12),
                    new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true })
                );
                xrayCore.position.set(0, 0.8, 0.11);
                xrayCore.rotation.x = 0.1;
                xrayCore.visible = false;
                group.add(xrayCore);
                sharedRefs.xrayOnlyMeshes.push(xrayCore);
            }

            return group;
        }

        function setXRayMode(enabled) {
            sharedRefs.xrayMaterials.forEach(mat => {
                if (enabled) {
                    mat.transparent = true;
                    mat.opacity = 0.26;
                } else {
                    mat.transparent = mat.userData.origTransparent;
                    mat.opacity = mat.userData.origOpacity;
                }
                mat.needsUpdate = true;
            });
            sharedRefs.xrayOnlyMeshes.forEach(mesh => {
                mesh.visible = enabled;
            });
        }

        return {
            buildSeatForStage,
            setXRayMode,
            refs: sharedRefs
        };
    }

    return { createSeatSystem };
})();
