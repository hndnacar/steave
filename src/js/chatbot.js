/**
 * SEAT EVO PRO — AI Chief Engineer, Technical Support & B2B Sales Consultant Chatbot
 * Understands live driving integrity/fatigue telemetry AND live 3D Configurator pricing/specs,
 * executes direct simulation & showroom commands, and supports secure LLM proxy / Ollama / offline NLU.
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.Chatbot = (function () {
    let getStateFn = null;
    let executeActionFn = null;
    let voiceEnabled = false;
    let backendMode = 'offline';
    let diagOpen = false;

    function init(getState, executeAction) {
        getStateFn = getState;
        executeActionFn = executeAction;
        detectBackend();
    }

    async function detectBackend() {
        const badge = document.getElementById('ai-backend-badge');
        const setStatus = (mode, text, cls) => {
            backendMode = mode;
            if (badge) {
                badge.innerText = text;
                badge.className = `text-[8.5px] font-tech font-bold px-1.5 py-0.5 rounded border ${cls}`;
            }
        };

        if (window.location.protocol.startsWith('http')) {
            try {
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), 1400);
                const res = await fetch('/api/health', { signal: ctrl.signal });
                clearTimeout(timer);
                if (res.ok) {
                    const info = await res.json();
                    if (info.llmConfigured) {
                        setStatus('proxy', `LLM: ${info.provider.toUpperCase()}`, 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40');
                        return;
                    }
                }
            } catch (_) {
                // Static server
            }
        }
        setStatus('offline', 'AKILLI TELEMETRİ & SATIŞ AI', 'bg-purple-500/20 text-purple-300 border-purple-400/40');
    }

    function toggleChat() {
        const win = document.getElementById('ai-chat-window');
        if (!win) return;
        win.classList.toggle('hidden');
        if (!win.classList.contains('hidden')) {
            const inp = document.getElementById('ai-chat-input');
            if (inp) setTimeout(() => inp.focus(), 60);
        }
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function toggleVoice() {
        voiceEnabled = !voiceEnabled;
        const btn = document.getElementById('btn-chat-voice');
        if (btn) {
            btn.innerText = voiceEnabled ? '🔊' : '🔇';
            btn.title = voiceEnabled ? 'Sesli Yanıt: Açık' : 'Sesli Yanıt: Kapalı';
            btn.classList.toggle('text-cyan-300', voiceEnabled);
        }
        if (!voiceEnabled && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function toggleDiagnostics() {
        diagOpen = !diagOpen;
        const panel = document.getElementById('chat-diag-panel');
        if (!panel) return;
        panel.classList.toggle('hidden', !diagOpen);
        if (diagOpen) refreshDiagnosticsPanel();
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function getGpuInfo() {
        try {
            const canvas = document.querySelector('#canvas-container canvas');
            if (!canvas) return 'WebGL Aktif';
            const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
            if (!gl) return 'WebGL Standart';
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL).slice(0, 34) : 'WebGL Hardware';
        } catch {
            return 'WebGL Standart';
        }
    }

    function refreshDiagnosticsPanel() {
        const st = getStateFn ? getStateFn() : {};
        const el = document.getElementById('chat-diag-content');
        if (!el) return;
        const gpu = getGpuInfo();
        el.innerHTML = `
            <div class="grid grid-cols-2 gap-1.5 text-[10px] font-mono-tech">
                <div class="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                    <span class="text-slate-400 block">FPS / MOTOR</span>
                    <span class="text-emerald-400 font-bold">${st.fps || 60} FPS • Three.js</span>
                </div>
                <div class="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                    <span class="text-slate-400 block">BÜTÜNLÜK / YORGUNLUK</span>
                    <span class="text-cyan-300 font-bold">${Math.round(st.integrity ?? 100)}% / ${Math.round(st.fatigue ?? 0)}%</span>
                </div>
                <div class="bg-slate-900/80 p-1.5 rounded border border-slate-800 col-span-2 truncate">
                    <span class="text-slate-400 block">GPU / RENDERER</span>
                    <span class="text-slate-200">${gpu}</span>
                </div>
                <div class="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                    <span class="text-slate-400 block">ISO 2631 RMS</span>
                    <span class="text-amber-300 font-bold">${(st.currentRms || 0).toFixed(2)} m/s²</span>
                </div>
                <div class="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                    <span class="text-slate-400 block">SENSÖR DURUMU</span>
                    <span class="${st.weldNokState ? 'text-rose-400' : 'text-emerald-400'} font-bold">${st.weldNokState ? 'SHM ALARM' : 'TÜMÜ OK'}</span>
                </div>
            </div>
        `;
    }

    function speakText(rawHtml) {
        if (!voiceEnabled || !('speechSynthesis' in window)) return;
        const plain = rawHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(plain);
        utter.lang = 'tr-TR';
        utter.rate = 1.06;
        window.speechSynthesis.speak(utter);
    }

    function appendBubble(sender, htmlText, isAi = true) {
        const box = document.getElementById('ai-chat-messages');
        if (!box) return null;
        const div = document.createElement('div');
        div.className = isAi
            ? 'p-2.5 rounded-xl chat-bubble-ai leading-relaxed text-[11.5px]'
            : 'p-2.5 rounded-xl chat-bubble-user ml-8 text-right text-[11.5px]';
        div.innerHTML = `<span class="font-bold ${isAi ? 'text-cyan-300' : 'text-slate-300'}">${sender}:</span> ${htmlText}`;
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
        return div;
    }

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function tryExecuteAgentCommand(q) {
        if (!executeActionFn) return null;
        const lower = q.toLowerCase();

        // Showroom & Configurator Commands
        if (/(konfigüratör|tasarla|showroom|stüdyo).*(aç|göster|gir|başlat)/i.test(lower) || lower === 'konfigüratör') {
            executeActionFn('openConfigurator');
            return `🛍️ <b>3D Koltuk Konfigüratörü & B2B Satış Stüdyosu açıldı!</b> 360° görünümde deri rengi, dikiş, mühendislik paketleri ve filo adedini seçip anlık teklif alabilirsin.`;
        }
        if (/(konyak|taba)\s*(deri|renk|yap)/i.test(lower)) {
            executeActionFn('selectUpholstery', 'cognac');
            return `🎨 Döşeme rengi canlı 3D sahnede <b>Konyak Taba Deri</b> olarak güncellendi!`;
        }
        if (/(bordo|kırmızı|alcantara)\s*(deri|renk|yap)/i.test(lower)) {
            executeActionFn('selectUpholstery', 'crimson');
            return `🎨 Döşeme rengi canlı 3D sahnede <b>Bordo Sport Alcantara</b> olarak güncellendi!`;
        }
        if (/(krem|bej|beyaz)\s*(deri|renk|yap)/i.test(lower)) {
            executeActionFn('selectUpholstery', 'ivory');
            return `🎨 Döşeme rengi canlı 3D sahnede <b>Krem Lüks Deri</b> olarak güncellendi!`;
        }
        if (/(lacivert|mavi|vegan)\s*(deri|renk|yap)/i.test(lower)) {
            executeActionFn('selectUpholstery', 'navy');
            return `🎨 Döşeme rengi canlı 3D sahnede <b>Gece Lacivert Vegan Deri</b> olarak güncellendi!`;
        }
        if (/(karşılaştır|matris|kıyasla).*(aç|göster)/i.test(lower) || lower === 'karşılaştır') {
            executeActionFn('openCompare');
            return `📊 <b>Model Karşılaştırma & ROI Matrisi</b> açıldı! Tüm koltuk serilerini dayanım, ağırlık, garanti ve fiyat açısından yan yana inceleyebilirsin.`;
        }
        if (/(proforma|teklif|şartname).*(indir|yazdır|oluştur|çıkar)/i.test(lower)) {
            executeActionFn('exportProforma');
            return `📄 <b>B2B Proforma Fiyat Teklifi & Teknik Şartname</b> oluşturuldu! Yeni sekmeden PDF olarak yazdırabilir veya kaydedebilirsin.`;
        }

        // Simulation & Camera Commands
        if (/(x-?ray|röntgen|iskelet).*(aç|aktif|göster|kapat|değiştir)/i.test(lower) || lower === 'xray' || lower === 'x-ray') {
            const on = executeActionFn('toggleXRay');
            return `🔬 <b>Termal & Yapısal X-Ray Modu ${on ? 'AÇILDI' : 'KAPATILDI'}!</b> İç iskelet kafesi ve 37°C karbon bobinleri görüntüleniyor.`;
        }
        if (/(360|orbit|incele|etraf).*(aç|geç|değiştir|göster)/i.test(lower)) {
            const camName = executeActionFn('setCamera', 'orbit');
            return `🎥 Kamera <b>${camName}</b> moduna alındı! Fareyle sürükleyip 360° inceleyebilirsin.`;
        }
        if (/(kokpit|sürüş kamera|normal kamera)/i.test(lower)) {
            const camName = executeActionFn('setCamera', 'cockpit');
            return `🎥 Kamera tekrar <b>${camName}</b> açısına getirildi.`;
        }
        if (/(ön kamera|yüz yüze|ön görünüm)/i.test(lower)) {
            const camName = executeActionFn('setCamera', 'front');
            return `🎥 Kamera <b>${camName}</b> moduna geçti!`;
        }
        if (/(aşama|step|etap)\s*([1-4])/i.test(lower)) {
            const m = lower.match(/(?:aşama|step|etap)\s*([1-4])/i);
            const target = parseInt(m[1], 10);
            const res = executeActionFn('setStage', target);
            if (res && res.locked) {
                return `🔒 <b>Step ${target} henüz kilitli!</b> Yeni koltuğa geçebilmek için önce <b>Step ${res.unlockedStage}</b> etabını 5 çarpmaya ulaşmadan tamamlamalısın!`;
            }
            return `🚀 Simülasyon <b>Step ${target} (${window.SeatEvo.STAGES[target].shortName})</b> aşamasına geçirildi!`;
        }
        if (/(ısıtma|termal|vip).*(aç|aktif|kapat)/i.test(lower)) {
            const res = executeActionFn('toggleVip');
            return res
                ? `🔥 <b>VIP 37°C Termal Isıtma & Adaptif Ambiyans</b> durumu güncellendi!`
                : `ℹ️ 37°C Termal Isıtma <b>Step 4 (VIP Akıllı Kabin)</b> aşamasında aktiftir. "Aşama 4" yazarak geçebilirsin.`;
        }
        if (/(sport|spor)\s*mod/i.test(lower)) {
            executeActionFn('setDriveMode', 'sport');
            return `🏎️ Sürüş modu <b>SPORT</b> olarak ayarlandı!`;
        }
        if (/(eco|eko)\s*mod/i.test(lower)) {
            executeActionFn('setDriveMode', 'eco');
            return `🌿 Sürüş modu <b>ECO</b> olarak ayarlandı!`;
        }
        if (/(comfort|konfor)\s*mod/i.test(lower)) {
            executeActionFn('setDriveMode', 'comfort');
            return `🧊 Sürüş modu <b>COMFORT</b> olarak ayarlandı!`;
        }
        if (/(ses|müzik|audio).*(kapat|aç|sustur)/i.test(lower)) {
            const muted = executeActionFn('toggleMute');
            return muted ? `🔇 Prosedürel sesler <b>kapatıldı</b>.` : `🔊 Prosedürel sesler <b>açıldı</b>.`;
        }
        if (/(kalibre|onar|tamir|shm)/i.test(lower) && getStateFn().weldNokState) {
            executeActionFn('recalibrate');
            return `🔧 <b>SHM Gergi Kalibrasyonu tamamlandı!</b> Karkas bütünlüğü sızıntısı durduruldu (+50 Puan).`;
        }
        if (/(telemetri|osiloskop|grafik).*(aç|kapat|göster|gizle)/i.test(lower)) {
            const shown = executeActionFn('toggleTelemetry');
            return `📈 Canlı Mühendislik Telemetri Paneli <b>${shown ? 'açıldı' : 'gizlendi'}</b>.`;
        }
        return null;
    }

    function generateSmartOfflineReply(userText, st) {
        const q = userText.toLowerCase();
        const stageInfo = window.SeatEvo.STAGES[st.currentStage];
        const quote = st.configurator?.quote;

        // 1. B2B Pricing, Quote, Weight & ROI Sales Consultant
        if (/(fiyat|teklif|kaç para|maliyet|filo|oem|satın|ağırlık|garanti|iskonto|indirim|roi)/i.test(q)) {
            if (quote) {
                return `💼 <b>B2B Satış & Konfigürasyon Özeti:</b><br>
                • <b>Seçili Model:</b> ${quote.tier.name} (${quote.upholstery.name})<br>
                • <b>Birim Fiyat:</b> <b>$${quote.unitNetUsd.toLocaleString('tr-TR')}</b> (≈ ₺${quote.unitTry.toLocaleString('tr-TR')}) | <b>Ağırlık:</b> ${quote.totalWeightKg} kg | <b>Garanti:</b> ${quote.tier.warrantyYears} Yıl<br>
                • <b>${quote.quantity} Adet Filo Toplamı:</b> <b>$${quote.totalUsd.toLocaleString('tr-TR')}</b> (${quote.discount.label})<br>
                💡 <i>"Konfigüratörü aç" veya "Teklif indir" yazarak proforma PDF oluşturabilirsin!</i>`;
            }
        }

        // 2. Why buy VIP / Comparison / Purpose of the app
        if (/(neden|fark|amaç|karşılaştır|hangisi|en iyi|hasar|kırıl|çarp)/i.test(q)) {
            return `🏆 <b>Neden Seat Evo Pro?</b><br>
            Bu platform, bir koltuğun sadece konfor değil <b>hayati güvenlik ve yarış/sürüş dayanımı</b> olduğunu canlı kanıtlar: <b>Step 1</b> tabure 3 darbede kırılırken, <b>Executive VIP AI</b> darbe direncini 3.6 kat artırır, ISO 2631 titreşimini %93 azaltır ve 10 yıl OEM garantisi sunar. Detaylı tablo için <b>"Karşılaştır"</b> yazabilirsin!`;
        }

        // 3. Technical Diagnostics
        if (/(tanılama|diagnostic|fps|kasıyor|performans|hata|sorun|destek|yardım|webgl)/i.test(q)) {
            const gpu = getGpuInfo();
            return `🛠️ <b>Teknik Destek & Sistem Tanılama:</b><br>
            • <b>Motor:</b> ${st.fps} FPS | GPU: ${gpu}<br>
            • <b>Canlı Durum:</b> Bütünlük <b>%${Math.round(st.integrity)}</b> | Sürücü Yorgunluğu <b>%${Math.round(st.fatigue)}</b> | Temiz Seri: x${st.cleanStreak}<br>
            • <b>Sensör:</b> ${st.weldNokState ? '⚠️ CAM-4 SHM Alarmı ([R] ile kalibre et!)' : '✅ Tüm sensörler nominal'}`;
        }

        // 4. Controls
        if (/(kontrol|tuş|kısayol|wasd|nasıl oynan|nasıl kullan)/i.test(q)) {
            return `🎮 <b>Kısayollar & Komutlar:</b><br>
            • <b>W/S + A/D:</b> Sürüş & Engellerden Kaçınma (Temiz geçiş +25 Puan, Çarpma -40 Puan & Hasar!)<br>
            • <b>K:</b> 3D Koltuk Konfigüratörü | <b>C:</b> Kamera | <b>X:</b> X-Ray | <b>T:</b> Grafikler | <b>M:</b> Ses<br>
            • <b>Sohbet Komutları:</b> "Konyak deri yap", "Konfigüratörü aç", "Karşılaştır", "Teklif indir", "X-Ray aç"`;
        }

        // 5. Live Telemetry & Crash Lives Analysis
        if (/(analiz|telemetri|hız|sarsıntı|durum|g-kuvvet|skor|rapor|bütünlük|yorgunluk|can|çarpma)/i.test(q)) {
            const crashes = st.stageCrashes ?? 0;
            const remaining = Math.max(0, 5 - crashes);
            const statusAlert =
                crashes >= 4
                    ? '🚨 <b>SON CAN (4/5)!</b> Bir çarpma daha olursa oyun biter ve yeni koltuğa geçemezsin! Yeşil tamir kiti topla!'
                    : crashes >= 3
                    ? '⚠️ <b>Hasar Uyarısı (3/5):</b> Koltuğunuz ağır hasar aldı! Dikkatli sürün veya yeşil tamir kiti alın.'
                    : '✅ Koltuk sağlam ve can kalkanların güvende.';
            return `📊 <b>Canlı Oyun & Telemetri Özeti (${stageInfo.shortName}):</b><br>
            • <b>Kalan Can:</b> ${remaining} / 5 (${crashes} Çarpma) | <b>Temiz Seri:</b> x${st.cleanStreak} | <b>Skor:</b> ${st.score}<br>
            • <b>Hız:</b> ${st.kmh} km/h | <b>Sarsıntı:</b> ${st.currentRms.toFixed(2)} m/s² | <b>Turbo:</b> %${Math.round(st.turboCharge ?? 100)}<br>
            • ${statusAlert}`;
        }

        // 6. ISO 2631 / OSB / Akçalar / VIP Engineering
        if (/(iso|2631|titreşim|ergonomi|omurga)/i.test(q)) {
            return `🔬 <b>ISO 2631 & ECE R17 Standardı:</b> Koltuk titreşimi <code>m/s² RMS</code> ile ölçülür. Step 1 taburede (~8.4 m/s²) sürücü yorgunluğu hızla %100'e ulaşır ve test başarısız olur; Step 4 VIP koltuk (~0.62 m/s²) titreşimi %93 izole ederek yorgunluğu aktif olarak düşürür.`;
        }
        if (/(osb|kaynak|weld|yolo|vision|shm|çelik)/i.test(q)) {
            return `🔩 <b>OSB 4-Köşe Vision & SHM:</b> Fabrika kaynakları YOLOv8 ile %99.5 onaylanır; yol testinde darbe alındığında piezo sensörler alarm verir. [R] ile kalibre edilmezse yapısal bütünlük sızmaya devam eder!`;
        }
        if (/(akçalar|sünger|poliüretan|basınç|bolster|kpa|ocr)/i.test(q)) {
            return `🧪 <b>Akçalar Poliüretan Sünger & OCR:</b> Çok yoğunluklu PU sünger hem darbe hasarını azaltır hem de viraj basıncını kPa haritasıyla dengeler. Başlık demiri damgası OCR AI ile %98.9 doğrulanır.`;
        }
        if (/(vip|ısıtma|termal|37|otonom|ambiyans|deri|nappa|yağmur|fırtına)/i.test(q)) {
            return `🌟 <b>Executive VIP Akıllı Kabin:</b> Dinamik soğuyan gece fırtınasında 37°C karbon ısıtma ve fiziksel pnömatik yan destekleri otomatik açar. <b>3D Konfigüratörde</b> 5 farklı deri ve dikiş rengiyle özelleştirip pistte test edebilirsin!`;
        }

        // Default helpful response
        return `🤖 <b>${stageInfo.title}</b> aşamasında bütünlük <b>%${Math.round(st.integrity)}</b>, yorgunluk <b>%${Math.round(st.fatigue)}</b>. Bana <b>"Fiyat ve filo teklifi nedir?"</b>, <b>"Sürüşümü analiz et"</b> sorabilir veya <b>"Konfigüratörü aç"</b>, <b>"Konyak deri yap"</b>, <b>"Karşılaştır"</b> komutlarını verebilirsin!`;
    }

    async function sendMessage(presetText) {
        const input = document.getElementById('ai-chat-input');
        const userText = (presetText !== undefined ? presetText : input.value).trim();
        if (!userText) return;
        if (input && presetText === undefined) input.value = '';

        appendBubble('Sen', escapeHtml(userText), false);
        window.SeatEvo.AudioEngine?.playUiClick();

        const cmdReply = tryExecuteAgentCommand(userText);
        if (cmdReply) {
            appendBubble('AI Başmühendis', cmdReply, true);
            speakText(cmdReply);
            return;
        }

        const loadingDiv = appendBubble(
            'AI Başmühendis',
            "<span class='animate-pulse text-cyan-300'>Telemetri ve ürün kataloğu analiz ediliyor...</span>",
            true
        );

        const st = getStateFn ? getStateFn() : { currentStage: 1, kmh: 0, distanceDriven: 0, crashCount: 0, integrity: 100, fatigue: 0, currentRms: 0, latG: 0, outsideTemp: 20, seatTemp: 22, fps: 60 };
        const stageInfo = window.SeatEvo.STAGES[st.currentStage];
        const qInfo = st.configurator?.quote;

        const telemetryPayload = {
            stage: st.currentStage,
            stageTitle: stageInfo.title,
            aiModule: stageInfo.aiBadge,
            kmh: st.kmh,
            distance: Math.floor(st.distanceDriven),
            targetDist: stageInfo.targetDist,
            integrity: Math.round(st.integrity),
            fatigue: Math.round(st.fatigue),
            rms: Number(st.currentRms.toFixed(2)),
            latG: Number(st.latG.toFixed(2)),
            crashCount: st.crashCount,
            weldNokState: st.weldNokState,
            outsideTemp: Math.round(st.outsideTemp),
            seatTemp: Math.round(st.seatTemp),
            driveMode: st.driveMode,
            configuratorModel: qInfo ? `${qInfo.tier.name} ($${qInfo.unitNetUsd}, ${qInfo.quantity} adet = $${qInfo.totalUsd})` : 'N/A'
        };

        if (backendMode === 'proxy') {
            try {
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), 9000);
                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: userText, telemetry: telemetryPayload }),
                    signal: ctrl.signal
                });
                clearTimeout(timer);
                if (res.ok) {
                    const data = await res.json();
                    if (data.reply) {
                        const safeReply = escapeHtml(data.reply).replace(/\n/g, '<br>');
                        loadingDiv.innerHTML = `<span class="font-bold text-emerald-300">AI Başmühendis (${data.provider || 'LLM'}):</span> ${safeReply}`;
                        speakText(safeReply);
                        return;
                    }
                }
            } catch (_) {
                // fallback
            }
        }

        const smartReply = generateSmartOfflineReply(userText, st);
        loadingDiv.innerHTML = `<span class="font-bold text-cyan-300">AI Başmühendis:</span> ${smartReply}`;
        const box = document.getElementById('ai-chat-messages');
        if (box) box.scrollTop = box.scrollHeight;
        speakText(smartReply);
    }

    function askPreset(text) {
        sendMessage(text);
    }

    return {
        init,
        toggleChat,
        toggleVoice,
        toggleDiagnostics,
        refreshDiagnosticsPanel,
        sendMessage,
        askPreset
    };
})();
