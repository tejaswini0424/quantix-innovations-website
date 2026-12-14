(function () {
  'use strict';

  function setupMenu() {
    var navigation = document.querySelector('#quantix-main-navigation');
    var toggle = document.querySelector('header button[aria-controls="quantix-main-navigation"]');
    if (!navigation || !toggle) return;

    var header = toggle.closest('header');
    var desktop = window.matchMedia('(min-width: 1120px)');
    var categories = Array.from(navigation.querySelectorAll('.quantix-nav-category'));

    function closeCategories(except) {
      categories.forEach(function (category) {
        if (category !== except) category.open = false;
      });
    }

    function setOpen(open) {
      navigation.classList.toggle('quantix-menu-open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (!open) closeCategories();
    }

    categories.forEach(function (category) {
      category.addEventListener('toggle', function () {
        if (category.open) closeCategories(category);
      });
    });
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    desktop.addEventListener('change', function () { setOpen(false); });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) setOpen(false);
    });
    document.addEventListener('click', function (event) {
      if (!header.contains(event.target) || event.target.closest('a[href]')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      var category = categories.find(function (item) { return item.open; });
      if (category) {
        category.open = false;
        category.querySelector('summary').focus();
      } else if (toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  document.addEventListener('submit', function (event) {
    var form = event.target.closest('form[data-quantix-email]');
    if (!form) return;

    event.preventDefault();
    var fields = new FormData(form);
    var role = fields.get('role');
    var subject = role ? 'Quantix application: ' + role : fields.get('subject') || 'Quantix enquiry';
    var message = [
      'Name: ' + fields.get('name'),
      'Email: ' + fields.get('email'),
      fields.get('message')
    ].join('\n\n');
    window.location.href = 'mailto:' + form.dataset.quantixEmail +
      '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
  });

  function setupTransitions() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var navigationTimer;
    var recoveryTimer;
    function resetTransition() {
      window.clearTimeout(navigationTimer);
      window.clearTimeout(recoveryTimer);
      document.body.classList.remove('quantix-page-leaving');
    }

    window.addEventListener('pagehide', resetTransition);
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) resetTransition();
    });
    document.body.classList.add('quantix-page-entering');

    function finishEntering(event) {
      if (event.target !== document.body || event.animationName !== 'quantix-page-arrive') return;
      document.body.classList.remove('quantix-page-entering');
      document.body.removeEventListener('animationend', finishEntering);
    }
    document.body.addEventListener('animationend', finishEntering);

    document.addEventListener('click', function (event) {
      var link = event.target.closest('a[href]');
      if (
        !link ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        link.target ||
        link.hasAttribute('download')
      ) return;

      var destination = new URL(link.href);
      if (
        destination.origin !== window.location.origin ||
        destination.pathname === window.location.pathname ||
        !/\.html$/i.test(destination.pathname)
      ) return;

      event.preventDefault();
      resetTransition();
      document.body.classList.add('quantix-page-leaving');
      navigationTimer = window.setTimeout(function () {
        recoveryTimer = window.setTimeout(resetTransition, 1200);
        window.location.assign(destination.href);
      }, 160);
    });
  }

  function start() {
    setupMenu();
    setupTransitions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
