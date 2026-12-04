# 🚗 Seat Evo Pro — 3D Otomotiv Koltuk Yarışı, Dayanım Testi & Konfigüratör

> **"Motorun ne kadar güçlü olursa olsun, koltuk takımın yola uygun değilse o yarışı tamamlayamazsın!"**

**Seat Evo Pro**, otomotiv koltuk üreticileri, Ar-Ge sunumları ve fuar/vitrin gösterimleri için hazırlanmış **3D interaktif bir oyun + koltuk showroom (mağaza) uygulamasıdır**.

Bu proje yalnızca "süs amaçlı bir 3D ekran" değildir; iki net amacı vardır:
1. **🏁 Oyun & Dayanıklılık Testi:** Kullanıcıyı 4 farklı koltuk aşamasından geçirerek (Ahşap Tabure → Çelik Karkas → Poliüretan Sünger → Otonom VIP Deri Koltuk) **kalitesiz bir koltuğun yolda neden başarısız olduğunu** ve **iyi bir koltuğun sürüşü nasıl kurtardığını** 5 çarpma hakkı, turbo, yıldızlar ve tamir kitleriyle eğlenceli bir oyun havasında deneyimletir.
2. **🎨 3D Koltuk Tasarım & Satış Stüdyosu (Showroom):** Koltuk satın almak isteyen bireysel müşterilerin veya toplu alım yapan araç firmalarının, 360° dönen 3D koltuğun deri rengini, dikişini ve güvenlik donanımlarını canlı seçip **anında fiyat/teklif** oluşturmasını ve kendi tasarladıkları koltuğu doğrudan piste çıkarıp test etmesini sağlar.

---

## 📸 Projeden Canlı Ekran Görüntüleri

### 1. Sade ve Sinematik Giriş Ekranı
Kullanıcı uygulamayı açtığında karşısına iki net seçenek çıkar: **Oyuna Başla** veya doğrudan **3D Koltuk Tasarla & Teklif Al**.
![Giriş Ekranı](docs/screenshots/01-start-screen.png)

### 2. Ferah & Oyun Odaklı Kokpit Arayüzü (Step 1 — Ahşap Tabure)
Eski karmaşık ekran yerine göz yormayan, tertemiz bir oyun HUD'u tasarlandı:
- **Sol Üst:** Koltuk adı, **5 Can Kalkanı (`🛡️🛡️🛡️🛡️🛡️`)**, çarpma sayacı (`0/5`) ve **⚡ Turbo Barı (`[SPACE]`)**.
- **Üst Orta:** Etap hedef mesafesi ve ilerleme çubuğu.
- **Sağ Üst:** Hız (`km/h`), Temiz Geçiş Serisi (`x0`), Skor, **🏆 Kişisel Rekor** ve **kilitli koltuk butonları (`1`, `🔒2`, `🔒3`, `🔒4`)**.
- **Alt Orta:** Tek satırda sade araç çubuğu (`Kamera`, `X-Ray`, `Grafikler`, `Etiket`, `Tasarla`, `Kıyasla`, `Ses`) ve sağ altta **AI Asistan**.
![Temiz Oyun Arayüzü](docs/screenshots/02-gameplay-hud.png)

### 3. Canlı Sensör & Grafik Paneli (İsteğe Bağlı `[T]`)
Grafikler varsayılan olarak gizlidir, böylece sürüş ekranı ferah kalır. Alt çubuktan **`📈 GRAFİKLER`** butonuna (veya `T` tuşuna) bastığınızda sol tarafta canlı **Sarsıntı Osiloskopu**, **2D Koltuk Basınç Haritası** ve **Viraj G-Kuvveti Radarı** açılır.
![Canlı Telemetri Grafikleri](docs/screenshots/03-telemetry-stage3.png)

