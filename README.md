# İTÜ Kart Analizi

İTÜ Portal'daki kart hareketlerinden tarih aralığına göre geçiş, ziyaret süresi ve yemekhane istatistikleri üreten, tarayıcıda çalışan bağımsız bir araçtır.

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
- Başlangıç, bitiş tarihini ve istersen hazır yılı seç. Bitiş tarihi dahildir. Konuma göre arama, detaylı kayıtlar bölümündedir.
- Başka bir kişinin verisini analiz etmek için yeni dosya seç; önceki veri kümesi değiştirilir. Farklı kişilerin dosyalarını birlikte yükleme.
- Konum grupları yanlışsa **Veri kalitesi ve gelişmiş ayarlar → Konum eşleştirmelerini düzenle** bölümünden turnike isimlerini uygun ortak konumlara ata.
- Özeti veya seçtiğin ayrıntılı kayıt tablosunu **CSV** olarak indir; Excel veya LibreOffice ile açabilirsin.

## 3. İstatistikler

- Kampüs kapısından giriş yapılan farklı günler, giriş sayısı, en erken giriş, en geç çıkış ve giriş kapıları.
- Kütüphane ve diğer iç mekânlar için toplam eşleşen süre, giriş günü, ziyaret sayısı, en kısa, en uzun ve ortalama ziyaret, en erken giriş, en geç çıkış ve en uzun gün.
- Kütüphane süresinin ve kampüs giriş günlerinin aylık dağılımı; kampüs giriş takvimi.
- Yemekhane harcamaları ile mekân çıkış/giriş kayıtları arasındaki gözlenen zaman aralıkları (en kısa, ortanca ve en uzun).
- Yurt hareketleri ayrı; ham kayıtlar, hatalı eşleşmeler ve gelişmiş ayarlar katlanabilir bölümlerde.

## 4. Analiz varsayımları

- Portal tablosu tarihleri yerel duvar saati olarak yorumlanır; cihazın saat dilimine göre kaydırılmaz.
- Aynı konumdaki aynı turnike ve yönde varsayılan 5 saniye içindeki tekrarlar birleştirilir. Aynı turnike/yönde biri tam dakika, diğeri saniyeli ve fark en fazla 90 saniye olan komşu kayıtlar muhtemel kopya olarak değerlendirilir; saniyeli kayıt korunur. Bu sezgisel düzeltme ve yakın tekrar toleransı gelişmiş ayarlardan değiştirilebilir. Birden fazla dosyada birebir aynı kayıtlar önce tekilleştirilir.
- Bir konumdaki giriş, sonraki uygun çıkışla eşleştirilir. Arka arkaya farklı girişler görülürse önceki giriş belirsiz sayılır; varsayımsal süre üretilmez. 24 saati aşan normal mekân / 7 günü aşan yurt eşleşmeleri incelemeye ayrılır. İç mekândaki eşleşme aralığında kampüsten çıkış veya başka konuma giriş görülürse süre belirsiz sayılır.
- Ayazağa ve Vadi (Borsa) kapıları varsayılan olarak aynı kampüs sınırıdır. Yurt isimleri ayrı korunur ve son turnike numarası kaldırılır. Bilinmeyen mekânlar adlarına göre gruplanır. Otomatik eşleştirme kusursuz olmayabilir; arayüzden düzeltilebilir.
- Kampüse giriş günü, yalnızca kampüs kapılarında giriş kaydı bulunan benzersiz tarihtir. Çıkış yapılan ancak giriş basışı olmayan günler ve yurt hareketleri bu sayıya dahil değildir. Kampüs ve iç mekân süreleri örtüşebileceği için birbirine eklenmez. Kampüs süre eşleşmeleri yalnızca gelişmiş bölümde gösterilir; gerçek toplam kampüs süresi olarak yorumlanmaz. Yurt kart hareketi günleri yurtta kalınan gece sayısı değildir.
- Erken/geç saat rekorlarında varsayılan faaliyet günü 07:00–ertesi gün 07:00 olarak alınır. Bu nedenle 23:59, 00:03'ten; 00:03 de 06:00'dan önce gelir. Sıralama yalnızca kartın kayıtlı saatine dayanır, ziyaret uzunluğundan veya giriş tarihinden etkilenmez. Eşleşmeyen ama kayıtlı geçişler de saat rekorunda kullanılabilir; süreleri tahmin edilmez. Gelişmiş ayarlardan gün başlangıcı değiştirilebilir; tarih filtresi ve giriş günü sayımı gerçek takvim tarihleriyle çalışmaya devam eder. En kısa ve uzun ziyaretlerde her iki zaman damgası gösterilir.
- Tarih filtresi tüm veri kümesinde eşleştirme yapıldıktan sonra uygulanır. Sınırı aşan ziyaretin sadece seçili dönemdeki süresi sayılır; tam ziyaret rekorlarına dahil edilmez.
- Mekân aralığı aynı gün içinde farklı kampüs içi konumlardaki ardışık çıkış → giriş, çıkış → yemekhane harcaması veya yemekhane harcaması → giriş zaman farkıdır (en çok 3 saat). Kampüs ve yurt kapıları aradaki kayıt zincirini keser. Yemekhane kaydı bir işlem anıdır; mekânda geçirilen süre veya yürüyüş süresi değildir. GPS verisi olmadığından fiziksel yol ve mesafe hesaplanamaz.
- Yemekhane harcama adedi öğün sayısı olarak değerlendirilmez; tek işlem birden fazla öğün olabilir.
- Eksik, mükerrer veya farklı anlamda kullanılan turnike kayıtları süreleri azaltabilir ya da etkileyebilir. Sonuçları veri kalitesi bölümüyle birlikte değerlendir.

## 5. Gizlilik

Uygulama yüklenen veriyi tarayıcı belleğinde işler. İnternete veri göndermez, harici kütüphane/API kullanmaz, kalıcı tarayıcı depolaması yapmaz. Sayfa yenilenince veriler silinir. Kart numarası ve kişi adı analizde kullanılmaz.

## 6. Geliştirme ve test

- `index.html`: arayüz, CSS, MHT/HTML ayrıştırma, analiz ve CSV dışa aktarma.
- `tests/analysis.test.js`: bağımlılıksız sentetik veri ve MIME formatı testleri. Node.js 18+ ile:

```bash
node --test tests/analysis.test.js
```


