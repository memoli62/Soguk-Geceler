# Soğuk Geceler

- **Canlı Site Linki:** `[BURAYI SİZ YAZIN: https://<kullanici-adi>.github.io/<repo-adi>]`
- **Hazırlayan:** `[BURAYI SİZ YAZIN: Adınız Soyadınız]`
- **Ders:** YÖBİ2213 — Web Tasarımı ve Programlama (LAB Projesi)

---

## Dokunmatik kontroller

Sol kumandayla yürü, sağ tarafta sürükleyerek bak ve E ile etkileşime gir. Kaçışta KOŞ ve ZIPLA düğmelerini kullan.

## Fikir

**Soğuk Geceler**, üniversite yurdunda kalan ve aynı anda hem **BKFK (Bilim Kurgu ve Fantastik Kurgu Kulübü)** hem de **Espor Kulübü** işlerini yürütmeye çalışan bir öğrencinin gözünden oynanan, **3 perdelik (Act 1 – Act 2 – Act 3) 3B birinci şahıs (FPS) + 2B bilgisayar/telefon ekranı hibrit psikolojik gerilim** web oyunudur.

Oyunun temel fikri, kampüs ve yurt hayatının herkesin yaşadığı komik/sıradan rutinlerini (gece maç atıp yenilmek, mikrodalgada noodle ısıtmak, sabah alarmını erteleyip yoklamayı kaçırmak, kulüp başvurularındaki troll formları elemek, SKS’den afiş bastırıp yarım yamalak atılan duyuru mailine sinirlenmek) **soğuk kış gecesi gerilimi ve kademeli (Phase 1 → 2 → 3) tırmanan bir psikolojik gizemle** birleştirmektir.

---

## İmza Etkileşimi

Projenin imza etkileşimi, **3B birinci şahıs yurt dünyası ile 2B etkileşimli bilgisayar/telefon işletim sistemi arasındaki kesintisiz geçiş** ve tüm hikâyeyi birbirine bağlayan **3 farklı sonlu çok katmanlı deneyimdir**:

- **3B Yurt + Gerçek Ayna Yansıması:** Oyuncu gerçekçi yurt kuşbakışı planında (bazalı tekli yatak, ranza, banyo/tuvalet, 3 çalışma masası, gardıroplar, boydan buğulu PVC balkon camları ve pencere dışındaki gece orman otoyolundan geçen far ışıklı araçlar) birinci şahıs elleriyle dolaşır; banyo aynasına baktığında `WebGLRenderTarget` ve Three.js katman (`layers`) tekniğiyle kendi 3B karakterinin gerçek yansımasını görür.
- **2B Bilgisayar & Telefon Mini Oyunları:** Odasındaki bilgisayara oturduğunda karanlık gece temalı masaüstü açılır; burada grup sohbetinde karar verir, ikiye bölünmüş **canlı 2B Canvas minimap + sohbet moderasyonu** turnuva gözetmenliği yapar, ***Papers, Please* tarzı 8 formluk BKFK başvuru denetimi** (4 normal, 3 troll, 1 gizemli 8. kayıt) oynar ve kendi web projesini hazırlama/mail krizi akışlarını yaşar.
- **3 Farklı Son:** Act 3 finalinde çamaşırhanedeki kurutma makinesi kırılması ve gün batımındaki karlı orman sekansının ardından oyuncunun seçimine ve 30 saniyelik kaçış performansına göre **`THE DREAM END`** (mor), **`BAD ENDING`** (kırmızı) veya **`TRUE ENDING`** (yeşil) sonlarından birine ulaşılır.

---

## Görsel Dil

- **Tarz:** Sıcak/tanıdık gündüz kampüs sahneleri ile soğuk, loş ve tekinsiz gece yurt atmosferi arasında keskin bir kontrast kuruldu. Arayüzde bulanık jenerik bilim kurgu kutuları yerine **mat siyah + keskin kaydırılmış grafik katmanlı** kompakt bir diyalog ve HUD dili benimsendi.
- **Renk Paleti:**
  - Gece ve gölge tabanı: `#030608`, `#090f19`
  - Soğuk buz ve pencere/başlık tonları: `#dbedff`, `#7792ad`, `#6bbbe6`
  - Masa lambası ve etkileşim sıcak kehribarı: `#eeb16c`, `#ffbd74`
  - Bilgisayar ekranı gece laciverti: `#162c48`, `#030a13`
  - Gerilim ve Tuhaf Adam Noir vurgusu: `#b8252f`, `#c04532`
  - Son ekranları: Mor (`THE DREAM END`), Kırmızı (`BAD ENDING`), Zümrüt Yeşili (`TRUE ENDING`)