### 4. 3D Koltuk Konfigüratörü & Teklif Stüdyosu (`[K]`)
360° dönen stüdyoda koltuk modelini, deri rengini (örneğin **Konyak Taba Deri**), kontrast dikiş & LED rengini (**Altın Lüks**), ek donanımları ve sipariş adedini canlı seçebilirsiniz. Sağ altta birim fiyat, ağırlık, garanti ve toplam toplu alım teklifi anında güncellenir.
![3D Koltuk Konfigüratörü](docs/screenshots/04-configurator-360.png)

### 5. Termal & İskelet X-Ray Modu (`[X]`) + AI Mühendis & Satış Asistanı
**X-Ray Modu** açıldığında koltuk dış derisi yarı saydam olur; iç çelik iskelet kafesi ve oturma yüzeyindeki **37°C karbon-fiber ısıtıcı bobinler** görünür hale gelir. Sağ alttaki **AI Asistan** hem canlı sürüş verilerini hem de seçili koltuğun fiyat/teklif bilgilerini bilir ve sohbetten verilen komutları uygular.
![X-Ray ve AI Asistan](docs/screenshots/05-vip-xray-chat.png)

### 6. Koltuk Modelleri Karşılaştırma Tablosu (`📊 KIYASLA`)
Tüm koltuk modellerinin sarsıntı seviyesi, konfor, akıllı özellikler, ağırlık, garanti ve başlangıç fiyatı açısından sade ve anlaşılır karşılaştırması.
![Model Karşılaştırma Tablosu](docs/screenshots/06-compare-table.png)

---

## 🎮 Oyun Nasıl Oynanır? (Arcade Yarış Kuralları & Mekanikler)

1. **🚦 `3 - 2 - 1 - BAŞLA!` Yarış Geri Sayımı & Süre:**
   - Her etap heyecanlı bir yarış geri sayımıyla başlar (geri sayımda `W` basılı tutarsan hızlı kalkış yaparsın!).
   - Üstteki kronometre süreni tutar; etabı az çarpmayla bitirerek **⭐ / ⭐⭐ / ⭐⭐⭐ (3 Yıldız)** kazanırsın.
2. **🏎️ 3 Şeritli 3D Trafik & `⚡ KIL PAYI SOLLAMA` Kombo Sistemi:**
   - Yolda seninle birlikte ilerleyen, kırmızı stop lambalı **3D trafik araçları** vardır.
   - Yüksek hızda bir trafik aracının hemen yanından sıyrıldığında **`⚡ KIL PAYI SOLLAMA!`** tetiklenir; kombo çarpanın (`x1 → x5`) artar, ekstra puan, **🪙 Kredi** ve **+%16 Nitro** kazanırsın!
3. **🚀 Asfalt Üstü Neon Hız Bantları (`>>>`) & `⚡ NITRO [SPACE]`:**
   - Asfalt üzerindeki parlak cyan hız bantlarının üzerinden geçince araç anlık süper hızlanmaya geçer, kamera açısı genişler ve kenarlardan **3D hız çizgileri (warp streaks)** akar!
   - Sol alttaki **6-Vitesli Yarış Takometresi** gerçek zamanlı devir (RPM), vites (`1–6`), hız (`280+ km/h`) ve Nitro barını gösterir.
4. **🛡️ 5 Çarpma Hakkı & Sıkı Game Over Kuralı (`0 / 5 Çarpma`):**
   - **3. çarpmada (`3/5`):** Sarı hasar uyarısı çıkar.
   - **4. çarpmada (`4/5`):** Kırmızı acil **SON CAN** alarmı yanar.
   - **5. çarpmada (`5/5`):** **💀 GAME OVER!** Oyun biter ve **yeni koltuğa kesinlikle geçilemez** — etabı tekrar oynayarak geçmen gerekir.
