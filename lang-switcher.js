/* MyToolX language switcher
   Uses the page's reciprocal hreflang links without network probes.
   Keeps language switching on the current origin, including localhost previews.
*/
(function () {
  'use strict';

  var LANGUAGES = {
    en: { name: 'English', flag: '🇬🇧', changeLanguage: 'Change language' },
    es: { name: 'Español', flag: '🇪🇸', changeLanguage: 'Cambiar idioma' },
    fr: { name: 'Français', flag: '🇫🇷', changeLanguage: 'Changer de langue' }
  };

  function getRoute() {
    var pathname = window.location.pathname || '/';
    var match = pathname.match(/^\/(es|fr)(?:\/|$)(.*)$/i);
    var language = match ? match[1].toLowerCase() : 'en';
    var pagePath = match ? match[2] : pathname.replace(/^\//, '');
    return {
      language: language,
      pagePath: pagePath,
      isHome: !pagePath || /^(?:index\.html)?$/i.test(pagePath)
    };
  }

  // Keep the community rating selector in sync with newly released free tools.
  // This runs on app, blog and community pages that expose the shared selector.
  function ensureInvoiceRatingOption() {
    var language = getRoute().language;
    var labels = {
      en: 'Invoice Generator (Free Tools)',
      es: 'Generador de facturas (Herramientas gratuitas)',
      fr: 'Générateur de factures (Outils gratuits)'
    };

    Array.prototype.forEach.call(
      document.querySelectorAll('select#targetPageId[name="targetPageId"]'),
      function (select) {
        if (select.querySelector('option[value="invoice-generator"]')) return;

        var option = document.createElement('option');
        option.value = 'invoice-generator';
        option.textContent = labels[language] || labels.en;

        var firstPremiumOption = Array.prototype.find.call(
          select.options,
          function (existing) {
            return /premium products|productos premium|produits premium/i.test(existing.textContent || '');
          }
        );

        if (firstPremiumOption) {
          select.insertBefore(option, firstPremiumOption);
        } else {
          select.appendChild(option);
        }
      }
    );
  }

  function localPath(language, route) {
    if (language === 'en') {
      return route.isHome ? '/' : '/' + route.pagePath;
    }
    return route.isHome ? '/' + language + '/' : '/' + language + '/' + route.pagePath;
  }

  function getDestinations(route) {
    var destinations = {};

    Array.prototype.forEach.call(
      document.querySelectorAll('link[rel="alternate"][hreflang][href]'),
      function (link) {
        var code = (link.getAttribute('hreflang') || '').toLowerCase();
        if (!LANGUAGES[code]) return;

        try {
          var alternate = new URL(link.getAttribute('href'), window.location.href);
          var trustedHost = alternate.origin === window.location.origin ||
            alternate.hostname === 'mytoolx.org' ||
            alternate.hostname === 'www.mytoolx.org';
          if (!trustedHost) return;

          var path = alternate.pathname;
          var hasExpectedPrefix = code === 'en'
            ? !/^\/(?:es|fr)(?:\/|$)/i.test(path)
            : new RegExp('^/' + code + '(?:/|$)', 'i').test(path);

          if (hasExpectedPrefix) destinations[code] = path;
        } catch (error) {
          // Keep the safe folder-based path for this language.
        }
      }
    );

    // Keep the current page represented even if its own hreflang tag is absent.
    if (!destinations[route.language]) {
      destinations[route.language] = window.location.pathname || '/';
    }

    return destinations;
  }

  function init() {
    if (!document.body) return;

    ensureInvoiceRatingOption();

    if (document.getElementById('mtx-lang-switcher')) return;

    // Keep each logo link's accessible name inclusive of its visible brand text.
    Array.prototype.forEach.call(
      document.querySelectorAll('a[aria-label]'),
      function (link) {
        if (!link.querySelector('.logo-mark, .logo-wordmark')) return;
        var logoMark = link.querySelector('.logo-mark');
        var wordmark = link.querySelector('.logo-wordmark');
        var visibleName = [
          logoMark ? logoMark.textContent.replace(/\s+/g, '') : '',
          wordmark ? wordmark.textContent.replace(/\s+/g, '') : ''
        ].filter(Boolean).join(' ');
        var accessibleName = (link.getAttribute('aria-label') || '').trim();
        if (visibleName && accessibleName.indexOf(visibleName) === -1) {
          link.setAttribute('aria-label', visibleName + ' ' + accessibleName);
        }
      }
    );

    // Keep localized Premium links' visible label inside their accessible name.
    Array.prototype.forEach.call(
      document.querySelectorAll('a.link-premium-gold[aria-label]'),
      function (link) {
        var visibleName = (link.textContent || '').replace(/⭐/g, '').replace(/\s+/g, ' ').trim();
        var accessibleName = (link.getAttribute('aria-label') || '').trim();
        if (visibleName && accessibleName.indexOf(visibleName) === -1) {
          link.setAttribute('aria-label', visibleName + ' ' + accessibleName);
        }
      }
    );

    // Keep visible text in premium email links' accessible names.
    Array.prototype.forEach.call(
      document.querySelectorAll('a[href^="mailto:"][aria-label].btn-3d'),
      function (link) {
        var visibleName = (link.textContent || '').replace(/\s+/g, ' ').trim();
        var accessibleName = (link.getAttribute('aria-label') || '').trim();
        if (visibleName && accessibleName.indexOf(visibleName) === -1) {
          link.setAttribute('aria-label', visibleName + ' ' + accessibleName);
        }
      }
    );

    // Use accessible contrast for premium-store CTAs that retain legacy inline colors.
    Array.prototype.forEach.call(
      document.querySelectorAll('.cta-box a[href*="premium.html"]'),
      function (link) {
        link.style.setProperty('background-color', '#B45309', 'important');
        link.style.setProperty('color', '#FFFFFF', 'important');
      }
    );
    Array.prototype.forEach.call(
      document.querySelectorAll('a[href^="mailto:"][style*="#0891B2"]'),
      function (link) {
        link.style.setProperty('background-color', '#0E7490', 'important');
        link.style.setProperty('color', '#FFFFFF', 'important');
      }
    );

    var route = getRoute();
    var currentUrl = new URL(window.location.href);
    var destinations = getDestinations(route);
    var codes = ['en', 'es', 'fr'].filter(function (code) {
      return Boolean(destinations[code]);
    });

    if (codes.length < 2) return;

    var wrapper = document.createElement('div');
    wrapper.className = 'mtx-lang-switcher';
    wrapper.id = 'mtx-lang-switcher';

    var button = document.createElement('button');
    button.className = 'mtx-lang-btn';
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'true');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', LANGUAGES[route.language].name + ' — ' + LANGUAGES[route.language].changeLanguage);
    button.innerHTML = '<span aria-hidden="true">' + LANGUAGES[route.language].flag +
      '</span><span class="mtx-lang-name">' + LANGUAGES[route.language].name +
      '</span><span class="mtx-caret" aria-hidden="true">▼</span>';

    var menu = document.createElement('div');
    menu.className = 'mtx-lang-menu';
    menu.setAttribute('role', 'menu');

    codes.forEach(function (code) {
      var link = document.createElement('a');
      link.href = window.location.origin + destinations[code] +
        (currentUrl.search || '') + (currentUrl.hash || '');
      link.setAttribute('role', 'menuitem');

      if (code === route.language) {
        link.className = 'mtx-current';
        link.setAttribute('aria-current', 'page');
      }

      var flag = document.createElement('span');
      flag.setAttribute('aria-hidden', 'true');
      flag.textContent = LANGUAGES[code].flag;

      var name = document.createElement('span');
      name.textContent = LANGUAGES[code].name;
      link.appendChild(flag);
      link.appendChild(name);
      menu.appendChild(link);
    });

    button.addEventListener('click', function (event) {
      event.stopPropagation();
      var open = wrapper.classList.toggle('open');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    menu.addEventListener('click', function (event) {
      event.stopPropagation();
    });

    document.addEventListener('click', function () {
      wrapper.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        wrapper.classList.remove('open');
        button.setAttribute('aria-expanded', 'false');
        button.focus();
      }
    });

    wrapper.appendChild(button);
    wrapper.appendChild(menu);

    var themeButton = document.getElementById('themeToggle');
    if (themeButton && themeButton.parentNode) {
      themeButton.insertAdjacentElement('afterend', wrapper);
    } else {
      var header = document.querySelector('header');
      if (header) header.appendChild(wrapper);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
