(() => {
  'use strict';
  const id = 'G-3G1E5JFB8F';
  const key = 'praktik-indrakusuma:analytics-consent:v1';
  const canonical = 'https://igustiindrakusuma.github.io/praktik-indrakusuma/';
  const path = '/praktik-indrakusuma/';
  const panel = document.querySelector('#analytics-preference');
  if (!panel) return;
  const status = panel.querySelector('[role="status"]');
  const settings = document.querySelector('#analytics-settings');
  function showPanel(visible) {
    panel.hidden = !visible;
    if (settings) settings.setAttribute('aria-expanded', String(visible));
  }
  let started = false;
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  // Never load a third-party tag from arbitrary URL parameters or a sensitive referrer.
  function safeVisit() {
    if (location.origin !== new URL(canonical).origin ||
        ![path, path + 'index.html'].includes(location.pathname) ||
        location.search || !['', '#utama', '#layanan', '#kunjungan', '#edukasi', '#blog'].includes(location.hash)) return false;
    if (!document.referrer) return true;
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === location.origin) return [path, path + 'index.html'].includes(ref.pathname) && !ref.search && !ref.hash;
      return ref.protocol === 'https:' && ref.pathname === '/' && !ref.search && !ref.hash &&
        /^(www\.)?(google\.(com|co\.id)|bing\.com|duckduckgo\.com|instagram\.com|facebook\.com)$/.test(ref.hostname);
    } catch { return false; }
  }
  function update() {
    status.textContent = choice === 'yes' ? 'Statistik diizinkan.' : choice === 'no' ? 'Statistik tidak diizinkan.' : 'Statistik tidak aktif sebelum Anda mengizinkan.';
    panel.querySelector('[data-analytics="yes"]').setAttribute('aria-pressed', String(choice === 'yes'));
    panel.querySelector('[data-analytics="no"]').setAttribute('aria-pressed', String(choice === 'no'));
  }
  function start() {
    if (started || choice !== 'yes' || !safeVisit()) return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false, page_location: canonical, page_title: 'Beranda praktik', page_referrer: '' });
    gtag('config', id, { send_page_view: false, cookie_domain: 'none', cookie_path: path, cookie_prefix: 'praktik', cookie_expires: 7776000, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: canonical, page_title: 'Beranda praktik', page_referrer: '' });
    gtag('event', 'page_view', { send_to: id, page_location: canonical, page_title: 'Beranda praktik', page_referrer: '' });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key, choice); } catch {}
    update();
    showPanel(false);
    if (choice === 'no') {
      window['ga-disable-' + id] = true;
      for (const name of ['praktik_ga', 'praktik_ga_' + id.slice(2)]) {
        document.cookie = name + '=; Max-Age=0; Path=' + path + '; SameSite=Lax; Secure';
      }
      if (started) { location.reload(); return; }
    } else start();
  }
  panel.querySelector('[data-analytics="yes"]').addEventListener('click', () => choose('yes'));
  panel.querySelector('[data-analytics="no"]').addEventListener('click', () => choose('no'));
  if (settings) {
    settings.hidden = false;
    settings.addEventListener('click', () => {
      const visible = panel.hidden;
      showPanel(visible);
      if (visible) {
        panel.scrollIntoView({ block: 'center', behavior: 'auto' });
        panel.querySelector('[data-analytics="no"]').focus({ preventScroll: true });
      }
    });
  }
  showPanel(choice !== 'yes' && choice !== 'no');
  update();
  start();
})();
