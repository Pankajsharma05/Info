(function () {
    'use strict';

    var root = document.documentElement;

    // ---- Theme toggle ----
    document.getElementById('themeToggle').addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });

    // ---- Mobile menu ----
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');

    function setMenu(open) {
        navLinks.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', String(open));
    }

    navToggle.addEventListener('click', function () {
        setMenu(!navLinks.classList.contains('open'));
    });
    navLinks.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
    });

    // ---- Highlight the current section in the menu ----
    if ('IntersectionObserver' in window) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var link = navLinks.querySelector('a[href="#' + entry.target.id + '"]');
                if (link) link.classList.toggle('active', entry.isIntersecting);
            });
        }, { rootMargin: '-45% 0px -54% 0px' });
        document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
    }

    // ---- Publications: extended or list view (the switch is hidden without this) ----
    var pubList = document.getElementById('pubList');
    var viewSwitch = document.getElementById('viewSwitch');

    viewSwitch.hidden = false;
    viewSwitch.addEventListener('click', function (e) {
        var button = e.target.closest('button');
        if (!button) return;
        pubList.classList.toggle('compact', button.dataset.view === 'list');
        viewSwitch.querySelectorAll('button').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === button));
        });
        // The page length changes, so go back to the top of the section if it is out of view
        var section = document.getElementById('publications');
        if (section.getBoundingClientRect().top < 0) section.scrollIntoView();
    });

    // ---- Enlarge figures (without this, the links open the image itself) ----
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightboxImg');

    if (lightbox.showModal) {
        document.querySelectorAll('[data-lightbox]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                e.preventDefault();
                lightboxImg.src = link.href;
                lightboxImg.alt = link.querySelector('img').alt;
                lightbox.showModal();
            });
        });
        // Any click closes it: the backdrop, the figure or the button
        lightbox.addEventListener('click', function () { lightbox.close(); });
    }
})();