5. **⭐ Yolda Toplanabilir 3 Farklı Power-Up:**
   - **⭐ Altın Coin:** `+100 Puan`, `+25 🪙 Kredi` ve `+%32 Nitro` verir.
   - **🛡️ Mavi Enerji Kalkanı:** Kabin etrafında parlayan koruma kalkanı açar ve **sonraki 1 çarpmayı sıfır hasarla engeller!**
   - **🔧 Yeşil Tamir Kiti:** `+60 Puan` verir ve kaybettiğin **1 Can Kalkanını onarır (`-1 Çarpma`)**!
6. **🏁 3D Damalı Bitiş Kapısı (`FINISH`) & 🔒 Kilitli Koltuk Evrimi:**
   - Son 135 metrede yolun ilerisinde fiziksel **3D Damalı `FINISH` Kapısı** görünür; içinden geçerek bölümü tamamlar, yıldızlarını alır ve bir sonraki koltuğun kilidini açarsın!
7. **🎵 6-Vites Motor Sesi & Prosedürel Synthwave Yarış Müziği:**
   - Harici dosya olmadan Web Audio API ile her vites geçişinde değişen motor devri, dinamik synthwave bas ritmi, Kıl Payı geçiş sesi ve kalkan efektleri üretilir.

---

## 📚 Bilmeyenler İçin Teknik & Ticari Terimler Sözlüğü

Projede ve otomotiv sektöründe geçen bütün terimlerin **en sade, anlaşılır Türkçe açıklamaları**:

| Terim | Ne Anlama Gelir? (Basit Anlatım) | Bu Projede Nasıl Çalışır? |
| :--- | :--- | :--- |
| **ROI (Yatırım Getirisi)** | İngilizce *"Return on Investment"* kısaltmasıdır. Türkçesi: **"Ödediğim paranın karşılığını bana ne kadar kazanç/fayda olarak geri veriyor?"** Örneğin; ucuz koltuk çabuk bozulur, sürücüyü yorar ve sık masraf çıkarır; kaliteli koltuk başta biraz pahalı olsa da 10 yıl garanti ve düşük sarsıntıyla uzun vadede çok daha kârlı olur. | **Karşılaştırma Tablosu (`📊 KIYASLA`)** üzerinden her koltuğun fiyatını, garanti süresini, ağırlığını ve sarsıntı azaltma oranını yan yana görüp hangisinin daha mantıklı olduğunu kolayca kıyaslarsınız. |
| **Proforma Teklif** | Satış öncesinde müşteriye sunulan **"resmi ön fiyat teklifi belgesi"** demektir. İçinde seçilen ürün, adet, iskonto (indirim) ve toplam tutar yazar. | Konfigüratörde **`📄 TEKLİF YAZDIR`** butonuna bastığınızda tarihli, teklif numaralı, PDF olarak kaydedilebilen hazır teklif belgesi üretir. |
| **B2B / B2C ve OEM** | **B2C:** Tekil son kullanıcıya satış. **B2B:** Şirketten şirkete toplu satış. **OEM:** Otomobil üreten ana fabrikalar (ör. Toyota, Ford, Togg gibi). | Konfigüratörde **1 adet** seçerseniz bireysel (B2C) fiyat, **50 – 2500 adet** seçerseniz fabrikalara/filolara özel kademeli toplu alım indirimi (`%8 → %28`) hesaplanır. |
| **ISO 2631 & RMS (`m/s²`)** | Uluslararası **araç içi titreşim ve sarsıntı sağlık standardıdır**. Sayı ne kadar **küçükse** koltuk o kadar konforludur. `8.4 m/s²` çok sert ve bel ağrıtan sarsıntı, `0.62 m/s²` ise neredeyse hiç hissedilmeyen lüks sürüş demektir. | Canlı Grafik Panelindeki (`[T]`) **Osiloskop** kırmızı çizgiyle yolun sarsıntısını, mavi çizgiyle koltuğun bunu ne kadar yumuşattığını anlık gösterir. |
| **OSB 4-Köşe Vision & SHM** | Koltuğun metal iskeletindeki 4 ana kaynak noktasının fabrikada yapay zeka kameralarıyla (**Vision**) kontrol edilmesi ve yol testinde sensörlerle (**SHM — Yapısal Sağlık İzleme**) takip edilmesidir. | **Step 2 (Çelik Karkas)** etabında taşa çarparsanız 4. kaynak noktasında uyarı çıkar; **`[R]`** tuşuyla kalibre edip `+50 Puan` kazanırsınız. |
| **Poliüretan (PU) Sünger & `kPa` Basınç Haritası** | Koltuğun içine konulan özel yoğunluklu süngerdir. `kPa`, viraja girdiğinizde vücudunuzun koltuğun sağ/sol yanına yaptığı **basınç birimidir**. | **Step 3** etabında viraja girdikçe koltuğun yan süngerleri 3D sahnede turuncuya döner ve sol paneldeki 2D ısı haritasında basıncın hangi tarafa kaydığı canlı görünür. |
| **Başlık OCR Damga Okuma** | **OCR (Optik Karakter Tanıma)**, kamera görüntüsündeki yazı/kod/damgayı yapay zekanın otomatik okumasıdır. | Step 3'te başlık demirindeki üretim damgasının kamera tarafından `%98.9` doğrulukla onaylandığını gösterir. |
| **Aktif Pnömatik Yan Destek (Bolster)** | Koltuğun sağ ve sol yanındaki kanatlardır. Virajda savrulmamanız için içindeki hava yastıkları şişerek sizi sarar. | **Step 4 (VIP)** etabında virajlarda veya **SPORT** modunda 3D koltuğun yan kanatları **fiziksel olarak içe doğru kapanır**. |
| **X-Ray Modu (`[X]`)** | Röntgen görünümü gibi koltuğun dış kaplamasını şeffaf yapıp iç mekanizmasını görme modudur. | **`[X]`** tuşuna basınca derinin altındaki çelik iskelet kafesi ve 37°C ısıtıcı teller görünür. |

