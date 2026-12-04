/**
 * SEAT EVO PRO — Engineering Configuration, Certification Thresholds & Showroom Catalog
 * Defines realistic ISO 2631 vibration parameters, ECE R17 structural integrity rules,
 * stage environments, quizzes, drive modes, and the B2B/B2C 3D Seat Configurator catalog.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.CONFIG = {
    MAX_SPEED_UNITS: 0.92,
    TURBO_SPEED_MULTIPLIER: 1.42,
    KMH_FACTOR: 220,              // ~202 km/h top speed, ~287 km/h with NITRO!
    DISTANCE_RATE: 52,            // Thrilling arcade speed sensation
    ROAD_HALF_WIDTH: 4.2,
    USD_TO_TRY_RATE: 38.5,
    MAX_CRASHES: 5,               // 5 crashes = Game Over! Cannot unlock next seat!
    CLEAN_DODGE_POINTS: 30,
    NEAR_MISS_POINTS: 75,
    PICKUP_STAR_POINTS: 100,
    PICKUP_REPAIR_POINTS: 60,
    PICKUP_SHIELD_POINTS: 80,
    BOOST_PAD_POINTS: 50,
    CRASH_PENALTY_POINTS: 50
};

window.SeatEvo.DRIVE_MODES = {
    comfort: {
        id: 'comfort',
        label: 'COMFORT',
        ambientHex: 0x00d2ff,
        dampingBonus: 1.0,
        speedMultiplier: 1.0,
        bolsterGrip: 0.45,
        desc: 'Maksimum süspansiyon sönümleme ve dengeli yan destek.'
    },
    sport: {
        id: 'sport',
        label: 'SPORT',
        ambientHex: 0xf43f5e,
        dampingBonus: 1.18,
        speedMultiplier: 1.16,
        bolsterGrip: 1.0,
        desc: 'Aktif yan destek kilidi, sert viraj tepkisi ve yüksek hız limiti.'
    },
    eco: {
        id: 'eco',
        label: 'ECO',
        ambientHex: 0x10b981,
        dampingBonus: 0.92,
        speedMultiplier: 0.88,
        bolsterGrip: 0.35,
        desc: 'Optimize enerji tüketimi ve düşük termal güç profili.'
    }
};

window.SeatEvo.STAGES = {
    1: {
        id: 1,
        stepLabel: 'STEP 1 • REFERANS TESTİ',
        title: 'Wooden Stool (Tabure)',
        shortName: 'Ahşap Tabure',
        environmentName: 'Test Pisti — Bozuk Asfalt',
        shakeText: 'SARSINTI: KRİTİK',
        shakeColor: 'text-rose-400',
        targetDist: 450,
        parTimeSec: 18,
        skyTop: '#0b2265',
        skyHorizon: '#38bdf8',
        sunColor: 0xfef08a,
        missionText: 'Güneşli Kıyı Pisti: 5 çarpma olmadan trafiği solla ve 450m bitiş çizgisine ulaş!',
        aiBadge: 'POSTURE & ISO 2631',
        aiDefaultLog: '⚠️ <b>Referans Kabin Kamerası:</b> Sırt ve darbe koruması yok! 3 sert darbe karkası kırar, yüksek titreşim sürücüyü hızla yorar.',
        safety: 15,
        comfort: 10,
        baseRms: 8.4,
        dampingRatio: 0.08,
        shakeAmplitude: 0.044,
        tiltMultiplier: 0.21,
        // Real stakes & durability rules
        damagePerHit: 36,       // 3 hits -> breaks!
        fatiguePerHit: 24,
        fatigueRatePerSec: 3.4, // Rapid spinal fatigue at high speed
        skyColor: 0x1d4ed8,
        fogColor: 0x60a5fa,
        groundColor: 0x2a451c,
        ambientTempC: 22,
        hazardType: 'bumps',
        failMsgIntegrity: 'Ahşap tabure 3. darbede yapısal olarak kırıldı! ECE R17 darbe standardı sağlanamadı. Çelik karkas olmadan bu araç piste çıkamaz.',
        failMsgFatigue: 'ISO 2631 omurga titreşim yükü %100 sınırını aştı! Sürücü aşırı sarsıntı nedeniyle kontrolü kaybetti ve yarışı tamamlayamadı.',
        quiz: {
            q: "Referans testinde ahşap taburenin darbelere dayanamadığını ve omurga yorgunluğunu hızla artırdığını kanıtladık. Step 2'ye geçerken yapısal bütünlüğü hangi mühendislik sistemiyle sağlarız?",
            options: [
                {
                    text: 'A) Taburenin üstüne sadece ince kumaş kılıf geçirmek',
                    correct: false,
                    msg: '❌ Yanlış! Kumaş kaplama darbe enerjisini absorbe etmez ve kırılmayı önlemez.'
                },
                {
                    text: 'B) Boru Çelik Karkas + OSB 4-Köşe Vision QC & Yapısal Gerinim (SHM) Sensörleri',
                    correct: true,
                    msg: '✅ Doğru Mühendislik Kararı! Step 2: OSB Çelik Karkas ve 4-Köşe SHM sistemi yükleniyor...'
                },
                {
                    text: 'C) Tabure ayaklarını düşük yoğunluklu plastikten üretmek',
                    correct: false,
                    msg: '❌ Yanlış! Çarpışma anında plastik taşıyıcı iskelet kırılır.'
                }
            ]
        }
    },
    2: {
        id: 2,
        stepLabel: 'STEP 2 • OSB METAL TESİSİ',
        title: 'Bare Metal Frame',
        shortName: 'Çelik Karkas',
        environmentName: 'Dayanıklılık Parkuru — Toprak Yol',
        shakeText: 'SARSINTI: ORTA (SERT)',
        shakeColor: 'text-amber-400',
        targetDist: 560,
        parTimeSec: 21,
        skyTop: '#3b0764',
        skyHorizon: '#f97316',
        sunColor: 0xfb923c,
        missionText: 'Gün Batımı Kanyonu: Kayalardan ve trafikten sıyrıl, 560m bitiş kapısından geç!',
        aiBadge: 'OSB 4-CORNER SHM',
        aiDefaultLog: '✅ <b>OSB 4-Köşe Vision & SHM:</b> Çelik karkas darbelere çok daha dayanıklı (%68). Kaynak gerinim sensörleri aktif.',
        safety: 68,
        comfort: 28,
        baseRms: 4.7,
        dampingRatio: 0.35,
        shakeAmplitude: 0.024,
        tiltMultiplier: 0.10,
        damagePerHit: 20,       // 5 hits without SHM bleed
        fatiguePerHit: 16,
        fatigueRatePerSec: 1.9,
        skyColor: 0xb4692c,
        fogColor: 0xd99b66,
        groundColor: 0x452c1e,
        ambientTempC: 25,
        hazardType: 'rocks',
        failMsgIntegrity: 'Tekrarlı ağır kaya darbeleri ve kalibre edilmeyen SHM kaynak gerinimi çelik bağlantı toleransını aştı! Test başarısız.',
        failMsgFatigue: 'Çıplak metal iskelet yüksek frekanslı titreşimleri sönümleyemedi; sürücü yorgunluğu %100 sınırına ulaştı. Sünger izolasyonu şart!',
        quiz: {
            q: "OSB çelik iskelet kırılma riskini büyük ölçüde çözdü; ancak çıplak metal titreşimi doğrudan sürücüye iletip yorgunluğu artırıyor. Step 3'te (Akçalar Tesisi) bunu hangi sistemle çözeriz?",
            options: [
                {
                    text: 'A) Çok Yoğunluklu Poliüretan Sünger + Canlı Basınç Haritalama AI & Başlık OCR Doğrulama',
                    correct: true,
                    msg: '✅ Mükemmel! Step 3: Akçalar Visco-Elastik Sünger ve Basınç Haritalama AI devreye alınıyor...'
                },
                {
                    text: 'B) Metal karkası süngersiz bırakıp yalnızca mat siyah boya uygulamak',
                    correct: false,
                    msg: '❌ Yanlış! Boya titreşim sönümleme ve ergonomi sağlamaz.'
                },
                {
                    text: 'C) Ağırlık azaltmak için koltuk başlıklarını tamamen iptal etmek',
                    correct: false,
                    msg: '❌ Yanlış! Başlıklar arkadan çarpmalarda boyun (whiplash) koruması için zorunludur.'
                }
            ]
        }
    },
    3: {
        id: 3,
        stepLabel: 'STEP 3 • AKÇALAR TESİSİ',
        title: 'Foam Integration',
        shortName: 'Poliüretan Sünger',
        environmentName: 'Dağ Geçidi — Keskin Virajlar',
        shakeText: 'SARSINTI: DÜŞÜK (EMİLDİ)',
        shakeColor: 'text-sky-400',
        targetDist: 680,
        parTimeSec: 24,
        skyTop: '#0f172a',
        skyHorizon: '#3b82f6',
        sunColor: 0x93c5fd,
        missionText: 'Alacakaranlık Dağ Geçidi: Hızlı şikanlar ve trafikte Kıl Payı geçişlerle 680m tamamla!',
        aiBadge: 'FOAM & OCR AI',
        aiDefaultLog: '✅ <b>Akçalar Vision:</b> Başlık damga OCR doğrulandı <b>[%98.9]</b>. Poliüretan sünger titreşimin %76\'sını emiyor.',
        safety: 86,
        comfort: 84,
        baseRms: 1.85,
        dampingRatio: 0.76,
        shakeAmplitude: 0.010,
        tiltMultiplier: 0.045,
        damagePerHit: 14,
        fatiguePerHit: 10,
        fatigueRatePerSec: 0.65,
        skyColor: 0x1e3a5f,
        fogColor: 0x3b6998,
        groundColor: 0x1e293b,
        ambientTempC: 14,
        hazardType: 'chicanes',
        failMsgIntegrity: 'Dağ geçidinde aşırı sayıda bariyer çarpışması yaşandı! Sünger darbe emilimi sınırını aştı.',
        failMsgFatigue: 'Tekrarlı şikan çarpışmaları sürücü yorgunluk eşiğine ulaştı. Daha temiz bir viraj çizgisiyle tekrar deneyin!',
        quiz: {
            q: "Akçalar poliüretan sünger yorgunluğu büyük ölçüde düşürdü ve yan destek sağladı. Final etabı olan yağışlı soğuk gece sürüşünde (Step 4) sürücüyü zirvede koruyacak premium sistem hangisidir?",
            options: [
                {
                    text: 'A) Süngeri kaplamasız bırakıp yalnızca manuel koltuk ayarı kullanmak',
                    correct: false,
                    msg: '❌ Yanlış! Premium güvenlik ve konfor için aktif sensör füzyonu gerekir.'
                },
                {
                    text: 'B) Perforasyonlu Nappa Deri + Otonom Kabin AI (Aktif Pnömatik Yan Destek, 37°C Termal & Adaptif Ambiyans)',
                    correct: true,
                    msg: '✅ Zirve Karar! Step 4: Otonom VIP Akıllı Kabin ve Gece Fırtınası Sertifikasyonu başlıyor...'
                }
            ]
        }
    },
    4: {
        id: 4,
        stepLabel: 'STEP 4 • OTONOM VIP KABİN',
        title: 'Premium Finish',
        shortName: 'VIP Akıllı Kabin',
        environmentName: 'Gece Otoyolu — Dinamik Hava',
        shakeText: 'SARSINTI: MİNİMUM (VIP)',
        shakeColor: 'text-emerald-400',
        targetDist: 820,
        parTimeSec: 27,
        skyTop: '#020617',
        skyHorizon: '#311042',
        sunColor: 0xe0f2fe,
        missionText: 'Final — Neon Gece Otoyolu: Fırtına ve yoğun gece trafiğinde Nitro ile 820m şampiyonluğu kazan!',
        aiBadge: 'AUTONOMOUS CABIN AI',
        aiDefaultLog: '🤖 <b>Otonom Kabin AI:</b> Dış sıcaklık (18°C), yağış ve G-kuvveti izleniyor. VIP aktif izolasyon yorgunluğu aktif olarak düşürür!',
        safety: 99,
        comfort: 100,
        baseRms: 0.62,
        dampingRatio: 0.93,
        shakeAmplitude: 0.0032,
        tiltMultiplier: 0.015,
        damagePerHit: 10,
        fatiguePerHit: 6,
        fatigueRatePerSec: -0.6, // Actually RECOVERS fatigue thanks to VIP ergonomics & thermal!
        skyColor: 0x030712,
        fogColor: 0x091124,
        groundColor: 0x050914,
        ambientTempC: 18,
        hazardType: 'night_highway',
        failMsgIntegrity: 'Gece otoyolunda çok fazla çalışma alanı engeline çarpıldı! Aktif koruma sınırına ulaşıldı.',
        failMsgFatigue: 'Sürücü yorgunluğu sınırı aşıldı. Engellerden kaçınarak sürüşü tamamlayın.',
        quiz: {
            q: 'Tebrikler! Tüm zorlu parkurları yapısal bütünlüğü koruyarak geçtin ve ECE R17 + ISO 2631 OEM Sertifikasyonunu tamamladın. Final Mühendislik Sertifikanı oluşturmaya hazır mısın?',
            options: [
                {
                    text: '🏆 OEM Sertifikasını & Mühendislik Raporunu Oluştur (+250 Final Puanı)',
                    correct: true,
                    msg: '🎉 Tebrikler Başmühendis! OEM sertifikanız ve karşılaştırmalı telemetri raporunuz hazırlanıyor...'
                }
            ]
        }
    }
};

// =============================================================================
// 3D SEAT CONFIGURATOR & B2B OEM SALES CATALOG
// =============================================================================
window.SeatEvo.SHOWROOM_CATALOG = {
    tiers: [
        {
            id: 'steel',
            stageNum: 2,
            name: 'OSB Pro-Steel Frame',
            subtitle: 'Ticari & Filo Taban Karkas',
            basePriceUsd: 390,
            weightKg: 11.4,
            warrantyYears: 5,
            isoRms: '4.7 m/s²',
            eceRating: 'ECE R17 Standart',
            dampingPct: 35,
            roiNote: 'Yüksek dayanımlı boru çelik şasi; OEM üst yapı entegrasyonu için ideal.'
        },
        {
            id: 'foam',
            stageNum: 3,
            name: 'Akçalar Ergo-Foam Series',
            subtitle: 'Binek & Uzun Yol Konfor Serisi',
            basePriceUsd: 890,
            weightKg: 15.8,
            warrantyYears: 7,
            isoRms: '1.85 m/s²',
            eceRating: 'ECE R17+ Gelişmiş',
            dampingPct: 76,
            roiNote: 'Çok yoğunluklu PU sünger ile sürücü yorgunluğunu %76 azaltır.'
        },
        {
            id: 'vip',
            stageNum: 4,
            name: 'Seat Evo Executive VIP AI',
            subtitle: 'Amiral Gemisi Otonom Akıllı Koltuk',
            basePriceUsd: 1650,
            weightKg: 19.2,
            warrantyYears: 10,
            isoRms: '0.62 m/s²',
            eceRating: 'ECE R17 / EuroNCAP 5★',
            dampingPct: 93,
            roiNote: 'Nappa deri, otonom 37°C termal, aktif pnömatik bolster ve biyometrik izleme.'
        }
    ],
    upholsteries: [
        { id: 'obsidian', name: 'Obsidyen Nappa', hex: '#181e2c', bolsterHex: '#22293b', roughness: 0.34, priceUsd: 0 },
        { id: 'cognac', name: 'Konyak Taba Deri', hex: '#7c3f1d', bolsterHex: '#643014', roughness: 0.38, priceUsd: 180 },
        { id: 'crimson', name: 'Bordo Alcantara', hex: '#6e1629', bolsterHex: '#50101e', roughness: 0.58, priceUsd: 220 },
        { id: 'ivory', name: 'Krem Lüks Deri', hex: '#cfc5b4', bolsterHex: '#b8ad9b', roughness: 0.35, priceUsd: 210 },
        { id: 'navy', name: 'Gece Lacivert Vegan', hex: '#172a4f', bolsterHex: '#10203d', roughness: 0.42, priceUsd: 150 }
    ],
    stitchings: [
        { id: 'cyan', name: 'Neon Cyan', css: 'rgba(34, 211, 238, 0.55)', hex: 0x00d2ff },
        { id: 'crimson', name: 'Kızıl Sport', css: 'rgba(244, 63, 94, 0.65)', hex: 0xf43f5e },
        { id: 'gold', name: 'Altın Lüks', css: 'rgba(245, 158, 11, 0.65)', hex: 0xf59e0b },
        { id: 'emerald', name: 'Zümrüt Eco', css: 'rgba(16, 185, 129, 0.6)', hex: 0x10b981 },
        { id: 'white', name: 'Saf Beyaz', css: 'rgba(248, 250, 252, 0.6)', hex: 0xe2e8f0 }
    ],
    addons: [
        {
            id: 'thermal',
            name: '37°C Çift Bölgeli Karbon Isıtma',
            icon: '🔥',
            priceUsd: 240,
            weightKg: 1.2,
            defaultOn: true,
            desc: 'Otonom kabin sıcaklığına göre otomatik devreye giren hızlı ısıtma.'
        },
        {
            id: 'bolster',
            name: 'Aktif Pnömatik Yan Destek (Bolster)',
            icon: '💨',
            priceUsd: 420,
            weightKg: 2.1,
            defaultOn: true,
            desc: 'Viraj G-kuvvetinde yan kanatları fiziksel olarak daraltır.'
        },
        {
            id: 'shm',
            name: 'OSB 4-Köşe Vision & SHM Sensör Kiti',
            icon: '👁️',
            priceUsd: 310,
            weightKg: 0.6,
            defaultOn: true,
            desc: 'Kaynak bütünlüğünü ve yapısal gerinimi gerçek zamanlı izler.'
        },
        {
            id: 'massage',
            name: 'Biyometrik Yorgunluk AI & Masaj',
            icon: '💆',
            priceUsd: 540,
            weightKg: 1.8,
            defaultOn: false,
            desc: 'Uzun yol sürüşünde sürücü omurga yorgunluğunu aktif olarak azaltır.'
        },
        {
            id: 'airbag',
            name: 'ECE R17+ Yan Hava Yastığı Güçlendirme',
            icon: '🛡️',
            priceUsd: 290,
            weightKg: 1.5,
            defaultOn: false,
            desc: 'Çarpışma testinde darbe hasarını %30 oranında azaltır.'
        }
    ],
    volumeDiscounts: [
        { minQty: 1, pct: 0, label: 'Perakende / Prototip' },
        { minQty: 10, pct: 8, label: 'Küçük Filo (%8 İndirim)' },
        { minQty: 100, pct: 15, label: 'Kurumsal Filo (%15 İndirim)' },
        { minQty: 500, pct: 22, label: 'OEM Seri Üretim (%22 İndirim)' },
        { minQty: 2000, pct: 28, label: 'Global OEM Kontrat (%28 İndirim)' }
    ]
};
