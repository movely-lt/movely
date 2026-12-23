/* Slapukų sutikimas ir „Google Analytics“. Analitika įkeliama tik gavus sutikimą. */
(function () {
  var GA_ID = 'G-PNHPCRYKP1'; // „Google Analytics“ Measurement ID. Jei tuščias, juosta nerodoma ir niekas nerenkama.
  var KEY = 'movely-slapukai';
  var YEAR = 365 * 24 * 60 * 60;
  var loaded = false, bar = null, opener = null;

  function readChoice() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && (c.v === 'taip' || c.v === 'ne') && Date.now() - c.t < YEAR * 1000) return c.v;
    } catch (e) {}
    return null;
  }
  function saveChoice(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }

  function gtag() { window.dataLayer.push(arguments); }

  function startAnalytics() {
    window['ga-disable-' + GA_ID] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    var config = { cookie_expires: YEAR, allow_google_signals: false, allow_ad_personalization_signals: false };
    // Atsisiuntimo puslapių (/p/…) adresai privatūs, todėl į statistiką neperduodami.
    if (document.referrer.indexOf(location.origin + '/p/') === 0) config.page_referrer = location.origin + '/';
    gtag('config', GA_ID, config);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function stopAnalytics() {
    window['ga-disable-' + GA_ID] = true;
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name !== '_ga' && name.indexOf('_ga_') !== 0) return;
      ['', ';domain=' + host, ';domain=.' + host].forEach(function (d) {
        document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
  }

  window.movelyTrack = function (name, params) {
    if (GA_ID && loaded && readChoice() === 'taip') gtag('event', name, params || {});
  };

  var CSS =
    '.mv-ck{position:fixed;z-index:1000;left:24px;bottom:24px;width:420px;max-width:calc(100vw - 48px);box-sizing:border-box;background:#fff;color:#13201E;border-radius:20px;padding:24px;box-shadow:0 12px 40px rgba(19,32,30,.18),0 0 0 1px rgba(19,32,30,.06);font-family:"Plus Jakarta Sans",system-ui,sans-serif;line-height:1.55}' +
    '.mv-ck h2{margin:0 0 8px;font-size:18px;line-height:1.3;font-weight:800;letter-spacing:-.01em;color:#13201E}' +
    '.mv-ck p{margin:0 0 18px;font-size:15px;color:#3E4A48}' +
    '.mv-ck a{color:#0F4C45;font-weight:600}' +
    '.mv-ck div{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.mv-ck button{height:48px;border:0;border-radius:12px;background:#0F4C45;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}' +
    '.mv-ck button:hover{background:#0A3530}' +
    '.mv-ck button:focus-visible{outline:3px solid #F2A33A;outline-offset:2px}' +
    '@media (max-width:600px){.mv-ck{left:12px;right:12px;bottom:12px;width:auto;max-width:none;padding:18px}.mv-ck p{font-size:14px;margin-bottom:14px}}';

  function closeBar() {
    if (!bar) return;
    bar.remove(); bar = null;
    document.body.style.paddingBottom = '';
    if (opener) { opener.focus(); opener = null; }
  }
  function choose(v) {
    saveChoice(v);
    if (v === 'taip') startAnalytics(); else stopAnalytics();
    closeBar();
  }
  function openBar() {
    if (bar) return;
    if (!document.getElementById('mv-ck-css')) {
      var st = document.createElement('style');
      st.id = 'mv-ck-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    bar = document.createElement('section');
    bar.className = 'mv-ck';
    bar.setAttribute('aria-labelledby', 'mv-ck-t');
    bar.innerHTML =
      '<h2 id="mv-ck-t">Ar sutinkate su analitiniais slapukais?</h2>' +
      '<p>„Google Analytics“ slapukai padeda mums suprasti, kurie puslapiai lankytojams naudingiausi. Svetainė veiks ir be jų. <a href="/slapuku-politika.html">Slapukų politika</a></p>' +
      '<div><button type="button" data-v="ne">Nesutinku</button><button type="button" data-v="taip">Sutinku</button></div>';
    bar.addEventListener('click', function (e) {
      var v = e.target.getAttribute('data-v');
      if (v) choose(v);
    });
    document.body.appendChild(bar);
    document.body.style.paddingBottom = (bar.offsetHeight + 24) + 'px'; // kad juosta neuždengtų puslapio apačios
  }

  function init() {
    if (!GA_ID) return;
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var set = e.target.closest('[data-slapukai]');
      if (set) {
        e.preventDefault();
        opener = set; openBar();
        bar.querySelector('button').focus();
        return;
      }
      var buy = e.target.closest('a[href^="https://buy.stripe.com/"]');
      if (buy) {
        var pack = buy.getAttribute('data-pack') || 'nezinomas';
        window.movelyTrack('begin_checkout', { items: [{ item_id: pack, item_name: pack + ' paketas' }] });
      }
    });
    var choice = readChoice();
    if (choice === 'taip') startAnalytics();
    else if (!choice) openBar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