- **Yazı Tipleri:**
  - Başlıklar ve Act başlık kartları: `Georgia`, `'Times New Roman'`, `serif` (yüksek harf aralıklı gerilim tipografisi)
  - Arayüz ve diyaloglar: `'Segoe UI'`, `Arial`, `sans-serif`
  - Saatler, bildirim etiketleri ve teknik göstergeler: `monospace`
- **Görseller ve Dokular:**
  - Yayın sürümünde 3B yüzey dokuları kodla üretilir. Ağaç gövdeleri için ambientCG Bark014 (CC0) pakete dahildir.
  - Pencere buğuları, afişler, oda detayları ve finaldeki uyarı posteri prosedürel HTML5 Canvas ile üretildi; karakter portreleri ve referans tasarımlar yapay zekâ / vektör SVG desteğiyle proje içi görsel dile uyumlu hale getirildi.

---

## Teknolojiler ve Kütüphaneler

Proje hiçbir sunucu tarafı (backend) veya derleme (build/npm) adımı gerektirmeden, doğrudan tarayıcıda ve **GitHub Pages** üzerinde çalışacak şekilde saf **HTML5, CSS3 ve JavaScript** ile geliştirildi:

- **Three.js (`0.160.1`):** 3B sahneler (yurt odası, banyo/ayna yansıması, çamaşırhane, okul koridoru, SKS ofisi, sınıf, karlı gün batımı ormanı), ışıklandırma, PBR materyaller, birinci şahıs kontrolleri ve sinematik kamera geçişleri (`js/three.min.js` doğrudan yerel yükleme).
- **HTML5 Canvas 2D:** Vadi Arenası lobisi ve üç saniyelik maç, canlı turnuva minimapi, prosedürel buğulu cam/yüzey dokuları, etkinlik afişi ve final uyarı posteri.
- **Web Audio API (`js/audio.js`):** Harici telifli ses dosyalarına ihtiyaç duymadan tamamen kodla üretilen ortam sesleri ve gerilim efektleri (mikrodalga uğultusu ve zili, karın guruldaması, kapı tıklaması, korku keman gerilim notası, telefon alarmı, duş ve musluk suyu, yazıcı sesi, floresan cızırtısı, tüfek sesi ve son akorları).

### Klasör ve Dosya Mimarisi

- `index.html` — Ana giriş noktası, HUD, bilgisayar/telefon/diyalog/final arayüz iskeleti ve script yüklemeleri.
- `css/`
  - `style.css` — Ana menü, HUD, göz kapağı geçişi, kompakt grafik diyalog kutusu, bilgisayar masaüstü ve glitch efektleri.
  - `tournament.css`, `phone.css`, `applications.css`, `project.css`, `finale.css` — İlgili görev ve final arayüz stilleri.
- `js/`
  - `main.js`, `questEngine.js`, `actsData.js` — Ana oyun döngüsü, 3 Act görev motoru ve durum yönetimi.
  - `scene3d.js`, `materials.js`, `student.js`, `roommates.js`, `kitchen.js`, `cat.js` — 3B yurt odası, CC0 PBR materyal yükleyici, FPS elleri/ayna karakteri, 2 kalıcı oda arkadaşı NPC’si ve mutfak/noodle etkileşimleri.
  - `prologue.js`, `earlyFinale.js` — Act 1 prolog göz kırpma sekansı ve Act 1 03:52 kapı finali.
  - `pcOverlay.js`, `tournament.js`, `applications.js`, `project.js`, `phoneOverlay.js` — 2B bilgisayar masaüstü, turnuva gözetmenliği, *Papers, Please* başvuru ekranı, final projesi meta görevi ve akıllı telefon arayüzü.
  - `bathroomFinale.js` — Act 2 finali (kilitli tuvalet, ışık anahtarı trolü, ayna, Phase 2 fakeout jumpscare).
  - `campus.js`, `act3.js`, `frpPoster.js` — Yürünebilir kampüs koridoru, SKS ofisi, yazıcıdan 4 afiş basma ve asma sekansı.
  - `snow.js`, `finale.js` — Karlı gün batımı ormanı, 30 saniyelik kaçış ve 3 farklı son sinematiği.
  - `dialogue.js`, `audio.js` — Kompakt grafik diyalog sistemi ve Web Audio API ses motoru.
