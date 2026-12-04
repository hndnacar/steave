/**
 * SEAT EVO PRO — Zero-Dependency Local Server & Secure LLM API Proxy
 *
 * Serves static project files and securely proxies AI chat requests using
 * environment variables loaded from `.env` (which is git-ignored and never exposed to the browser).
 *
 * Supported providers in `.env`:
 *   - gemini  (GEMINI_API_KEY, GEMINI_MODEL)
 *   - openai  (OPENAI_API_KEY, OPENAI_MODEL)
 *   - ollama  (OLLAMA_URL, OLLAMA_MODEL)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------------------
// 1. Minimal .env Loader (No external dependencies required)
// ---------------------------------------------------------------------------
function loadEnvFile() {
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx === -1) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
        }
        if (!(key in process.env)) {
            process.env[key] = val;
        }
    }
}
loadEnvFile();

const PORT = parseInt(process.env.PORT || '3000', 10);
const PROVIDER = (process.env.LLM_PROVIDER || '').toLowerCase();

function getActiveProvider() {
    if (PROVIDER === 'gemini' && process.env.GEMINI_API_KEY) return 'gemini';
    if (PROVIDER === 'openai' && process.env.OPENAI_API_KEY) return 'openai';
    if (PROVIDER === 'ollama') return 'ollama';
    if (process.env.GEMINI_API_KEY) return 'gemini';
    if (process.env.OPENAI_API_KEY) return 'openai';
    if (process.env.OLLAMA_URL) return 'ollama';
    return null;
}

// ---------------------------------------------------------------------------
// 2. LLM Provider Adapters
// ---------------------------------------------------------------------------
function buildSystemPrompt(telemetry = {}) {
    return [
        'Sen Seat Evo Pro otomotiv koltuk mühendisliği simülasyonunun Kıdemli AI Başmühendisi ve Teknik Destek Asistanısın.',
        'Canlı Telemetri Verileri:',
        `- Aktif Aşama: Step ${telemetry.stage || 1} (${telemetry.stageTitle || 'Bilinmiyor'})`,
        `- AI Modülü: ${telemetry.aiModule || 'N/A'}`,
        `- Araç Hızı: ${telemetry.kmh || 0} km/h | Mesafe: ${telemetry.distance || 0}/${telemetry.targetDist || 140}m`,
        `- ISO 2631 Titreşim RMS: ${telemetry.rms || 0} m/s² | Yanal G: ${telemetry.latG || 0}G`,
        `- Çarpışma: ${telemetry.crashCount || 0} | SHM Alarm: ${telemetry.weldNokState ? 'VAR' : 'YOK'}`,
        `- Dış Sıcaklık: ${telemetry.outsideTemp || 20}°C | Koltuk: ${telemetry.seatTemp || 22}°C | Mod: ${telemetry.driveMode || 'comfort'}`,
        'Kullanıcının sorusuna bu canlı verilere dayanarak Türkçe, profesyonel, net ve en fazla 3-4 cümleyle yanıt ver.'
    ].join('\n');
}

async function queryLLM(message, telemetry) {
    const provider = getActiveProvider();
    if (!provider) return null;
    const systemPrompt = buildSystemPrompt(telemetry);

    if (provider === 'gemini') {
        const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nKullanıcı Sorusu: ${message}` }] }]
            })
        });
        if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        return reply ? { provider: 'Gemini', reply } : null;
    }

    if (provider === 'openai') {
        const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message }
                ],
                max_tokens: 260
            })
        });
        if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content;
        return reply ? { provider: 'OpenAI', reply } : null;
    }

    if (provider === 'ollama') {
        const baseUrl = (process.env.OLLAMA_URL || 'http://localhost:11434').replace(/\/$/, '');
        const model = process.env.OLLAMA_MODEL || 'llama3.2';
        const res = await fetch(`${baseUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                prompt: `${systemPrompt}\n\nKullanıcı Sorusu: ${message}`,
                stream: false
            })
        });
        if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
        const data = await res.json();
        return data?.response ? { provider: `Ollama (${model})`, reply: data.response } : null;
    }

    return null;
}

// ---------------------------------------------------------------------------
// 3. Static File Server + API Router
// ---------------------------------------------------------------------------
const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon'
};

// Block sensitive files from ever being served statically
const BLOCKED_FILES = new Set(['.env', '.env.local', 'server.js', '.gitignore']);

function sendJson(res, status, obj) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    // Health endpoint
    if (req.method === 'GET' && pathname === '/api/health') {
        const provider = getActiveProvider();
        return sendJson(res, 200, {
            ok: true,
            llmConfigured: Boolean(provider),
            provider: provider || 'offline'
        });
    }

    // Secure LLM Chat Proxy endpoint
    if (req.method === 'POST' && pathname === '/api/chat') {
        let body = '';
        req.on('data', chunk => {
            body += chunk;
            if (body.length > 32768) req.destroy();
        });
        req.on('end', async () => {
            try {
                const parsed = JSON.parse(body || '{}');
                const result = await queryLLM(String(parsed.message || ''), parsed.telemetry || {});
                if (result) {
                    return sendJson(res, 200, result);
                }
                return sendJson(res, 503, { error: 'LLM provider not configured' });
            } catch (err) {
                return sendJson(res, 502, { error: 'LLM upstream unavailable' });
            }
        });
        return;
    }

    // Static file serving with path-traversal & dotfile protection
    const cleanRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const resolved = path.resolve(__dirname, cleanRel);
    const baseName = path.basename(resolved);

    if (!resolved.startsWith(__dirname) || baseName.startsWith('.') || BLOCKED_FILES.has(baseName)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('403 Forbidden');
    }

    fs.readFile(resolved, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('404 Not Found');
        }
        const ext = path.extname(resolved).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(content);
    });
});

server.listen(PORT, () => {
    const provider = getActiveProvider();
    console.log(`\n🚀 Seat Evo Pro Server çalışıyor: http://localhost:${PORT}`);
    console.log(`🤖 AI Arka Uç: ${provider ? provider.toUpperCase() + ' (Aktif)' : 'Akıllı Çevrimdışı Telemetri Motoru (.env yapılandırılmadı)'}\n`);
});