---

## 🗺️ 4 Koltuk Aşaması ve Ortamları

| Etap | Koltuk Modeli | Test Yolu & Engeller | Sarsıntı Azaltma | Öne Çıkan Teknoloji |
| :---: | :--- | :--- | :---: | :--- |
| **Step 1** | **Ahşap Tabure** *(Başlangıç)* | Bozuk Asfalt — Trafik Konileri & Hız Şeritleri | `%8` *(Çok Sert)* | Referans Sarsıntı Ölçümü |
| **Step 2** | **OSB Çelik Karkas** *(🔒 Kilitli)* | Toprak Parkur — Kaya Engelleri | `%35` *(Sert Metal)* | 4-Köşe Kaynak Sensörü + `[R]` Kalibrasyon |
| **Step 3** | **Akçalar Poliüretan Sünger** *(🔒 Kilitli)* | Dağ Geçidi — Keskin Viraj Şikanları | `%76` *(Yumuşak)* | Canlı `kPa` Basınç Haritası + Başlık OCR |
| **Step 4** | **Executive VIP Akıllı Kabin** *(🔒 Kilitli)* | Gece Otoyolu — Farlar, Yağmur & Su Birikintileri | `%93` *(Lüks)* | Dinamik Fırtına + Otonom 37°C Isıtma + Fiziksel Yan Destek + Comfort/Sport/Eco Modu |

---

## 🤖 AI Mühendis & Satış Asistanı (Chatbot)