- `assets/` — Oyun içi portreler, kulüp logosu ve etkinlik afişi.

---

## Yapay Zekâ ile Nasıl Çalıştım (Senaryo & Prompt Süreci)

Bu projede iki aşamalı bir yapay zekâ iş akışı kullandım: **Antigravity** ile oyun tasarımı, 3 perdelik senaryo mimarisi, görsel referans taslakları ve denetim/prompt mühendisliği yaptım; **ChatGPT Codex** ile bu promptları adım adım koda dönüştürdüm.

### Adım Adım Kullandığım Prompt Aşamaları

1. **Temel Mimari (Senaryo Uydurmadan Motor Kurulumu):** İlk promptta yapay zekânın kendi kafasından görev uydurmasını kesin olarak yasakladım; yalnızca 3B yurt odası, çamaşırhane, 2B bilgisayar kabuğu, gerilim efekt tetikleyicileri ve boş bir 3 Act görev motoru kurdurdum.
2. **Gerçekçi Yurt Kuşbakışı Planı & Dış Mekân:** Kendi çizdiğim gerçek yurt kuşbakışı planını görsel olarak verdim; pencere dışına ormanlık gece otoyolu + geçen araç farları, boydan buğulu çift kanatlı PVC balkon camları, oda içi otel tipi banyo/tuvalet ve 2 kalıcı oda arkadaşı NPC’si (ranzada uyuyan ve Masa 2’de çalışan) eklettim.
3. **CC0 PBR Doku Kütüphanesi:** Yüzeylerin plastik görünümünden kurtulması için 13 adet gerçek fotogerçekçi ambientCG (CC0) PBR doku paketini projeye indirip normal/roughness haritalarıyla sahneye bağlattım.
4. **Act 1 Senaryo Promptları:**
   - *Prolog:* Sınıfta laptopu kapatıp çantaya koyma → koridorda arkadaşlara el sallama ve beşlik çakma → yurda girip çantayı yatağa fırlatma → `ACT 1` başlık kartı.
   - *Görev 1–4:* Bilgisayarda maç/bozgun ve diyalog → dolaptan noodle alıp mikrodalgada ısıtma → grup sohbetinde 3 seçenekli cevap ve ikiye bölünmüş canlı turnuva moderasyonu → gece `03:52`’de kapıya gelen Phase 1 Tuhaf Adam ve korku kemanı → `ACT 2`.
5. **Act 2 Senaryo Promptları:**
   - *Açılış & Görev 1:* `08:15` → `08:30` → yanlışlıkla kapatıp `11:37`’de uyanma, 9 cevapsız çağrı, doğru/yalan seçimi → duş → boşalmış okul koridorunda kenardaki cam önünde yan gözle bakan Tuhaf Adam.
   - *Görev 2–3:* 8 formluk (4 normal, 3 troll, 1 gizemli `03:52` kaydı) *Papers, Please* BKFK başvuru denetimi → kilitli tuvalet, ışık anahtarıyla oda arkadaşını trolleme, aynada ışıkların kesilmesi ve 1 saniyelik Phase 2 ters köşe jumpscare → `ACT 3`.
6. **Act 3 & Büyük Final Promptları:**
   - *Görev 1–2:* Cuma sabahı SKS’de afiş bastırma ve duyuru maili → 3 yere afiş asma → bilgisayar başında web final projesi hazırlama + yemek molası + çamaşırhane + yarım yamalak atılan ve geri çekilmeye çalışılan duyuru maili krizi.
   - *Görev 3 (Final):* Çamaşırhanede kurutma makinesinden çıkan Phase 3 Tuhaf Adam + cep saatiyle hipnoz → karlı gün batımı ormanında ikili seçim → `THE DREAM END` (mor), 30 sn kaçışta yakalanınca `BAD ENDING` (kırmızı) veya kaçışı başarınca kurtarış + yol sürüşü + ağaca çivilenmiş uyarı posteriyle `TRUE ENDING` (yeşil).

### Geliştirme Sürecindeki Gerçek Gözlemlerim ve Düzeltmelerim

