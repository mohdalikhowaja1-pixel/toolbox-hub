/* MyToolX language switcher
   Resolves matching pages from the /es/ and /fr/ folders.
   Checks destinations before exposing links and falls back to the
   language homepage when a translated page is unavailable.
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

  function localUrl(path, search, hash) {
    return window.location.origin + path + (search || '') + (hash || '');
  }

  function candidatePath(language, route) {
    if (language === 'en') {
      return route.isHome ? '/' : '/' + route.pagePath;
    }
    return route.isHome ? '/' + language + '/' : '/' + language + '/' + route.pagePath;
  }

  function checkPage(path) {
    return fetch(path, {
      method: 'HEAD',
      redirect: 'follow',
      cache: 'no-store',
      credentials: 'same-origin'
    }).then(function (response) {
      if (!response.ok) return false;

      // A host may redirect a missing localized route to the English
      // homepage with HTTP 200. That is not a valid language destination.
      try {
        var requested = new URL(path, window.location.href);
        var finalUrl = new URL(response.url, window.location.href);
        var requestedPath = requested.pathname;
        var finalPath = finalUrl.pathname;
        if (requestedPath.length > 1 && requestedPath.charAt(requestedPath.length - 1) === '/') {
          requestedPath = requestedPath.slice(0, -1);
        }
        if (finalPath.length > 1 && finalPath.charAt(finalPath.length - 1) === '/') {
          finalPath = finalPath.slice(0, -1);
        }
        return finalUrl.origin === requested.origin && finalPath === requestedPath;
      } catch (error) {
        return false;
      }
    }).catch(function () {
      return false;
    });
  }

  function init() {
    if (document.getElementById('mtx-lang-switcher')) return;

    var route = getRoute();
    var currentUrl = new URL(window.location.href);
    var candidates = {};

    ['en', 'es', 'fr'].forEach(function (code) {
      candidates[code] = candidatePath(code, route);
    });

    // Prefer explicit SEO alternates when they point to the expected language.
    Array.prototype.forEach.call(
      document.querySelectorAll('link[rel="alternate"][hreflang][href]'),
      function (link) {
        var code = (link.getAttribute('hreflang') || '').toLowerCase();
        if (!LANGUAGES[code]) return;
        try {
          var alternate = new URL(link.href, window.location.href);
          if (alternate.origin === window.location.origin) {
            candidates[code] = alternate.pathname;
          }
        } catch (error) {
          // Keep the safe folder-based candidate.
        }
      }
    );

    // Always derive paths from this host so local previews stay local.
    var checks = ['en', 'es', 'fr'].map(function (code) {
      var preferred = candidates[code];
      return checkPage(preferred).then(function (exists) {
        if (exists) return { code: code, path: preferred };

        // If a specific translated page is absent, use that language's
        // homepage rather than exposing a broken link.
        var fallback = code === 'en' ? '/' : '/' + code + '/';
        if (fallback === preferred) return null;
        return checkPage(fallback).then(function (fallbackExists) {
          return fallbackExists ? { code: code, path: fallback } : null;
        });
      });
    });

    Promise.all(checks).then(function (available) {
      if (!document.body || document.getElementById('mtx-lang-switcher')) return;

      var supported = {};
      available.forEach(function (item) {
        if (item) supported[item.code] = item.path;
      });
      // Keep the current language visible even if a host blocks HEAD requests.
      if (!supported[route.language]) {
        supported[route.language] = currentUrl.pathname;
      }

      var codes = ['en', 'es', 'fr'].filter(function (code) {
        return Boolean(supported[code]);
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
      button.setAttribute('aria-label', LANGUAGES[route.language].changeLanguage);
      button.innerHTML = '<span aria-hidden="true">' + LANGUAGES[route.language].flag +
        '</span><span class="mtx-lang-name">' + LANGUAGES[route.language].name +
        '</span><span class="mtx-caret" aria-hidden="true">▼</span>';

      var menu = document.createElement('div');
      menu.className = 'mtx-lang-menu';
      menu.setAttribute('role', 'menu');

      codes.forEach(function (code) {
        var link = document.createElement('a');
        link.href = localUrl(supported[code], currentUrl.search, currentUrl.hash);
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
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
