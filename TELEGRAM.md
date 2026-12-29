# Telegram kurulumu

Uygulama bir Telegram Mini App: botun açtığı pencerede çalışan bu web sayfası. Sunucu gerekmez.

1. `index.html`, `stil.css` ve `js/` klasörünü HTTPS veren bir yere koy (ör. GitHub Pages).
2. Telegram'da **@BotFather** → `/newbot` → bota ad ve kullanıcı adı ver.
3. @BotFather → `/mybots` → botun → **Bot Settings → Menu Button** → adres olarak sayfanın adresini, sonuna `?tg` ekleyerek yaz:
   `https://ADRES/?tg`
4. Botun sohbetini aç, mesaj kutusunun yanındaki düğmeye bas.

`?tg` sayfaya Telegram'ın betiğini yüklemesini söyler. Token bu sürümde hiçbir yerde kullanılmaz.

Kayıtlar Telegram CloudStorage'da durur (bot başına kullanıcı başına 1024 anahtar, değer 4096 karakter).
Geliştirme: `python -m http.server 8101`, sonra `/test/sahte-telegram.html?u=1&r=dark&s=8.0`
