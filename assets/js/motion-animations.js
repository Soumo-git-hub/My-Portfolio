/* motion-animations.js
   GSAP-powered animations for the portfolio.
   Requires gsap global loaded via CDN before this script.

   Animations:
   1. Dynamic Island navbar — entrance pop + hide-on-scroll-down / pop-on-scroll-up
   2. Hero entrance stagger
   3. Section heading hairline rule reveal on scroll
*/
(function () {
    'use strict';

    var root = document.documentElement;
    var heroGroups = document.querySelectorAll('.home .home-content, .home .home-img, .home .tech-orbit');
    var heroCopy = document.querySelector('.home .home-content');
    var heroPortrait = document.querySelector('.home .home-img');
    var heroOrbit = document.querySelector('.home .tech-orbit');
    var gsap = window.gsap;

    root.classList.add('js-motion-ready');

    function showHeroWithoutMotion() {
        root.classList.remove('hero-reveal-pending', 'nav-reveal-pending');
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !gsap) {
        showHeroWithoutMotion();
        document.querySelectorAll('.heading').forEach(function (h) {
            h.classList.add('is-visible');
        });
        return;
    }

    // ── Dynamic Island navbar ─────────────────────────────────────────────────

    var navHeader = document.querySelector('.header');

    // Page-load entrance: a short, calm drop that shares the Hero's tempo.
    if (navHeader) {
        var navRevealPending = root.classList.contains('nav-reveal-pending');
        if (navRevealPending) {
            gsap.set(navHeader, { autoAlpha: 0, y: -24, scaleX: 0.98 });
            root.classList.remove('nav-reveal-pending');
            gsap.to(navHeader, {
                autoAlpha: 1, y: 0, scaleX: 1,
                duration: 0.8,
                ease: 'power3.out',
                clearProps: 'opacity,visibility,transform'
            });
        }
    }



    // ── Hero entrance stagger ─────────────────────────────────────────────────

    // Copy, portrait, and orbit begin together; do not block the page on image decoding.
    function startHeroReveal() {
        if (!root.classList.contains('hero-reveal-pending')) {
            return;
        }

        gsap.set(heroGroups, { autoAlpha: 0 });
        // Keep the copy on its final vertical baseline: the entrance is
        // deliberately horizontal only, so it never appears to drop.
        gsap.set(heroCopy, { x: -18, y: 0 });
        gsap.set(heroPortrait, { x: 18, y: 0 });
        gsap.set(heroOrbit, { x: 0, y: 0 });
        root.classList.remove('hero-reveal-pending');

        var heroReveal = gsap.timeline();
        heroReveal.to(heroCopy, {
            autoAlpha: 1,
            x: 0,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform'
        }, 0);
        heroReveal.to(heroPortrait, {
            autoAlpha: 1,
            x: 0,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform'
        }, 0);
        heroReveal.to(heroOrbit, {
            autoAlpha: 1,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform'
        }, 0);
    }

    requestAnimationFrame(startHeroReveal);

    var heroSatellites = document.querySelectorAll('.home .tech-orbit .tech-satellite');
    var heroSection = document.querySelector('.home');
    if (heroSatellites.length && heroSection && 'IntersectionObserver' in window) {
        var satelliteVisibilityObserver = new IntersectionObserver(function (entries) {
            heroSection.classList.toggle('satellites-paused', !entries[0].isIntersecting);
        }, { threshold: 0.04 });
        satelliteVisibilityObserver.observe(heroSection);
    }

    // ── Section heading hairline rule — extends on scroll ────────────────────

    var headingObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                headingObserver.unobserve(entry.target);
            }
        });
    }, { rootMargin: '-60px 0px' });

    document.querySelectorAll('.heading').forEach(function (h) {
        headingObserver.observe(h);
    });

}());

