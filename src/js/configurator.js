/**
 * SEAT EVO PRO — 3D Seat Configurator, B2B OEM Quote Studio & Proforma Exporter
 * Enables customers and OEM buyers to customize seat tier, leather upholstery,
 * contrast stitching, engineering add-ons, and fleet quantities live in 3D,
 * export a printable proforma spec sheet, and test-drive their custom build!
 */
window.SeatEvo = window.SeatEvo || {};

window.SeatEvo.Configurator = (function () {
    const CATALOG = window.SeatEvo.SHOWROOM_CATALOG;
    const CONFIG = window.SeatEvo.CONFIG;

    const build = {
        open: false,
        tierId: 'vip',
        upholsteryId: 'obsidian',
        stitchId: 'cyan',
        addons: {
            thermal: true,
            bolster: true,
            shm: true,
            massage: false,
            airbag: false
        },
        quantity: 50
    };

    let callbacks = {};

    function init(cbs) {
        callbacks = cbs || {};
        renderControls();
        syncVisuals();
        updateSummaryUI();
    }

    function getTier() {
        return CATALOG.tiers.find(t => t.id === build.tierId) || CATALOG.tiers[2];
    }

    function getUpholstery() {
        return CATALOG.upholsteries.find(u => u.id === build.upholsteryId) || CATALOG.upholsteries[0];
    }

    function getStitch() {
        return CATALOG.stitchings.find(s => s.id === build.stitchId) || CATALOG.stitchings[0];
    }

    function getVolumeDiscount(qty) {
        let best = CATALOG.volumeDiscounts[0];
        for (const d of CATALOG.volumeDiscounts) {
            if (qty >= d.minQty) best = d;
        }
        return best;
    }

    function computeQuote() {
        const tier = getTier();
        const uph = getUpholstery();
        let addonsUsd = 0;
        let addonsWeight = 0;
        const selectedAddons = [];

        for (const a of CATALOG.addons) {
            if (build.addons[a.id]) {
                addonsUsd += a.priceUsd;
                addonsWeight += a.weightKg;
                selectedAddons.push(a);
            }
        }

        // Upholstery customization applies to VIP finish
        const uphPrice = build.tierId === 'vip' ? uph.priceUsd : 0;
        const unitBaseUsd = tier.basePriceUsd + uphPrice + addonsUsd;
        const discount = getVolumeDiscount(build.quantity);
        const unitNetUsd = Math.round(unitBaseUsd * (1 - discount.pct / 100));
        const totalUsd = unitNetUsd * build.quantity;
        const totalTry = Math.round(totalUsd * CONFIG.USD_TO_TRY_RATE);
        const unitTry = Math.round(unitNetUsd * CONFIG.USD_TO_TRY_RATE);
        const totalWeightKg = Number((tier.weightKg + addonsWeight).toFixed(1));

        return {
            tier,
            upholstery: uph,
            stitch: getStitch(),
            selectedAddons,
            quantity: build.quantity,
            discount,
            unitBaseUsd,
            unitNetUsd,
            unitTry,
            totalUsd,
            totalTry,
            totalWeightKg
        };
    }

    function formatNumber(n) {
        return n.toLocaleString('tr-TR');
    }

    function renderControls() {
        // 1. Model Tiers
        const tierBox = document.getElementById('cfg-tiers');
        if (tierBox) {
            tierBox.innerHTML = CATALOG.tiers
                .map(
                    t => `
                <button onclick="SeatEvoApp.configurator.selectTier('${t.id}')" data-tier="${t.id}"
                    class="cfg-tier-btn w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        build.tierId === t.id
                            ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                            : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-600'
                    }">
                    <div class="flex justify-between items-center">
                        <span class="text-xs font-tech font-bold">${t.name}</span>
                        <span class="text-[11px] font-mono-tech font-bold text-emerald-400">$${t.basePriceUsd}</span>
                    </div>
                    <div class="text-[10px] text-slate-400 mt-0.5">${t.subtitle} • ${t.weightKg} kg • ${t.warrantyYears} Yıl Garanti</div>
                </button>`
                )
                .join('');
        }

        // 2. Upholstery Swatches (active for VIP finish)
        const uphBox = document.getElementById('cfg-upholstery');
        if (uphBox) {
            uphBox.innerHTML = CATALOG.upholsteries
                .map(
                    u => `
                <button onclick="SeatEvoApp.configurator.selectUpholstery('${u.id}')" title="${u.name} (+$${u.priceUsd})"
                    class="flex flex-col items-center gap-1 p-1.5 rounded-lg border transition cursor-pointer ${
                        build.upholsteryId === u.id
                            ? 'border-cyan-400 bg-cyan-500/15'
                            : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                    }">
                    <span class="w-7 h-7 rounded-full border-2 border-slate-600 shadow-inner block" style="background:${u.hex}"></span>
                    <span class="text-[9px] text-slate-300 leading-tight text-center">${u.name.split(' ')[0]}</span>
                </button>`
                )
                .join('');
        }

        // 3. Stitching / LED Accent Swatches
        const stBox = document.getElementById('cfg-stitching');
        if (stBox) {
            stBox.innerHTML = CATALOG.stitchings
                .map(
                    s => `
                <button onclick="SeatEvoApp.configurator.selectStitch('${s.id}')" title="${s.name}"
                    class="flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-semibold transition cursor-pointer ${
                        build.stitchId === s.id
                            ? 'border-cyan-400 bg-cyan-500/15 text-white'
                            : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                    }">
                    <span class="w-3 h-3 rounded-full" style="background:#${s.hex.toString(16).padStart(6, '0')}"></span>
                    <span>${s.name.split(' ')[0]}</span>
                </button>`
                )
                .join('');
        }

        // 4. Engineering Add-ons
        const addonBox = document.getElementById('cfg-addons');
        if (addonBox) {
            addonBox.innerHTML = CATALOG.addons
                .map(a => {
                    const active = Boolean(build.addons[a.id]);
                    return `
                <button onclick="SeatEvoApp.configurator.toggleAddon('${a.id}')"
                    class="w-full text-left p-2 rounded-xl border transition cursor-pointer flex items-start justify-between gap-2 ${
                        active
                            ? 'bg-emerald-500/12 border-emerald-400/50 text-slate-100'
                            : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }">
                    <div class="min-w-0">
                        <div class="text-[11px] font-bold flex items-center gap-1.5">
                            <span>${a.icon}</span>
                            <span class="truncate">${a.name}</span>
                        </div>
                        <div class="text-[9.5px] text-slate-400 mt-0.5 leading-snug">${a.desc}</div>
                    </div>
                    <div class="text-right shrink-0">
                        <span class="text-[10px] font-mono-tech font-bold ${active ? 'text-emerald-300' : 'text-slate-400'}">+$${a.priceUsd}</span>
                        <span class="block text-[9px] text-slate-500">+${a.weightKg} kg</span>
                    </div>
                </button>`;
                })
                .join('');
        }
    }

    function syncVisuals() {
        const uph = getUpholstery();
        const st = getStitch();
        if (callbacks.onVisualChange) {
            callbacks.onVisualChange({
                stageNum: getTier().stageNum,
                upholsteryHex: uph.hex,
                bolsterHex: uph.bolsterHex,
                roughness: uph.roughness,
                stitchCss: st.css,
                pipingHex: st.hex,
                thermalOn: Boolean(build.addons.thermal),
                bolsterOn: Boolean(build.addons.bolster)
            });
        }
    }

    function updateSummaryUI() {
        const q = computeQuote();
        const setEl = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.innerText = val;
        };

        setEl('cfg-unit-usd', `$${formatNumber(q.unitNetUsd)}`);
        setEl('cfg-unit-try', `≈ ₺${formatNumber(q.unitTry)} / adet`);
        setEl('cfg-total-usd', `$${formatNumber(q.totalUsd)}`);
        setEl('cfg-total-try', `≈ ₺${formatNumber(q.totalTry)}`);
        setEl('cfg-weight', `${q.totalWeightKg} kg`);
        setEl('cfg-warranty', `${q.tier.warrantyYears} Yıl`);
        setEl('cfg-discount-badge', q.discount.label);
        setEl('cfg-qty-display', `${formatNumber(q.quantity)} Adet`);

        const uphSection = document.getElementById('cfg-vip-only-wrap');
        if (uphSection) {
            uphSection.style.opacity = build.tierId === 'vip' ? '1' : '0.45';
        }
    }

    function openDrawer(fromStartScreen = false) {
        build.open = true;
        const drawer = document.getElementById('configurator-drawer');
        if (drawer) drawer.classList.add('drawer-open');
        if (callbacks.onOpen) callbacks.onOpen(fromStartScreen, getTier().stageNum);
        syncVisuals();
        renderControls();
        updateSummaryUI();
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function closeDrawer() {
        build.open = false;
        const drawer = document.getElementById('configurator-drawer');
        if (drawer) drawer.classList.remove('drawer-open');
        if (callbacks.onClose) callbacks.onClose();
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function toggleDrawer() {
        if (build.open) closeDrawer();
        else openDrawer(false);
    }

    function selectTier(tierId) {
        build.tierId = tierId;
        renderControls();
        syncVisuals();
        updateSummaryUI();
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function selectUpholstery(uphId) {
        build.tierId = 'vip'; // Automatically switch to Executive VIP so leather is visible in 3D!
        build.upholsteryId = uphId;
        renderControls();
        syncVisuals();
        updateSummaryUI();
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function selectStitch(stitchId) {
        build.tierId = 'vip';
        build.stitchId = stitchId;
        renderControls();
        syncVisuals();
        updateSummaryUI();
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function toggleAddon(addonId) {
        build.addons[addonId] = !build.addons[addonId];
        renderControls();
        syncVisuals();
        updateSummaryUI();
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function setQuantity(val) {
        build.quantity = Math.max(1, Math.min(5000, parseInt(val, 10) || 1));
        const slider = document.getElementById('cfg-qty-slider');
        if (slider) slider.value = build.quantity;
        updateSummaryUI();
    }

    function testDriveCustomBuild() {
        const q = computeQuote();
        closeDrawer();
        if (callbacks.onTestDrive) {
            callbacks.onTestDrive({
                stageNum: q.tier.stageNum,
                addons: { ...build.addons },
                quote: q
            });
        }
    }

    function openComparisonModal() {
        const modal = document.getElementById('compare-modal');
        if (modal) modal.classList.add('active-modal');
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    function closeComparisonModal() {
        const modal = document.getElementById('compare-modal');
        if (modal) modal.classList.remove('active-modal');
        window.SeatEvo.AudioEngine?.playUiClick();
    }

    /**
     * Generates a sleek, printable B2B Proforma Proposal & Technical Spec Sheet!
     */
    function exportProformaQuote() {
        const q = computeQuote();
        const refNo = `SE-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
        const dateStr = new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });
        const addonsRows = q.selectedAddons.length
            ? q.selectedAddons
                  .map(
                      a => `<tr><td>${a.icon} ${a.name}</td><td>+${a.weightKg} kg</td><td style="text-align:right">+$${a.priceUsd}</td></tr>`
                  )
                  .join('')
            : '<tr><td colspan="3" style="color:#64748b">Opsiyonel modül seçilmedi (Standart paket)</td></tr>';

        const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<title>Seat Evo Pro — Proforma Teklif (${refNo})</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; max-width: 820px; margin: 32px auto; padding: 24px; background: #f8fafc; }
  .sheet { background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 32px; box-shadow: 0 12px 30px rgba(15,23,42,0.08); }
  .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { font-size: 22px; font-weight: 800; color: #0284c7; letter-spacing: 0.5px; }
  .meta { text-align: right; font-size: 12px; color: #475569; }
  h3 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.8px; color: #0369a1; margin: 22px 0 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }
  th { background: #f1f5f9; font-weight: 700; color: #334155; }
  .summary { margin-top: 22px; background: #0f172a; color: #f8fafc; border-radius: 12px; padding: 20px; display: flex; justify-content: space-between; align-items: center; }
  .price { font-size: 26px; font-weight: 800; color: #38bdf8; }
  .print-btn { margin-top: 20px; padding: 10px 22px; background: #0284c7; color: #fff; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
  @media print { .print-btn { display: none; } body { background: #fff; margin: 0; } .sheet { border: none; box-shadow: none; } }
</style>
</head>
<body>
<div class="sheet">
  <div class="header">
    <div>
      <div class="brand">SEAT EVO PRO • AUTOMOTIVE SEATING</div>
      <div style="font-size:12px;color:#64748b;margin-top:4px;">B2B OEM Teknik Şartname & Proforma Fiyat Teklifi</div>
    </div>
    <div class="meta">
      <div><strong>Teklif No:</strong> ${refNo}</div>
      <div><strong>Tarih:</strong> ${dateStr}</div>
      <div><strong>Geçerlilik:</strong> 30 Gün</div>
    </div>
  </div>

  <h3>1. Seçilen Koltuk Konfigürasyonu</h3>
  <table>
    <tr><th>Parametre</th><th>Seçim / Teknik Değer</th></tr>
    <tr><td>Model Serisi</td><td><strong>${q.tier.name}</strong> (${q.tier.subtitle})</td></tr>
    <tr><td>Döşeme & Dikiş</td><td>${build.tierId === 'vip' ? `${q.upholstery.name} • ${q.stitch.name} Kontrast Dikiş` : 'Endüstriyel Standart Yüzey'}</td></tr>
    <tr><td>Güvenlik Standardı</td><td>${q.tier.eceRating}</td></tr>
    <tr><td>ISO 2631 Titreşim</td><td>${q.tier.isoRms} (İzolasyon: %${q.tier.dampingPct})</td></tr>
    <tr><td>Birim Ağırlık & Garanti</td><td>${q.totalWeightKg} kg / koltuk • ${q.tier.warrantyYears} Yıl OEM Garanti</td></tr>
  </table>

  <h3>2. Seçilen Mühendislik Modülleri</h3>
  <table>
    <tr><th>Modül</th><th>Ağırlık</th><th style="text-align:right">Birim Fark</th></tr>
    ${addonsRows}
  </table>

  <div class="summary">
    <div>
      <div style="font-size:12px;color:#94a3b8;">SİPARİŞ ADEDİ & İSKONTO</div>
      <div style="font-size:16px;font-weight:700;margin-top:4px;">${formatNumber(q.quantity)} Adet • ${q.discount.label}</div>
      <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">Net Birim Fiyat: $${formatNumber(q.unitNetUsd)} (≈ ₺${formatNumber(q.unitTry)})</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:11px;color:#94a3b8;">TAHMİNİ TOPLAM PROJE BEDELİ</div>
      <div class="price">$${formatNumber(q.totalUsd)}</div>
      <div style="font-size:12px;color:#94a3b8;">≈ ₺${formatNumber(q.totalTry)} + KDV</div>
    </div>
  </div>

  <button class="print-btn" onclick="window.print()">🖨️ PDF Olarak Yazdır / Kaydet</button>
</div>
</body>
</html>`;

        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const win = window.open(url, '_blank');
        if (!win) {
            // Fallback direct file download if popup blocked
            const a = document.createElement('a');
            a.href = url;
            a.download = `seat-evo-proforma-${refNo}.html`;
            a.click();
        }
        window.SeatEvo.AudioEngine?.playAiAlert();
    }

    return {
        init,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        selectTier,
        selectUpholstery,
        selectStitch,
        toggleAddon,
        setQuantity,
        testDriveCustomBuild,
        openComparisonModal,
        closeComparisonModal,
        exportProformaQuote,
        computeQuote,
        getState: () => ({ ...build, quote: computeQuote() })
    };
})();