- **Ajanın yanlış yaptığı ve düzelttiğim şeyler:**
  - Act 2 koridor animasyonunda ajan Tuhaf Adam’ı koridorun tam ortasına koyduğu için oyuncu adamın üstüne yürüyordu; adamı kenardaki camın önüne çekip koridorun sonuna ikili cam kapı ekleterek sahneyi gerçekçi hale getirdik.
  - İlk kurutma makinesi finalinde Tuhaf Adam’ın ayakları zemine gömülüyor ve hipnoz saati gövdesinin içine giriyordu; `Box3` tabanlı zemin hizalaması ve ileri uzanmış kol koordinatıyla düzelttik.
  - İlk final sinematiğinde araba camları ve silah kadrajı bozuk çıktığı için büyük finali tek devasa prompt yerine 3 ayrı odaklanmış tura bölerek (Karakter Rig’i → Çamaşırhane & Karlı Orman → True Ending Sinematiği) yeniden kurguladım.
- **Kabul etmediğim öneriler / tasarım kararları:**
  - İlk diyalog UI denemesi Persona 5’in tırtıklı konuşma balonunun fazla birebir kopyası ve ekranı kaplayacak kadar büyüktü; ikinci deneme ise fazla jenerik bulanık cam ("AI slop") havasındaydı. İkisinin ortasında, kompakt ve mat grafik katmanlı özgün **Soğuk Geceler** arayüz tasarımında karar kıldım.
  - Tuhaf Adam’ın ilk geceden abartılı canavar gibi görünmesini reddettim; psikolojik gerilimi korumak için **Phase 1 → Phase 2 → Phase 3** şeklinde kademeli değişen bir sistem kurdurdum.

---

## Kontroller ve Sunum / Test Kısayolları

- **Masaüstü:** `W A S D` hareket, `Fare` etrafa bakma, `E` etkileşim, `Sol Tık` diyalog ilerletme, `Shift` koşma (kaçış), `Space` zıplama (kaçış), `ESC` bilgisayardan çıkma / duraklatma.
- **Mobil / Dokunmatik:** Ekran dokunmatik kontrol butonları ile desteklenir.
- **Sunum / Bölüm Geçiş Kısayolları (Tarayıcı Konsolu):**
  - `window.startAct2()` — Act 2 açılışına geçer.
  - `window.startAct2Quest3()` — Act 2 tuvalet finaline geçer.
  - `window.startAct3()` — Act 3 SKS görevine geçer.
  - `window.startAct3Quest2()` — Act 3 web projesi / çamaşırhane / mail görevine geçer.
  - `window.startAct3Finale()` — Act 3 Büyük Final sekansına geçer.

---

## Zorluklar ve Öğrendiklerim

- Büyük ve çok sahneli bir 3B web oyununu tek seferde yapay zekâya yazdırmak yerine, önce sağlam bir altyapı kurup sonra **küçük, net ve test edilebilir görev parçalarıyla** ilerlemenin çok daha hatasız sonuç verdiğini gördüm.
- `file://` protokolünde tarayıcıların CORS kısıtlamaları, GitHub Pages’te Linux dosya adı büyük/küçük harf duyarlılığı ve Pointer Lock ile 2B arayüz geçişleri arasındaki odak çakışmalarını çözmeyi öğrendim.
- 3B karakterlerde zemin hizalaması (`Box3`), ayna yansıması (`WebGLRenderTarget` + `layers`) ve gerçekçi PBR haritaları (`NormalGL`, `Roughness`) yönetmenin sahne kalitesini nasıl değiştirdiğini deneyimledim.

---

## Kaynaklar ve Lisanslar

- **Three.js (`v0.160.1`):** [threejs.org](https://threejs.org/) — MIT Lisansı.
- **Geliştirmede kullanılan CC0 PBR 3B Dokular (`assets/textures/cc0/`):** [ambientCG](https://ambientcg.com/) — **CC0 1.0 Evrensel (Kamu Malı)** lisansı:
  - `WoodFloor051`, `Plaster001`, `Concrete034`, `Tiles141`, `Tiles139`, `Wood096`, `Wood097`, `Marble012`, `Fabric030`, `Metal049A`, `Asphalt033`, `Bark014`, `Ground111` (yayına dahil edilen haritalar `assets/textures/cc0/manifest.json` içindedir).
- **Ses Efektleri:** Harici telifli ses dosyası kullanılmamıştır; tüm efektler ve ortam sesleri tarayıcı içi **Web Audio API** ile prosedürel olarak üretilmektedir.
- **Görseller ve Portreler:** Proje için yapay zekâ ve HTML5 Canvas / SVG kullanılarak özgün olarak üretilmiştir.
