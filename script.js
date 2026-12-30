(function () {
    'use strict';

    var root = document.documentElement;
    var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function isDark() {
        var set = root.getAttribute('data-theme');
        return set ? set === 'dark' : darkQuery.matches;
    }

    // ---- Theme toggle ----
    document.getElementById('themeToggle').addEventListener('click', function () {
        var next = isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        draw();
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

    // ---- Hero: a slowly drifting Neel skyrmion crystal ----
    var canvas = document.getElementById('spinField');
    var ctx = canvas.getContext('2d');
    var STEP = 17;          // distance between spins, px
    var LATTICE = 150;      // distance between skyrmion centres, px
    var ROW = LATTICE * Math.sqrt(3) / 2;
    var width = 0, height = 0, drift = 0;

    // Vector from the nearest skyrmion centre to (x, y)
    function fromCentre(x, y) {
        var best = null, bestD = Infinity;
        var r0 = Math.round(y / ROW);
        for (var r = r0 - 1; r <= r0 + 1; r++) {
            var shift = (r & 1) ? LATTICE / 2 : 0;
            var cx = Math.round((x - shift) / LATTICE) * LATTICE + shift;
            var dx = x - cx, dy = y - r * ROW, d = dx * dx + dy * dy;
            if (d < bestD) { bestD = d; best = [dx, dy]; }
        }
        return [best[0], best[1], Math.sqrt(bestD)];
    }

    // Blue (Sz = -1) through grey to red (Sz = +1), as in the papers' spin maps
    function colour(sz, dark) {
        var mid = dark ? [120, 134, 158] : [170, 180, 196];
        var end = sz > 0 ? (dark ? [239, 106, 91] : [200, 53, 43]) : (dark ? [96, 150, 214] : [47, 104, 168]);
        var t = Math.abs(sz);
        return 'rgb(' + mid.map(function (m, i) { return Math.round(m + (end[i] - m) * t); }).join(',') + ')';
    }

    function draw() {
        var dark = isDark();
        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        // The mask hides the left part on wide screens, so skip it
        for (var x = window.innerWidth > 760 ? width * 0.45 : 0; x < width + STEP; x += STEP) {
            for (var y = STEP / 2; y < height + STEP; y += STEP) {
                var v = fromCentre(x + drift, y + drift * 0.4);
                var d = v[2] || 1;
                var theta = Math.PI * Math.min(d / (LATTICE / 2), 1);
                var sz = Math.cos(theta), len = 3 + 9 * Math.sin(theta);
                var ux = v[0] / d, uy = v[1] / d;
                var tx = x + ux * len / 2, ty = y + uy * len / 2;
                ctx.strokeStyle = colour(sz, dark);
                ctx.beginPath();
                ctx.moveTo(x - ux * len / 2, y - uy * len / 2);
                ctx.lineTo(tx, ty);
                if (len > 6) {
                    ctx.moveTo(tx - 3.5 * (ux + 0.7 * uy), ty - 3.5 * (uy - 0.7 * ux));
                    ctx.lineTo(tx, ty);
                    ctx.lineTo(tx - 3.5 * (ux - 0.7 * uy), ty - 3.5 * (uy + 0.7 * ux));
                }
                ctx.stroke();
            }
        }
    }

    function resize() {
        var ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        draw();
    }

    window.addEventListener('resize', resize);
    darkQuery.addEventListener('change', draw);
    resize();

    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    var last = 0;
    function tick(now) {
        // About 30 frames a second, and only while the hero is on screen
        if (now - last > 32) {
            if (!still.matches && window.scrollY < canvas.clientHeight) {
                drift += Math.min(now - last, 100) * 0.008;
                draw();
            }
            last = now;
        }
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
})();
