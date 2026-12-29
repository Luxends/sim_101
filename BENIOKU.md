# sim_101

Telefonda çalışan fizik ve matematik simülasyon uygulaması. Derleme yok: `index.html` açılır, çalışır.

- `js/dil.js`: Python benzeri dil (sözcükleyici, ayrıştırıcı, JS üretici)
- `js/motor.js`: çalışma zamanı (vektör, cisim, grafik, zamanlama, yerleşik fonksiyonlar)
- `js/cizim.js`: canvas çizimi, 2B/3B, dokunma
- `js/telegram.js`: Mini App penceresi, tema, geri tuşu
- `js/bulut.js`: kayıtları Telegram hesabıyla eşitler
- `js/arayuz.js`: düzenleyici, kaydırıcılar, kayıt
- `js/goc.js`: eski kayıtlardaki plot satırlarını görünüme taşır
- `js/ornekler.js`: hazır örnekler
- `stil.css`: ölçü sistemi dosyanın başında yazılı
- `gorunum/`: ilk tasarım çizimleri, uygulama kullanmaz

Test: `node test/dil.test.js` , `node test/stil.test.js`, `node test/renk.test.js`, `node test/bulut.test.js`
Yerelde açmak: `python -m http.server 8101`
