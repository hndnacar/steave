/**
 * SEAT EVO PRO — AI Chief Engineer & Technical Support Chatbot
 * Supports:
 * 1. Secure Server Proxy (/api/chat) for Gemini / OpenAI / Ollama via .env (zero exposed keys!)
 * 2. Local Ollama auto-detect (optional fallback when running static file locally)
 * 3. Intelligent Offline Telemetry-Aware NLU Knowledge Base + Interactive Simulation Commands
 * 4. Optional Web Speech Synthesis (tr-TR) & Live Technical Diagnostics
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.Chatbot = (function () {
    let getStateFn = null;
    let executeActionFn = null;
    let voiceEnabled = false;
    let backendMode = 'offline'; // 'proxy' | 'ollama' | 'offline'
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
                badge.className = `text-[9px] font-tech font-bold px-2 py-0.5 rounded border ${cls}`;
            }
        };

        // 1. Check secure local Node proxy (/api/health) if served over http(s)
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
                // Static server or proxy not running
            }
        }

        // 2. Otherwise default smoothly to Smart Local Telemetry Engine (with live Ollama retry on demand)
        setStatus('offline', 'AKILLI TELEMETRİ AI', 'bg-purple-500/20 text-purple-300 border-purple-400/40');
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
                    <span class="text-slate-400 block">AI ARKA UÇ</span>
                    <span class="text-cyan-300 font-bold">${backendMode.toUpperCase()}</span>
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

    /**
     * Checks if the user's message requests a direct simulation command and executes it!
     */
    function tryExecuteAgentCommand(q) {
        if (!executeActionFn) return null;
        const lower = q.toLowerCase();

        if (/(x-?ray|röntgen|iskelet).*(aç|aktif|göster|kapat|değiştir)/i.test(lower) || lower === 'xray' || lower === 'x-ray') {
            const on = executeActionFn('toggleXRay');
            return `🔬 <b>Termal & Yapısal X-Ray Modu ${on ? 'AÇILDI' : 'KAPATILDI'}!</b> Artık koltuğun iç iskeletini ve termal bobin yerleşimini canlı görebilirsin.`;
        }
        if (/(360|orbit|incele|etraf|kamera).*(aç|geç|değiştir|göster)/i.test(lower)) {
            const camName = executeActionFn('setCamera', 'orbit');
            return `🎥 Kamera <b>${camName}</b> moduna alındı! Fare ile sürükleyerek koltuğu 360° inceleyebilir, tekerlekle yakınlaşabilirsin.`;
        }
        if (/(kokpit|sürüş kamera|normal kamera)/i.test(lower)) {
            const camName = executeActionFn('setCamera', 'cockpit');
            return `🎥 Kamera tekrar <b>${camName}</b> açısına getirildi.`;
        }
        if (/(ön kamera|yüz yüze|ön görünüm)/i.test(lower)) {
            const camName = executeActionFn('setCamera', 'front');
            return `🎥 Kamera <b>${camName}</b> moduna geçti! Koltuk ön yüzündeki yan destekleri ve ısıtma bobinlerini net görebilirsin.`;
        }
        if (/(aşama|step|etap)\s*([1-4])/i.test(lower)) {
            const m = lower.match(/(?:aşama|step|etap)\s*([1-4])/i);
            const target = parseInt(m[1], 10);
            executeActionFn('setStage', target);
            return `🚀 Simülasyon <b>Step ${target} (${window.SeatEvo.STAGES[target].title})</b> aşamasına geçirildi!`;
        }
        if (/(ısıtma|termal|vip).*(aç|aktif|kapat)/i.test(lower)) {
            const res = executeActionFn('toggleVip');
            return res
                ? `🔥 <b>VIP 37°C Termal Isıtma & Adaptif Ambiyans</b> durumu güncellendi!`
                : `ℹ️ 37°C Termal Isıtma özelliği <b>Step 4 (VIP Akıllı Kabin)</b> aşamasında aktiftir. İstersen "Aşama 4" yazarak hemen geçebilirsin!`;
        }
        if (/(sport|spor)\s*mod/i.test(lower)) {
            executeActionFn('setDriveMode', 'sport');
            return `🏎️ Sürüş modu <b>SPORT</b> olarak ayarlandı! Kırmızı ambiyans aktif, aktif yan destekler virajlarda maksimum kilitleme yapıyor.`;
        }
        if (/(eco|eko)\s*mod/i.test(lower)) {
            executeActionFn('setDriveMode', 'eco');
            return `🌿 Sürüş modu <b>ECO</b> olarak ayarlandı! Yeşil ambiyans ve optimize enerji profili devrede.`;
        }
        if (/(comfort|konfor)\s*mod/i.test(lower)) {
            executeActionFn('setDriveMode', 'comfort');
            return `🧊 Sürüş modu <b>COMFORT</b> olarak ayarlandı! Maksimum titreşim sönümleme ve mavi ambiyans aktif.`;
        }
        if (/(ses|müzik|audio).*(kapat|aç|sustur)/i.test(lower)) {
            const muted = executeActionFn('toggleMute');
            return muted ? `🔇 Prosedürel motor ve kabin sesleri <b>kapatıldı</b>.` : `🔊 Prosedürel motor ve kabin sesleri <b>açıldı</b>.`;
        }
        if (/(kalibre|onar|tamir|shm)/i.test(lower) && getStateFn().weldNokState) {
            executeActionFn('recalibrate');
            return `🔧 <b>SHM Gergi Kalibrasyonu tamamlandı!</b> CAM-4 kaynak düğümü yeniden %99.8 toleransa sabitlendi (+50 Puan).`;
        }
        if (/(telemetri|osiloskop|grafik).*(aç|kapat|göster|gizle)/i.test(lower)) {
            const shown = executeActionFn('toggleTelemetry');
            return `📈 Canlı Mühendislik Telemetri Paneli <b>${shown ? 'açıldı' : 'gizlendi'}</b>.`;
        }
        return null;
    }

    /**
     * Rich, context-aware offline Turkish/English Engineering & Technical Support Brain
     */
    function generateSmartOfflineReply(userText, st) {
        const q = userText.toLowerCase();
        const stageInfo = window.SeatEvo.STAGES[st.currentStage];
        const dampingPct = Math.round(stageInfo.dampingRatio * 100);

        // 1. Live Diagnostics / Technical Support
        if (/(tanılama|diagnostic|fps|kasıyor|performans|hata|sorun|çalışmıyor|destek|yardım|bug|webgl)/i.test(q)) {
            const gpu = getGpuInfo();
            return `🛠️ <b>Teknik Destek & Sistem Tanılama:</b><br>
            • <b>Performans:</b> ${st.fps} FPS | Renderer: ${gpu}<br>
            • <b>Sensör Bütünlüğü:</b> ${st.weldNokState ? '⚠️ CAM-4 SHM Uyarısı ([R] ile kalibre et)' : '✅ Tüm sensörler nominal'}<br>
            • <b>İpucu:</b> Düşük FPS yaşıyorsan <b>[V]</b> ile CV kutularını veya <b>[T]</b> ile canlı osiloskop panelini kapatabilirsin. Kendi LLM API anahtarınla bağlanmak için <code>.env</code> dosyasını oluşturup <code>npm start</code> ile başlatman yeterli.`;
        }

        // 2. Controls & Shortcuts
        if (/(kontrol|tuş|kısayol|wasd|nasıl oynan|nasıl kullan)/i.test(q)) {
            return `🎮 <b>Simülasyon Kontrolleri:</b><br>
            • <b>W / S:</b> Gaz & Fren | <b>A / D:</b> Viraj Şerit Takibi<br>
            • <b>C:</b> Kamera Değiştir (Kokpit / 360° İnceleme / Ön Kabin)<br>
            • <b>X:</b> Termal & İskelet X-Ray Modu | <b>T:</b> Telemetri Paneli<br>
            • <b>V:</b> AI Vision Kutuları | <b>M:</b> Ses Aç/Kapat | <b>R:</b> Step 2 SHM Kalibrasyon | <b>H:</b> Step 4 37°C Isıtma<br>
            💡 <i>Bana sohbetten doğrudan "X-Ray aç", "360 kamera aç" veya "Aşama 4" da yazabilirsin!</i>`;
        }

        // 3. Live Driving & Telemetry Analysis
        if (/(analiz|telemetri|hız|sarsıntı|durum|g-kuvvet|skor|rapor|ölçüm)/i.test(q)) {
            const healthNote =
                st.currentRms > 4.5
                    ? '⚠️ Titreşim ISO 2631 yorgunluk sınırının çok üzerinde!'
                    : st.currentRms > 2.2
                    ? '🟡 Yapısal olarak güvenli ancak konfor sönümlemesi orta seviyede.'
                    : '✅ Titreşim mükemmel düzeyde sönümleniyor (VIP ergonomi).';
            return `📊 <b>Canlı Telemetri Raporu (${stageInfo.shortName}):</b><br>
            • <b>Hız:</b> ${st.kmh} km/h | <b>Mesafe:</b> ${Math.floor(st.distanceDriven)}/${stageInfo.targetDist}m | <b>Çarpışma:</b> ${st.crashCount}<br>
            • <b>ISO 2631 RMS:</b> <b>${st.currentRms.toFixed(2)} m/s²</b> (İzolasyon: %${dampingPct}) | <b>Yanal G:</b> ${st.latG.toFixed(2)}G<br>
            • ${healthNote}`;
        }

        // 4. ISO 2631 & Vibration / Ergonomics
        if (/(iso|2631|titreşim|ergonomi|omurga|konfor|sönümleme|sağlık)/i.test(q)) {
            return `🔬 <b>ISO 2631 Tüm Vücut Titreşimi (WBV):</b> Otomotiv koltuk mühendisliğinde sürücüye iletilen ivme <code>m/s² RMS</code> cinsinden ölçülür. <b>Step 1</b> taburede değer ~8.4 m/s² ile omurgaya aşırı yük bindirirken, <b>Step 4</b> çok yoğunluklu sünger + aktif izolasyon bunu <b>~0.62 m/s²</b> seviyesine (%93 azalma) indirir!`;
        }

        // 5. OSB 4-Corner Vision / Welds / SHM
        if (/(osb|kaynak|weld|yolo|vision|kamera|nok|shm|çelik|karkas)/i.test(q)) {
            return `🔩 <b>OSB 4-Köşe Vision QC & SHM:</b> Üretim hattında 4 kritik kaynak fikstürü yüksek çözünürlüklü <b>YOLOv8</b> kameralarla %99.5 doğrulukla denetlenir. Yol testi sırasında (Step 2) ise bu noktalardaki <b>piezo gerinim (SHM) sensörleri</b> darbe kaynaklı mikrosapmaları anlık yakalayıp [R] kalibrasyon uyarısı verir.`;
        }

        // 6. Akçalar PU Foam / Pressure Map / OCR Stamp
        if (/(akçalar|sünger|poliüretan|basınç|bolster|kpa|damga|ocr|anylabeling)/i.test(q)) {
            return `🧪 <b>Akçalar Poliüretan Sünger & OCR AI:</b> Çok yoğunluklu poliüretan köpük, titreşimin %76'sını sönümlerken virajda yan desteklere (bolster) binen yükü <b>kPa basınç haritasıyla</b> (sol panelde canlı!) dağıtır. Başlık demirindeki üretim damgası ise <b>AnyLabeling + OCR</b> modeliyle %98.9 doğrulukla onaylanır.`;
        }

        // 7. Step 4 VIP Autonomous Cabin / Thermal / Leather / Weather
        if (/(vip|ısıtma|termal|37|otonom|ambiyans|deri|nappa|yağmur|fırtına|sıcaklık)/i.test(q)) {
            return `🌟 <b>Otonom VIP Akıllı Kabin (Step 4):</b> Gece otoyolunda dış sıcaklık ${Math.round(st.outsideTemp)}°C'ye düşüp yağış şiddetlendiğinde Otonom AI; perforasyonlu Nappa deri altındaki <b>karbon-fiber 37°C ısıtıcıları</b> devreye alır, <b>pnömatik yan destekleri fiziksel olarak daraltır</b> ve sürüş moduna göre ambiyans rengini optimize eder.`;
        }

        // 8. Architecture / How it's built / API / Security
        if (/(mimari|three|kod|nasıl yapıldı|api|ollama|gemini|openai|gizli|env)/i.test(q)) {
            return `💻 <b>Teknik Mimari:</b> Proje modüler <b>Three.js (WebGL)</b> + <b>Canvas 2D Telemetri</b> + <b>Web Audio API</b> üzerine kuruludur. API anahtarları hiçbir zaman tarayıcı koduna gömülmez; isteğe bağlı <code>server.js</code> proxy sunucusu <code>.env</code> üzerinden <b>Gemini, OpenAI veya yerel Ollama</b> bağlantısını güvenle yönetir.`;
        }

        // 9. What is AI doing in current stage?
        if (/(bu aşama|ne yapıyor|şu an|hangi aşama|modül)/i.test(q)) {
            const stageSummaries = {
                1: `Şu an <b>Step 1 (Referans Tabure Testi)</b> aşamasındasın. <b>Posture & ISO 2631 AI</b> kamerası sırt desteği olmadığı için oluşan kritik omurga savrulmasını (${st.currentRms.toFixed(2)} m/s²) baz değer olarak kaydediyor.`,
                2: `Şu an <b>Step 2 (OSB Çelik Karkas)</b> aşamasındasın. 4 kritik kaynak düğümü <b>OSB Vision + SHM</b> sensörleriyle izleniyor. ${st.weldNokState ? '⚠️ Şu an CAM-4 alarm veriyor, [R] ile kalibre etmelisin!' : 'Tüm düğümler %99.5 tolerans içinde.'}`,
                3: `Şu an <b>Step 3 (Akçalar Sünger Entegrasyonu)</b> aşamasındasın. <b>Basınç Haritalama AI</b> virajlarda yan desteklerdeki kPa yükünü ölçüyor ve başlık OCR damgasını doğruluyor. İstersen <b>[X]</b> tuşuyla iç çelik iskeleti görebilirsin!`,
                4: `Şu an <b>Step 4 (Otonom VIP Kabin)</b> aşamasındasın. Dış sıcaklık <b>${Math.round(st.outsideTemp)}°C</b>, koltuk sıcaklığı <b>${Math.round(st.seatTemp)}°C</b>. Otonom AI hava ve G-kuvvetine göre pnömatik yan destekleri ve 37°C ısıtmayı yönetiyor!`
            };
            return `🤖 ${stageSummaries[st.currentStage]}`;
        }

        // 10. Greetings / Who are you
        if (/(merhaba|selam|hey|kimsin|adın|ne işe)/i.test(q)) {
            return `👋 Merhaba! Ben <b>Seat Evo AI Başmühendis & Teknik Destek Asistanı</b>. Canlı telemetrini izleyebilir, ISO 2631/Vision/Sünger/VIP sistemlerini açıklayabilir, FPS/WebGL tanılaması yapabilir ve <b>"X-Ray aç"</b>, <b>"360 kamera aç"</b>, <b>"Sport mod"</b> gibi komutlarını doğrudan uygulayabilirim!`;
        }

        // Default intelligent contextual reply
        return `🧠 <b>${stageInfo.title}</b> aşamasında (${st.kmh} km/h, ${st.currentRms.toFixed(2)} m/s² RMS) verilerin canlı izleniyor. Bana <b>"Sürüşümü analiz et"</b>, <b>"ISO 2631 nedir?"</b>, <b>"Sistem tanılama"</b> sorabilir veya <b>"X-Ray aç"</b>, <b>"360 kamera aç"</b> gibi doğrudan komutlar verebilirsin!`;
    }

    async function sendMessage(presetText) {
        const input = document.getElementById('ai-chat-input');
        const userText = (presetText !== undefined ? presetText : input.value).trim();
        if (!userText) return;
        if (input && presetText === undefined) input.value = '';

        appendBubble('Sen', escapeHtml(userText), false);
        window.SeatEvo.AudioEngine?.playUiClick();

        // Check direct simulation agent commands first (instant!)
        const cmdReply = tryExecuteAgentCommand(userText);
        if (cmdReply) {
            appendBubble('AI Başmühendis', cmdReply, true);
            speakText(cmdReply);
            return;
        }

        const loadingDiv = appendBubble(
            'AI Başmühendis',
            "<span class='animate-pulse text-cyan-300'>Telemetri ve mühendislik verileri işleniyor...</span>",
            true
        );

        const st = getStateFn ? getStateFn() : { currentStage: 1, kmh: 0, distanceDriven: 0, crashCount: 0, currentRms: 0, latG: 0, outsideTemp: 20, seatTemp: 22, fps: 60 };
        const stageInfo = window.SeatEvo.STAGES[st.currentStage];

        const telemetryPayload = {
            stage: st.currentStage,
            stageTitle: stageInfo.title,
            aiModule: stageInfo.aiBadge,
            kmh: st.kmh,
            distance: Math.floor(st.distanceDriven),
            targetDist: stageInfo.targetDist,
            rms: Number(st.currentRms.toFixed(2)),
            latG: Number(st.latG.toFixed(2)),
            crashCount: st.crashCount,
            weldNokState: st.weldNokState,
            vipActive: st.vipActive,
            outsideTemp: Math.round(st.outsideTemp),
            seatTemp: Math.round(st.seatTemp),
            driveMode: st.driveMode,
            fps: st.fps
        };

        // 1. Try secure backend proxy (/api/chat) if available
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
                // Fall through cleanly
            }
        }

        // 2. Optional quick try to local Ollama if running on localhost
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 2200);
            const systemContext = `Sen Seat Evo Pro otomotiv koltuk simülasyonunda görevli Kıdemli AI Başmühendisi ve Teknik Destek Asistanısın.
Canlı Telemetri: Aşama ${st.currentStage} (${stageInfo.title}), Hız ${st.kmh} km/h, ISO 2631 RMS ${st.currentRms.toFixed(2)} m/s², Yanal G ${st.latG.toFixed(2)}G, Çarpışma ${st.crashCount}, Dış Sıcaklık ${Math.round(st.outsideTemp)}°C, Koltuk ${Math.round(st.seatTemp)}°C.
Türkçe, teknik, net ve en fazla 3 cümleyle yanıt ver.`;

            const res = await fetch('http://localhost:11434/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'llama3.2',
                    prompt: `${systemContext}\n\nKullanıcı: ${userText}`,
                    stream: false
                }),
                signal: ctrl.signal
            });
            clearTimeout(timer);
            if (res.ok) {
                const data = await res.json();
                if (data.response) {
                    const safeReply = escapeHtml(data.response).replace(/\n/g, '<br>');
                    loadingDiv.innerHTML = `<span class="font-bold text-emerald-300">AI Başmühendis (Ollama):</span> ${safeReply}`;
                    speakText(safeReply);
                    return;
                }
            }
        } catch (_) {
            // Expected when Ollama is not running — seamlessly use Smart Telemetry Engine
        }

        // 3. Smart Offline Telemetry-Aware NLU Engine
        const smartReply = generateSmartOfflineReply(userText, st);
        loadingDiv.innerHTML = `<span class="font-bold text-cyan-300">AI Başmühendis:</span> ${smartReply}`;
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
