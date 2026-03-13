/* ============================================
   App Initialization & Global Listeners
   ============================================ */

(function () {
  'use strict';

  // ---- Register Routes ----
  Router.on('#/', function() {
    Discovery.init();
  });

  Router.on('#/restaurant/:id', function(params) {
    Detail.render(params.id);
  });

  Router.on('#/reserve/:id', function(params) {
    Reservation.init(params.id);
  });

  Router.on('#/order/:id/:type', function(params) {
    Order.init(params.id, params.type);
  });

  Router.on('#/experience/:id', function(params) {
    ExperienceBooking.init(params.id);
  });

  Router.on('#/dashboard', function() {
    Dashboard.init();
  });

  // ---- Header Scroll Effect ----
  window.addEventListener('scroll', function() {
    var header = document.getElementById('header');
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }
  }, { passive: true });

  // ---- Logo Click → Home ----
  var logo = document.getElementById('logo-link');
  if (logo) {
    logo.addEventListener('click', function(e) {
      e.preventDefault();
      Router.navigate('#/');
    });
  }

  // ---- Language Switcher (mock) ----
  var langSwitcher = document.getElementById('lang-switcher');
  if (langSwitcher) {
    langSwitcher.addEventListener('click', function(e) {
      var btn = e.target.closest('.lang-switcher__btn');
      if (!btn) return;
      langSwitcher.querySelectorAll('.lang-switcher__btn').forEach(function(b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');
      var langNames = { en: 'English', nl: 'Dutch', pap: 'Papiamentu', es: 'Spanish' };
      Utils.showToast('Language: ' + langNames[btn.dataset.lang] + ' (demo)', 'info');
    });
  }

  // ---- Start Router ----
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      Router.init();
    });
  } else {
    Router.init();
  }
})();
