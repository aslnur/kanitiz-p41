# Tedarikçi Sürdürülebilirlik Kanıt Portalı

P41 · Yazılım Geliştirme Gereksinimleri ve Proje Yönetimi final projesi
Aslınur Kırkpınar · 2303013079

Tedarikçinin her "Evet" beyanını bir belgeye, belgeyi bir sürüme, sürümü de bir inceleme kararına bağlayan ders prototipi. Firmalar, kişiler ve belgeler kurgusaldır.

## Çalıştırma

Node.js 20.9 veya üstü gerekir. Veritabanı ve ortam değişkeni gerekmez.

```bash
npm install
npm run dev        # http://localhost:3000
```

## Demo hesapları

Parola hepsinde `demo2026`.

| Kullanıcı adı | Rol | Gösterdiği durum |
|---|---|---|
| `uzman` | Satın alma uzmanı | Tüm tedarikçiler, inceleme ve raporlar |
| `metal` | KOBİ | Belgeleri tam |
| `ambalaj` | KOBİ | İki beyan kanıtsız |
| `elektrik` | KOBİ | Bir belgenin süresi dolmuş |
| `plastica` | KOBİ | Belge v2'ye güncellenmiş |
| `tessile` | KOBİ | İnceleme sürüyor |
| `yonetici` | Yönetici | Hesaplar ve soru şablonu (salt okunur) |

## 3 dakikalık demo

1. `/sunum` sayfasını ok tuşlarıyla geçin.
2. `ambalaj` ile girin, S06 için önce 4 MB'tan büyük bir dosya deneyin, sonra `ornek-belgeler/` klasöründen bir PDF yükleyin.
3. Aynı tarayıcıda `uzman` ile girin, Örnek Ambalaj anketinde S06'yı onaylayın.
4. Raporlar sayfasında belgenin kaynağını açın.
5. `metal` ile girip `/belge/ambalaj-s01` adresini açın: 403 görünür ve deneme denetim izine yazılır.

## Klasörler

| Yol | İçerik |
|---|---|
| `lib/kurallar.ts` | Bütün iş kuralları (saf fonksiyonlar) |
| `lib/ornek-veri.json` | 5 tedarikçi, 50 beyan |
| `ornek-belgeler/` | 42 sentetik PDF |
| `app/api/` | Oturum, dosya denetimi, yetkili belge erişimi, örnek ERP |
| `testler/` | Kabul testleri ve `ekran/` altında kanıt görüntüleri |
| `docs/` | Proje raporu |

## Testler

```bash
npm test                                   # iş kuralları
npx playwright install chromium            # yalnızca ilk sefer
npm run build && npm run test:e2e          # tarayıcıda kabul testleri
ADRES=https://ornek.vercel.app npm run test:e2e   # yayındaki adreste
```

## Vercel'de yayınlama

1. Bu klasörü bir GitHub deposuna gönderin.
2. Vercel'de **Add New → Project** ile depoyu seçin, ayarları değiştirmeden yayınlayın.
3. Çıkan adresi gizli pencerede açıp `uzman` hesabıyla deneyin.

## Bilinen sınırlar

- Kayıtlar ve yüklenen dosyalar yalnızca o tarayıcıda saklanır (localStorage ve IndexedDB). Sunucu dosyayı denetler, SHA-256 özetini hesaplar, saklamaz.
- İş kuralları tarayıcıda çalışır. Örnek belgelerin erişim yetkisini ise sunucu denetler.
- Hesaplar ve parola bilerek sabittir. Gerçek kullanıcı veya belgeyle kullanılmamalıdır.
- "Demoyu sıfırla" düğmesi, denetim izi dahil o tarayıcıdaki tüm demo kayıtlarını ilk hâline döndürür.
- Belgenin gerçekliği otomatik doğrulanmaz; kararı uzman verir.
- Belgenin başka ankette yeniden kullanımı (FG-07) bu sürümde yoktur.

## Dönem takvimi (07.12.2026 – 29.12.2026)

| Tarih | İş |
|---|---|
| 07–13 Aralık | Konu, şablon ve ihtiyaç incelemesi |
| 14–19 Aralık | Hedefler, gereksinimler, mimari ve veri modeli |
| 20–21 Aralık | Prototip, örnek belgeler ve kabul testleri |
| 22–24 Aralık | Vercel yayını ve yayındaki adreste test |
| 25–27 Aralık | Deneme, düzeltme ve rapor kontrolü |
| 28 Aralık | Çıktı alma ve son kontrol |
| 29 Aralık | Teslim |