Sağ alt köşedeki **`🤖 AI ASİSTAN`** butonuyla açılan akıllı asistan:
- **İnternet veya API anahtarı olmadan 100% çalışır** (dahili Akıllı Telemetri & Satış Motoru sayesinde).
- İsterseniz kendi **Google Gemini**, **OpenAI** veya yerel **Ollama** anahtarınızı `.env` dosyasına ekleyerek gerçek LLM'e bağlayabilirsiniz (API anahtarınız tarayıcıya ve GitHub'a **asla** sızmaz).
- **Türkçe Sesli Yanıt (`🔊`):** İsterseniz cevapları sesli olarak okur.
- **Canlı Sistem Tanılama (`🛠️`):** Bilgisayarınızın anlık FPS değerini, ekran kartı (WebGL) bilgisini ve sensör durumunu tek tıkla raporlar.
- **Sohbetten Doğrudan Komut Çalıştırır!** Aşağıdaki ifadeleri sohbete yazmanız yeterli:
  - `"Konyak deri yap"` / `"Bordo deri yap"` / `"Krem deri yap"` → 3D koltuğun derisini canlı değiştirir!
  - `"Konfigüratörü aç"` / `"Karşılaştır"` / `"Teklif indir"` → Satış stüdyosu ve proforma teklifi açar!
  - `"X-Ray aç"` / `"360 kamera aç"` / `"Ön kamera"` / `"Kokpit kamera"` → Kamera ve görünümü değiştirir!
  - `"Fiyat nedir?"` / `"Sürüşümü analiz et"` / `"Sistem tanılama"` → Canlı verilerle ayrıntılı yanıt verir!

---

## 🏗️ Kod Yapısı ve Dosyaların Görevleri

Proje tek bir karmaşık dosya yerine, her görevin ayrıldığı temiz ve modüler bir yapıda yazılmıştır:

```mermaid
flowchart TD
    UI["index.html & src/css/styles.css (Arayüz & Cam HUD)"] --> MAIN["src/js/main.js (Oyun Motoru, 5 Can, Turbo, Kamera)"]
    MAIN --> CFG["src/js/config.js (Etap Verileri & Ürün Kataloğu)"]
    MAIN --> SCN["src/js/scene.js (3D Dünya, Virajlı Yol, Yıldız & Tamir Kiti)"]
    MAIN --> SEAT["src/js/seats.js (4 Koltuk Modeli, Canlı Deri Boyama & X-Ray)"]
    MAIN --> TEL["src/js/telemetry.js (Canlı Osiloskop, Basınç Haritası, G-Radar)"]
    MAIN --> CONF["src/js/configurator.js (3D Konfigüratör & Proforma Teklif)"]
    MAIN --> AUD["src/js/audio.js (Web Audio Motor, Yağmur & Oyun Sesleri)"]
    MAIN --> BOT["src/js/chatbot.js (AI Asistan & Komut Yürütücü)"]
    BOT -->|"Opsiyonel Güvenli Proxy"| SRV["server.js (.env Okur, API Key Gizler)"]
    SRV --> LLM["Gemini / OpenAI / Ollama"]
```

| Dosya | Görevi |
| :--- | :--- |
| `index.html` | Ana uygulama sayfası (GitHub Pages ile doğrudan yayınlanabilir) |
| `seat_evo.html` | Eski dosya adıyla açanlar için otomatik `index.html` yönlendirmesi |
| `src/css/styles.css` | Glassmorphism (buzlu cam) paneller, X-Ray tarama çizgileri, toast ve animasyonlar |
| `src/js/config.js` | 4 etabın kuralları, 5 çarpma limiti, turbo hızları ve 3D Showroom ürün kataloğu |
| `src/js/scene.js` | Three.js 3D dünya, kıvrılan yol, gece farları, 3D kıvılcımlar, yıldız & tamir kitleri, kokpit içi canlı ekran |
| `src/js/seats.js` | 4 aşamalı 3D koltuklar, kapitone Nappa deri doku üreteci, canlı renk değiştirme, fiziksel yan destek hareketi ve X-Ray |
| `src/js/telemetry.js` | HTML5 Canvas 2D ile gerçek zamanlı Osiloskop, Basınç Isı Haritası ve G-Force Radarı |
| `src/js/configurator.js` | 3D Koltuk Konfigüratörü, toplu alım indirim hesaplayıcı ve yazdırılabilir Proforma Teklif üretici |
| `src/js/audio.js` | Harici ses dosyası olmadan tarayıcıda motor, titreşim, yağmur, yıldız ve Game Over sesi üreten Web Audio motoru |
| `src/js/chatbot.js` | Canlı sürüş + fiyat bilgili AI Asistan, sistem tanılama ve sohbet komutları |
| `src/js/main.js` | Frame-rate bağımsız (`deltaTime`) fizik döngüsü, 5 çarpma kuralı, kilitli etaplar, skor/rekor ve kamera yönetimi |
| `server.js` | Harici kütüphane (`npm install`) gerektirmeyen Node.js sunucu + güvenli `.env` LLM API Proxy |
| `.env.example` / `.gitignore` | Gizli API anahtarlarını GitHub'dan koruyan güvenlik yapılandırması |