/*
   Hero perception field
   A direct vanilla-canvas adaptation of the approved Burin Hatch treatment.
   It paints behind the fixed portrait only: no parallax, no image movement,
   no satellites, and no pointer capture.
*/
(function () {
    'use strict';

    var stage = document.querySelector('.home .home-img');
    var canvas = document.querySelector('.hero-perception-hatch');
    if (!stage || !canvas || !canvas.getContext) return;

    var context = canvas.getContext('2d');
    if (!context) return;

    var DEG = Math.PI / 180;
    var RADIUS_FRAC = 0.43;
    var MERIDIANS = 80;
    var LAT_N = 118;
    var PARALLELS = 25;
    var LON_N = 240;
    var LAT_MIN = -88 * DEG;
    var LAT_STEP = 1.5 * DEG;
    var PARALLEL_MIN = -72 * DEG;
    var MERIDIAN_STEP = 4.5 * DEG;
    var PARALLEL_STEP = 6 * DEG;
    var LON_STEP = 1.5 * DEG;
    var WIDTH_A = 3;
    var WIDTH_B = 1.8;
    var SHADE_POW = 3;
    var CROSS_THRESHOLD = 0.2;
    var SPIN = 0.06;
    var LIGHT_TAU = 0.45;
    var POINTER_Z = 0.62;
    var DT_MAX = 1 / 30;
    var BUFFER_SIZE = 260;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var latCos = new Float64Array(LAT_N);
    var latSin = new Float64Array(LAT_N);
    var meridianCos = new Float64Array(MERIDIANS);
    var meridianSin = new Float64Array(MERIDIANS);
    var parallelCos = new Float64Array(PARALLELS);
    var parallelSin = new Float64Array(PARALLELS);
    var longitudeCos = new Float64Array(LON_N);
    var longitudeSin = new Float64Array(LON_N);
    var x = new Float64Array(BUFFER_SIZE);
    var y = new Float64Array(BUFFER_SIZE);
    var width = new Float64Array(BUFFER_SIZE);
    var normalX = new Float64Array(BUFFER_SIZE);
    var normalY = new Float64Array(BUFFER_SIZE);

    for (var i = 0; i < LAT_N; i++) {
        var latitude = LAT_MIN + i * LAT_STEP;
        latCos[i] = Math.cos(latitude);
        latSin[i] = Math.sin(latitude);
    }
    for (var m = 0; m < MERIDIANS; m++) {
        var meridian = m * MERIDIAN_STEP;
        meridianCos[m] = Math.cos(meridian);
        meridianSin[m] = Math.sin(meridian);
    }
    for (var p = 0; p < PARALLELS; p++) {
        var parallel = PARALLEL_MIN + p * PARALLEL_STEP;
        parallelCos[p] = Math.cos(parallel);
        parallelSin[p] = Math.sin(parallel);
    }
    for (var q = 0; q < LON_N; q++) {
        var longitude = q * LON_STEP;
        longitudeCos[q] = Math.cos(longitude);
        longitudeSin[q] = Math.sin(longitude);
    }

    var canvasWidth = 0;
    var canvasHeight = 0;
    var isSized = false;
    var ink = '#6272ff';
    var longitudeOffset = 0;
    var lightX = 0;
    var lightY = 0;
    var lightZ = 1;
    var targetLight = new Float64Array(3);
    var pointerX = 0;
    var pointerY = 0;
    var pointerActive = false;
    var isVisible = true;
    var animationFrame = 0;
    var lastFrame = 0;
    var elapsed = 0;

    function writeRun(path, count) {
        if (count < 2) return;
        var index;
        for (index = 0; index < count; index++) {
            var before = index > 0 ? index - 1 : index;
            var after = index < count - 1 ? index + 1 : index;
            var tangentX = x[after] - x[before];
            var tangentY = y[after] - y[before];
            var length = Math.hypot(tangentX, tangentY) || 1;
            normalX[index] = -tangentY / length;
            normalY[index] = tangentX / length;
            var halfWidth = width[index] * 0.5;
            var pointX = x[index] + normalX[index] * halfWidth;
            var pointY = y[index] + normalY[index] * halfWidth;
            if (index) path.lineTo(pointX, pointY);
            else path.moveTo(pointX, pointY);
        }
        for (index = count - 1; index >= 0; index--) {
            var reverseHalfWidth = width[index] * 0.5;
            path.lineTo(x[index] - normalX[index] * reverseHalfWidth, y[index] - normalY[index] * reverseHalfWidth);
        }
        path.closePath();
    }

    function ambientLight(time) {
        var azimuth = 0.9 + 0.35 * Math.sin((2 * Math.PI * time) / 26);
        var elevation = 0.5 + 0.18 * Math.sin((2 * Math.PI * time) / 19 + 1.1);
        var cosineElevation = Math.cos(elevation);
        targetLight[0] = cosineElevation * Math.sin(azimuth);
        targetLight[1] = Math.sin(elevation);
        targetLight[2] = cosineElevation * Math.cos(azimuth);
    }

    function resizeCanvas() {
        var rect = canvas.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) {
            isSized = false;
            return;
        }
        canvasWidth = rect.width;
        canvasHeight = rect.height;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(canvasWidth * dpr);
        canvas.height = Math.round(canvasHeight * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        isSized = true;
    }

    function draw() {
        if (!isSized) return;
        context.clearRect(0, 0, canvasWidth, canvasHeight);
        var centerX = canvasWidth / 2;
        var centerY = canvasHeight / 2;
        var radius = RADIUS_FRAC * Math.min(canvasWidth, canvasHeight);
        var cosineOffset = Math.cos(longitudeOffset);
        var sineOffset = Math.sin(longitudeOffset);
        var meridianPaths = new Path2D();
        var crossHatchPaths = new Path2D();

        for (var meridianIndex = 0; meridianIndex < MERIDIANS; meridianIndex++) {
            var sineLongitude = meridianSin[meridianIndex] * cosineOffset + meridianCos[meridianIndex] * sineOffset;
            var cosineLongitude = meridianCos[meridianIndex] * cosineOffset - meridianSin[meridianIndex] * sineOffset;
            var runLength = 0;
            for (var latitudeIndex = 0; latitudeIndex < LAT_N; latitudeIndex++) {
                var cosineLatitude = latCos[latitudeIndex];
                var surfaceZ = cosineLatitude * cosineLongitude;
                if (surfaceZ <= 0) {
                    if (runLength > 1) writeRun(meridianPaths, runLength);
                    runLength = 0;
                    continue;
                }
                var surfaceX = cosineLatitude * sineLongitude;
                var surfaceY = latSin[latitudeIndex];
                var dotProduct = surfaceX * lightX + surfaceY * lightY + surfaceZ * lightZ;
                var shadow = Math.max(0, 1 - dotProduct);
                x[runLength] = centerX + radius * surfaceX;
                y[runLength] = centerY - radius * surfaceY;
                width[runLength] = Math.min(WIDTH_A, WIDTH_A * Math.pow(shadow, SHADE_POW));
                runLength++;
            }
            if (runLength > 1) writeRun(meridianPaths, runLength);
        }

        var startLongitude = (((Math.round((Math.PI - longitudeOffset) / LON_STEP) % LON_N) + LON_N) % LON_N) | 0;
        for (var parallelIndex = 0; parallelIndex < PARALLELS; parallelIndex++) {
            var parallelCosine = parallelCos[parallelIndex];
            var parallelSine = parallelSin[parallelIndex];
            var crossRunLength = 0;
            for (var longitudeIndex = 0; longitudeIndex < LON_N; longitudeIndex++) {
                var actualLongitude = (startLongitude + longitudeIndex) % LON_N;
                var crossSineLongitude = longitudeSin[actualLongitude] * cosineOffset + longitudeCos[actualLongitude] * sineOffset;
                var crossCosineLongitude = longitudeCos[actualLongitude] * cosineOffset - longitudeSin[actualLongitude] * sineOffset;
                var crossSurfaceZ = parallelCosine * crossCosineLongitude;
                var crossSurfaceX = parallelCosine * crossSineLongitude;
                var crossDotProduct = crossSurfaceZ > 0 ? crossSurfaceX * lightX + parallelSine * lightY + crossSurfaceZ * lightZ : 1;
                if (crossSurfaceZ <= 0 || crossDotProduct >= CROSS_THRESHOLD) {
                    if (crossRunLength > 1) writeRun(crossHatchPaths, crossRunLength);
                    crossRunLength = 0;
                    continue;
                }
                x[crossRunLength] = centerX + radius * crossSurfaceX;
                y[crossRunLength] = centerY - radius * parallelSine;
                width[crossRunLength] = WIDTH_B * Math.min(1, (CROSS_THRESHOLD - crossDotProduct) / CROSS_THRESHOLD);
                crossRunLength++;
            }
            if (crossRunLength > 1) writeRun(crossHatchPaths, crossRunLength);
        }

        context.fillStyle = ink;
        context.globalAlpha = 0.9;
        context.fill(meridianPaths);
        context.globalAlpha = 0.75;
        context.fill(crossHatchPaths);
        context.globalAlpha = 0.42;
        context.strokeStyle = ink;
        context.lineWidth = 1.1;
        context.beginPath();
        context.arc(centerX, centerY, radius, 0, Math.PI * 2);
        context.stroke();
        context.globalAlpha = 1;
    }

    function readThemeColour() {
        ink = getComputedStyle(document.documentElement).getPropertyValue('--main-color').trim() || '#6272ff';
    }

    function stopAnimation() {
        if (animationFrame) cancelAnimationFrame(animationFrame);
        animationFrame = 0;
    }

    function animate(now) {
        if (!isVisible || document.hidden) {
            animationFrame = 0;
            return;
        }
        var delta = lastFrame ? Math.min(DT_MAX, (now - lastFrame) / 1000) : 1 / 60;
        lastFrame = now;
        elapsed += delta;
        longitudeOffset = (longitudeOffset + SPIN * delta) % (Math.PI * 2);
        if (pointerActive) {
            var pointerLength = Math.hypot(pointerX, pointerY, POINTER_Z) || 1;
            targetLight[0] = pointerX / pointerLength;
            targetLight[1] = pointerY / pointerLength;
            targetLight[2] = POINTER_Z / pointerLength;
        } else {
            ambientLight(elapsed);
        }
        var blend = Math.min(1, delta / LIGHT_TAU);
        lightX += (targetLight[0] - lightX) * blend;
        lightY += (targetLight[1] - lightY) * blend;
        lightZ += (targetLight[2] - lightZ) * blend;
        var normalizedLength = Math.hypot(lightX, lightY, lightZ) || 1;
        lightX /= normalizedLength;
        lightY /= normalizedLength;
        lightZ /= normalizedLength;
        draw();
        animationFrame = requestAnimationFrame(animate);
    }

    function restartAnimation() {
        if (!reducedMotion && isVisible && !document.hidden && !animationFrame) {
            lastFrame = 0;
            animationFrame = requestAnimationFrame(animate);
        }
    }

    function trackPointer(event) {
        if (event.pointerType === 'touch' || !isSized) return;
        var rect = canvas.getBoundingClientRect();
        var withinStage = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!withinStage) {
            pointerActive = false;
            return;
        }
        var radius = RADIUS_FRAC * Math.min(rect.width, rect.height);
        pointerX = (event.clientX - rect.left - rect.width / 2) / radius;
        pointerY = -(event.clientY - rect.top - rect.height / 2) / radius;
        pointerActive = true;
    }

    readThemeColour();
    resizeCanvas();
    ambientLight(0);
    lightX = targetLight[0];
    lightY = targetLight[1];
    lightZ = targetLight[2];
    draw();

    new ResizeObserver(function () { resizeCanvas(); draw(); }).observe(canvas);
    new MutationObserver(function () { readThemeColour(); draw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('pointermove', trackPointer, { passive: true });
    window.addEventListener('blur', function () { pointerActive = false; });
    document.addEventListener('visibilitychange', restartAnimation);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            isVisible = entries[0].isIntersecting;
            if (isVisible) restartAnimation();
            else stopAnimation();
        }, { threshold: 0.04 }).observe(stage);
    }
    restartAnimation();
}());
