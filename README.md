# Diş Kliniği Demo Siteleri

Tek şablondan, her klinik için ayrı demo site üretir. Bütün demolar tek bir Render sitesinde yayınlanır:

```
https://<render-adresi>.onrender.com/dent-palace/
https://<render-adresi>.onrender.com/yeni-klinik/
```

Ana adres (`/`) hiçbir müşteriyi listelemez; her kliniğe yalnızca kendi linkini gönderin.

## Yeni klinik eklemek (5 dakika)

1. `clinics/dent-palace.json` dosyasını kopyalayın, adını değiştirin: `clinics/ornek-klinik.json`
2. İçinde `"slug": "ornek-klinik"` yapın (link bu olur; Türkçe karakter ve boşluk kullanmayın).
3. Bilgileri doldurun:
   - `name`, `legalName`, `tagline`, `city`, `district`
   - `phone`, `whatsapp` (randevu mesajları bu numaraya gider), `email`, `instagram`
   - `colors` → kliniğin logosundaki renk (`brand`) ve koyu tonu (`dark`, `darker`)
   - `schedule` → çalışma saatleri (gün numaraları: 0 = Pazar, 1 = Pazartesi … 6 = Cumartesi)
   - `branches` → şubeler (tek şube varsa tek satır bırakın)
   - `services` → `"featured": true` olan ilk 4 tedavi görselli kart olur, diğerleri etiket olarak listelenir
   - `hero`, `about`, `faq` → metinler
4. Logo: `clinics/ornek-klinik/mark.png` olarak koyun ve JSON'da `"mark": "mark.png"` yazın. Logo yoksa `"mark"` satırını silin; otomatik diş simgesi çıkar.
5. İsteğe bağlı: `team` (hekimler), `rating` (`{"score":"4,8","count":"120","url":"Google Maps linki"}`), `reviews` (`[{"name":"…","text":"…"}]`). Boş bırakılırsa o bölüm hiç görünmez.
6. Yayınla: GitHub'a yükleyin, Render panelinde **Manual Deploy → Deploy latest commit**.

## Bilgisayarda deneme

```
node build.js
python -m http.server 5174 -d dist
```
Tarayıcıda `http://localhost:5174/ornek-klinik/` açın.

## Dikkat

- `"demo": true` iken sayfanın üstünde "tanıtım (demo) çalışmasıdır" şeridi çıkar ve sayfa Google'a kapalıdır (noindex). Klinik satın alıp gerçek site olarak kullanacaksa `false` yapın.
- Önce/sonra ve diğer görseller Unsplash'ten temsili görsellerdir. Gerçek siteye geçerken kliniğin kendi fotoğraflarıyla değiştirin; başka kliniğin vaka fotoğrafını kullanmayın.
- Hekim adı, Google puanı veya hasta yorumu uydurmayın; yalnızca kliniğin gerçek bilgilerini girin.
- Randevu sistemi sunucu kullanmaz: hasta formu doldurur, bilgiler hazır mesaj olarak kliniğin WhatsApp'ına gider.

## Render ayarı

- Tür: Static Site
- Build Command: `node build.js`
- Publish Directory: `dist`