---

## 🚀 Kurulum ve Çalıştırma

### Yöntem 1: En Kolay Yol (Kurulumsuz — Çift Tıkla Aç!)
1. Projeyi indirin:
   ```bash
   git clone https://github.com/hndnacar/steave.git
   cd steave
   ```
2. **`index.html`** dosyasına çift tıklayıp Chrome / Edge / Firefox ile açın.
   *(Tüm 3D grafikler, sesler, oyun kuralları, 3D konfigüratör ve çevrimdışı AI Asistan hiçbir kurulum gerektirmeden anında çalışır!)*

### Yöntem 2: Gerçek LLM (Gemini / OpenAI / Ollama) ile Yerel Sunucuda Çalıştırma
Bilgisayarınızda **Node.js 18+** varsa `npm install` bile yapmadan çalıştırabilirsiniz:
1. Örnek ortam dosyasını `.env` olarak kopyalayın:
   ```bash
   cp .env.example .env
   ```
2. `.env` dosyasını açıp kullanmak istediğiniz sağlayıcıyı yazın:
   ```env
   PORT=3000
   LLM_PROVIDER=gemini
   GEMINI_API_KEY=buraya_gizli_api_anahtarinizi_yazin
   GEMINI_MODEL=gemini-2.0-flash
   ```
3. Sunucuyu başlatın:
   ```bash
   npm start
   ```
4. Tarayıcıda **`http://localhost:3000`** adresini açın.

> 🔒 **API Güvenliği:** `.env` dosyası `.gitignore` listesinde olduğu için GitHub'a **kesinlikle gönderilmez**. Ayrıca `server.js`, tarayıcıdan `.env` veya `server.js` dosyasına doğrudan erişim isteklerini `403 Forbidden` ile engeller.

---

## ⌨️ Klavye Kısayolları

| Tuş | İşlev |
| :---: | :--- |
| `W` / `S` veya `↑` / `↓` | Gaz / Fren |
| `A` / `D` veya `←` / `→` | Sağa / Sola Direksiyon (Engellerden Kaçınma) |
| `SPACE` veya `SHIFT` | **⚡ Turbo Hızlandırma** |
| `C` | Kamera Değiştir (`Kokpit` → `360° Lab` → `Ön Kabin`) |
| `K` | **🎨 3D Koltuk Konfigüratörü & Teklif Stüdyosu** |
| `X` | **🔬 X-Ray (İç İskelet & Isıtıcı) Modu** |
| `T` | **📈 Canlı Grafik & Sensör Paneli** |
| `V` | 3D Etiketleri Göster / Gizle |
| `M` | Sesleri Aç / Kapat |
| `R` | Step 2 — Kaynak Sensörü Kalibrasyonu (`+50 Puan`) |
| `H` | Step 4 — 37°C Isıtma & Ambiyans Manuel Kontrol |

---

## 📄 Lisans
MIT Lisansı ile sunulmuştur. Eğitim, sunum, fuar ve Ar-Ge vitrin amaçlı serbestçe kullanılabilir ve geliştirilebilir.
