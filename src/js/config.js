/**
 * SEAT EVO PRO — Engineering Configuration, Stage Specifications & Knowledge Constants
 * Defines realistic ISO 2631 vibration parameters, stage environments, quizzes, and drive modes.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.CONFIG = {
    MAX_SPEED_UNITS: 0.78,       // Internal max speed scale
    KMH_FACTOR: 185,             // Converts internal speed to km/h (~144 km/h max)
    DISTANCE_RATE: 34,           // Meters per second at full speed
    ROAD_HALF_WIDTH: 4.1,        // Safe lane half-width before shoulder rumble
    FREE_DRIVE_UNLOCK_AFTER_FINAL: true
};

window.SeatEvo.DRIVE_MODES = {
    comfort: {
        id: "comfort",
        label: "COMFORT",
        ambientHex: 0x00d2ff,
        dampingBonus: 1.0,
        speedMultiplier: 1.0,
        bolsterGrip: 0.45,
        desc: "Maksimum süspansiyon sönümleme ve dengeli yan destek."
    },
    sport: {
        id: "sport",
        label: "SPORT",
        ambientHex: 0xf43f5e,
        dampingBonus: 1.18,
        speedMultiplier: 1.16,
        bolsterGrip: 1.0,
        desc: "Aktif yan destek kilidi, sert viraj tepkisi ve yüksek hız limiti."
    },
    eco: {
        id: "eco",
        label: "ECO",
        ambientHex: 0x10b981,
        dampingBonus: 0.92,
        speedMultiplier: 0.88,
        bolsterGrip: 0.35,
        desc: "Optimize enerji tüketimi ve düşük termal güç profili."
    }
};

window.SeatEvo.STAGES = {
    1: {
        id: 1,
        stepLabel: "STEP 1 • REFERANS TESTİ",
        title: "Wooden Stool (Tabure)",
        shortName: "Ahşap Tabure",
        environmentName: "Test Pisti — Bozuk Asfalt",
        shakeText: "SARSINTI: KRİTİK",
        shakeColor: "text-rose-400",
        targetDist: 140,
        missionText: "Referans ölçüm: Kıvrılan test pistinde W ve A/D ile şeritte kal, 140m boyunca taburenin yüksek titreşimini gözlemle!",
        aiBadge: "POSTURE & ISO 2631",
        aiDefaultLog: "⚠️ <b>Referans Kabin Kamerası:</b> Sırt ve yan destek bulunmuyor! ISO 2631 titreşim değeri <b>sağlık sınırının üzerinde</b>.",
        safety: 15,
        comfort: 10,
        baseRms: 8.4,           // m/s^2 at full speed (very harsh!)
        dampingRatio: 0.08,     // Nearly zero isolation
        shakeAmplitude: 0.044,
        tiltMultiplier: 0.21,
        skyColor: 0x1d4ed8,
        fogColor: 0x60a5fa,
        groundColor: 0x2a451c,
        ambientTempC: 22,
        hazardType: "bumps",
        quiz: {
            q: "Referans testinde ahşap taburenin yüksek ISO 2631 titreşim ürettiğini ve yan destek sağlamadığını ölçtük. Step 2'ye geçerken yapısal dayanımı ve hatasız üretimi hangi mühendislik yaklaşımıyla sağlarız?",
            options: [
                {
                    text: "A) Taburenin üstüne sadece ince kumaş kılıf geçirmek",
                    correct: false,
                    msg: "❌ Yanlış! Kumaş kaplama darbe enerjisini absorbe etmez ve yapısal koruma sağlamaz."
                },
                {
                    text: "B) Boru Çelik Karkas + OSB 4-Köşe Vision QC & Yapısal Gerinim (SHM) Sensörleri",
                    correct: true,
                    msg: "✅ Doğru Mühendislik Kararı! Step 2: OSB Çelik Karkas ve 4-Köşe SHM sistemi yükleniyor..."
                },
                {
                    text: "C) Tabure ayaklarını düşük yoğunluklu plastikten üretmek",
                    correct: false,
                    msg: "❌ Yanlış! Çarpışma anında plastik taşıyıcı iskelet kırılır."
                }
            ]
        }
    },
    2: {
        id: 2,
        stepLabel: "STEP 2 • OSB METAL TESİSİ",
        title: "Bare Metal Frame",
        shortName: "Çelik Karkas",
        environmentName: "Dayanıklılık Parkuru — Toprak Yol",
        shakeText: "SARSINTI: ORTA (SERT)",
        shakeColor: "text-amber-400",
        targetDist: 165,
        missionText: "OSB Vision onaylı çelik karkası toprak parkurda 165m test et! Sert darbede SHM gerinim alarmı verirse [R] ile gergi kalibrasyonu yap.",
        aiBadge: "OSB 4-CORNER SHM",
        aiDefaultLog: "✅ <b>OSB 4-Köşe Vision & SHM:</b> Fabrika kaynak noktaları <b>[OK: %99.5]</b> doğrulandı. Canlı piezo gerinim sensörleri aktif.",
        safety: 68,
        comfort: 28,
        baseRms: 4.7,
        dampingRatio: 0.35,
        shakeAmplitude: 0.024,
        tiltMultiplier: 0.10,
        skyColor: 0xb4692c,
        fogColor: 0xd99b66,
        groundColor: 0x452c1e,
        ambientTempC: 25,
        hazardType: "rocks",
        quiz: {
            q: "OSB çelik iskelet yapısal güvenliği %68'e çıkardı; ancak çıplak metal yüksek frekanslı titreşimleri sürücüye iletiyor. Step 3'te (Akçalar Tesisi) hem titreşimi sönümlemek hem de viraj yanal kuvvetlerini yönetmek için ne eklemeliyiz?",
            options: [
                {
                    text: "A) Çok Yoğunluklu Poliüretan Sünger + Canlı Basınç Haritalama AI & Başlık OCR Damga Doğrulama",
                    correct: true,
                    msg: "✅ Mükemmel! Step 3: Akçalar Visco-Elastik Sünger ve Basınç Haritalama AI devreye alınıyor..."
                },
                {
                    text: "B) Metal karkası süngersiz bırakıp yalnızca mat siyah boya uygulamak",
                    correct: false,
                    msg: "❌ Yanlış! Boya titreşim sönümleme ve ergonomi sağlamaz."
                },
                {
                    text: "C) Ağırlık azaltmak için koltuk başlıklarını tamamen iptal etmek",
                    correct: false,
                    msg: "❌ Yanlış! Başlıklar arkadan çarpmalarda boyun (whiplash) koruması için zorunludur."
                }
            ]
        }
    },
    3: {
        id: 3,
        stepLabel: "STEP 3 • AKÇALAR TESİSİ",
        title: "Foam Integration",
        shortName: "Poliüretan Sünger",
        environmentName: "Dağ Geçidi — Keskin Virajlar",
        shakeText: "SARSINTI: DÜŞÜK (EMİLDİ)",
        shakeColor: "text-sky-400",
        targetDist: 190,
        missionText: "Dağ geçidi virajlarında 190m ilerle! Viraj yanal G-kuvvetiyle yan desteklerdeki (bolster) canlı kPa basınç haritasını izle!",
        aiBadge: "FOAM & OCR AI",
        aiDefaultLog: "✅ <b>Akçalar Vision:</b> Başlık demiri damga OCR doğrulandı <b>[%98.9]</b>. Poliüretan sünger titreşimin %77'sini emiyor.",
        safety: 86,
        comfort: 84,
        baseRms: 1.85,
        dampingRatio: 0.76,
        shakeAmplitude: 0.010,
        tiltMultiplier: 0.045,
        skyColor: 0x1e3a5f,
        fogColor: 0x3b6998,
        groundColor: 0x1e293b,
        ambientTempC: 14,
        hazardType: "chicanes",
        quiz: {
            q: "Akçalar poliüretan sünger titreşimi büyük ölçüde sönümledi ve yan destek sağladı. Final etabı olan yağışlı soğuk gece sürüşünde (Step 4) sürücü müdahalesine gerek kalmadan kabini optimize edecek sistem hangisidir?",
            options: [
                {
                    text: "A) Süngeri kaplamasız bırakıp yalnızca manuel koltuk ayarı kullanmak",
                    correct: false,
                    msg: "❌ Yanlış! Premium güvenlik ve konfor için aktif sensör füzyonu gerekir."
                },
                {
                    text: "B) Perforasyonlu Nappa Deri + Otonom Kabin AI (Aktif Pnömatik Yan Destek, 37°C Termal & Adaptif Ambiyans)",
                    correct: true,
                    msg: "✅ Zirve Karar! Step 4: Otonom VIP Akıllı Kabin ve Gece Fırtınası Testi başlıyor..."
                }
            ]
        }
    },
    4: {
        id: 4,
        stepLabel: "STEP 4 • OTONOM VIP KABİN",
        title: "Premium Finish",
        shortName: "VIP Akıllı Kabin",
        environmentName: "Gece Otoyolu — Dinamik Hava",
        shakeText: "SARSINTI: MİNİMUM (VIP)",
        shakeColor: "text-emerald-400",
        targetDist: 220,
        missionText: "Gece otoyolunda 220m ilerle! Hava soğuyup fırtına başladığında Otonom Kabin AI aktif yan destekleri kilitleyip 37°C ısıtmayı otomatik açacak!",
        aiBadge: "AUTONOMOUS CABIN AI",
        aiDefaultLog: "🤖 <b>Otonom Kabin AI:</b> Dış sıcaklık (18°C), yağış ve G-kuvveti sensörleri canlı izleniyor. Koşullar sertleşirse otonom müdahale devreye girecek.",
        safety: 99,
        comfort: 100,
        baseRms: 0.62,
        dampingRatio: 0.93,
        shakeAmplitude: 0.0032,
        tiltMultiplier: 0.015,
        skyColor: 0x030712,
        fogColor: 0x091124,
        groundColor: 0x050914,
        ambientTempC: 18, // Dynamically drops to 4°C as storm intensifies!
        hazardType: "night_highway",
        quiz: {
            q: "Tebrikler! Referans tabureden başlayarak OSB 4-Köşe SHM, Akçalar Basınç Haritalama/OCR ve Otonom VIP Kabin AI aşamalarını başarıyla doğruladın. Final Mühendislik Raporunu oluşturmaya hazır mısın?",
            options: [
                {
                    text: "🏆 Final Mühendislik Raporunu Oluştur (+250 Final Puanı)",
                    correct: true,
                    msg: "🎉 Tebrikler Başmühendis! Tüm veriler derleniyor ve sertifikanız hazırlanıyor..."
                }
            ]
        }
    }
};
