# İTÜ Kart Analizi

İTÜ Portal'daki kart hareketlerinden tarih aralığına göre geçiş, ziyaret süresi ve yemekhane istatistikleri üreten, tarayıcıda çalışan bağımsız bir araçtır. Herhangi bir yıla veya kişiye sabitlenmiş değildir.

## 1. Veriyi kaydet

1. [İTÜ Portal](https://portal.itu.edu.tr/) hesabına giriş yap.
2. Profilindeki **Kart Hareketleri** sayfasını aç.
3. Analiz etmek istediğin yılların **Yemekhane Hareketleri** ve **Kapı Geçişleri** bölümlerini, mümkünse bütün ayların detaylarını genişlet. Bazı veriler yalnızca açıldığında yüklenebilir.
4. Tarayıcının **Sayfayı farklı kaydet** seçeneğini kullan (masaüstünde genellikle Ctrl+S / macOS'ta Cmd+S).
5. `.mht`, `.mhtml`, `.html` veya `.htm` biçimindeki kaydedilmiş dosyayı sakla. HTML kaydediyorsan ek kaynak klasörüne ihtiyaç yoktur; yalnızca HTML dosyası yeterlidir. Telefon tarayıcısındaki mevcut MHTML kaydetme seçeneği de uygundur.

## 2. Aracı çalıştır

Repoyu indir veya klonla:

```bash
git clone https://github.com/hpul04/itu-kart-analiz.git
cd itu-kart-analiz
```

- `index.html` dosyasını güncel Chrome, Edge, Firefox veya Safari'de aç. Python, Node.js, sunucu, kurulum ve API anahtarı gerekmez.
- **Dosya seç** ile kaydettiğin dosyayı yükle. Aynı kişiye ait birden fazla dönem dosyasını birlikte de seçebilirsin; birebir kopyalar birleştirilir.
- Başlangıç, bitiş tarihini, istersen hazır yılı ve konumu seç. Bitiş tarihi dahildir.
- Başka bir kişinin verisini analiz etmek için yeni dosya seç; önceki veri kümesi değiştirilir. Farklı kişilerin dosyalarını birlikte yükleme.
- Konum grupları yanlışsa **Konum eşleştirmelerini düzenle** bölümünden turnike isimlerini uygun ortak konumlara ata.
- Özeti veya seçtiğin ayrıntılı kayıt tablosunu **CSV** olarak indir; Excel veya LibreOffice ile açabilirsin.

## 3. İstatistikler

- Kampüste ve diğer konumlarda toplam süre, eşleşen ziyaret sayısı, aktif günler.
- Konum bazında en kısa, en uzun ve ortalama ziyaret; günlük süre rekorları ve aylık süreler.
- En erken giriş, en geç çıkış, kapı kullanım sıklığı, en hızlı konum değişimleri.
- Yıllık aktivite takvimi, ay/gün/saat yoğunluğu.
- Yemekhane harcama ve bakiye yükleme toplamları, işlem tutarları ve aylık karşılaştırma.
- Tekrarlanan, eksik ve olağan dışı uzun geçiş kayıtlarının ayrı listesi.

## 4. Analiz varsayımları

- Portal tablosu tarihleri yerel duvar saati olarak yorumlanır; cihazın saat dilimine göre kaydırılmaz.
- Aynı turnike ve yönde varsayılan 5 saniye içindeki tekrarlar birleştirilir. Tolerans arayüzden değiştirilebilir. Birden fazla dosyada birebir aynı kayıtlar önce tekilleştirilir.
- Bir konumdaki giriş, sonraki uygun çıkışla eşleştirilir. Arka arkaya farklı girişler görülürse önceki giriş belirsiz sayılır; varsayımsal süre üretilmez. 24 saati aşan normal mekân / 7 günü aşan yurt eşleşmeleri incelemeye ayrılır.
- Ayazağa ve Vadi (Borsa) kapıları varsayılan olarak aynı kampüs sınırıdır. Yurt isimleri ayrı korunur ve son turnike numarası kaldırılır. Bilinmeyen mekânlar adlarına göre gruplanır. Otomatik eşleştirme kusursuz olmayabilir; arayüzden düzeltilebilir.
- Kampüs ve iç mekân süreleri örtüşebileceği için birbirine eklenmez. Kampüs toplamı yalnızca kampüs sınırı eşleşmeleridir; kampüs kaydı günü süre eşleştirmesinden farklı bir ölçüdür.
- Tarih filtresi tüm veri kümesinde eşleştirme yapıldıktan sonra uygulanır. Sınırı aşan ziyaretin sadece seçili dönemdeki süresi sayılır; tam ziyaret rekorlarına dahil edilmez.
- En hızlı konum değişimi, aynı gün içinde farklı konumlardaki ardışık çıkış ve girişin zaman farkıdır (en çok 6 saat). GPS verisi olmadığından gerçek rota, mesafe, yürüyüş hızı veya en kısa fiziksel yol hesaplanamaz.
- Yemekhane harcama adedi öğün sayısı olarak değerlendirilmez; tek işlem birden fazla öğün olabilir.
- Eksik, mükerrer veya farklı anlamda kullanılan turnike kayıtları süreleri azaltabilir ya da etkileyebilir. Sonuçları veri kalitesi bölümüyle birlikte değerlendir.

## 5. Gizlilik

Uygulama yüklenen veriyi tarayıcı belleğinde işler. İnternete veri göndermez, harici kütüphane/API kullanmaz, kalıcı tarayıcı depolaması yapmaz. Sayfa yenilenince veriler silinir. Kart numarası ve kişi adı analizde kullanılmaz.

Kendi portal dosyalarını, ekran görüntülerini veya dışa aktardığın kişisel CSV dosyalarını Git'e ekleme. `.gitignore` yaygın kişisel dosya türlerini ve veri klasörlerini dışlar.

## 6. Geliştirme ve test

- `index.html`: arayüz, CSS, MHT/HTML ayrıştırma, analiz ve CSV dışa aktarma.
- `tests/analysis.test.js`: bağımlılıksız sentetik veri ve MIME formatı testleri. Node.js 18+ ile:

```bash
node --test tests/analysis.test.js
```

Tarayıcı arayüzü üzerinde değişiklik yaparsan gerçek bir MHT/HTML örneğiyle de tarih filtresi, konum eşleştirme ve CSV indirmeyi kontrol et. Gerçek kişisel örnekleri repoya koyma.
