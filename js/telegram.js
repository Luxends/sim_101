/* Telegram Mini App baglantisi. Telegram disinda Tg null kalir ve hicbir sey degismez. */
const Tg = (() => {
  const w = window.Telegram?.WebApp; if (!w || !w.initData) return null;
  const en = v => w.isVersionAtLeast?.(v), dene = f => { try { return f(); } catch { return undefined; } };
  document.documentElement.classList.add('tg'); dene(() => w.ready()); dene(() => w.expand()); if (en('7.7')) dene(() => w.disableVerticalSwipes()); // surukleme pencereyi kapatmasin
  let geriF = null, geriAcik = false; if (en('6.1')) w.BackButton.onClick(() => geriF?.());
  return {
    kim: String(w.initDataUnsafe?.user?.id || '0'),
    gece: () => w.colorScheme === 'dark', temaDegisti: f => w.onEvent('themeChanged', f), boyDegisti: f => { for (const e of ['viewportChanged', 'safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged']) w.onEvent(e, f); },
    renk: z => { if (en('6.9')) { dene(() => w.setHeaderColor(z)); dene(() => w.setBackgroundColor(z)); } if (en('7.10')) dene(() => w.setBottomBarColor(z)); },
    geri: (acik, f) => { geriF = f; if (acik === geriAcik || !en('6.1')) return; geriAcik = acik; dene(() => acik ? w.BackButton.show() : w.BackButton.hide()); },
    tamEkranVar: !!en('8.0'), tamEkran: () => !!w.isFullscreen, tamEkranDegis: () => dene(() => w.isFullscreen ? w.exitFullscreen() : w.requestFullscreen()), tamEkranOlmadi: f => w.onEvent('fullscreenFailed', f),
    ayrildi: f => { if (en('8.0')) w.onEvent('deactivated', f); }, dondu: f => { if (en('8.0')) w.onEvent('activated', f); },
    titre: () => { if (en('6.1')) dene(() => w.HapticFeedback.impactOccurred('light')); },
    bulut: en('6.9') ? w.CloudStorage : null,
  };
})();
