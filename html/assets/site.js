(function () {
    "use strict";

    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".menu-toggle");
    var mobilePanel = document.getElementById("mobile-menu");
    var year = document.getElementById("year");
    var progress = document.querySelector(".scroll-progress span");
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var scrollQueued = false;

    if (year) year.textContent = String(new Date().getFullYear());

    function updateScrollUI() {
        var scrollTop = window.scrollY || document.documentElement.scrollTop;
        if (header) header.classList.toggle("scrolled", scrollTop > 8);
        if (progress) {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var ratio = max > 0 ? Math.min(scrollTop / max, 1) : 0;
            progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
        }
        scrollQueued = false;
    }

    function onScroll() {
        if (scrollQueued) return;
        scrollQueued = true;
        if (window.requestAnimationFrame) {
            window.requestAnimationFrame(updateScrollUI);
        } else {
            updateScrollUI();
        }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    if (toggle && mobilePanel) {
        toggle.addEventListener("click", function () {
            var open = mobilePanel.classList.toggle("open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
        mobilePanel.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                mobilePanel.classList.remove("open");
                toggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    if ("IntersectionObserver" in window) {
        var items = document.querySelectorAll(".reveal");
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
        items.forEach(function (item) { observer.observe(item); });
    } else {
        document.querySelectorAll(".reveal").forEach(function (item) {
            item.classList.add("in");
        });
    }

    var counters = Array.prototype.slice.call(document.querySelectorAll(".proof-item strong[data-count]"));
    var countersStarted = false;

    function runCounter(el) {
        var target = parseInt(el.getAttribute("data-count"), 10);
        if (isNaN(target)) return;
        var duration = 850;
        var start = null;

        function tick(now) {
            if (start === null) start = now;
            var p = Math.min((now - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = String(target);
        }
        requestAnimationFrame(tick);
    }

    function startCounters() {
        if (countersStarted) return;
        countersStarted = true;
        counters.forEach(runCounter);
    }

    if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
        var proof = document.querySelector(".proof");
        if (proof) {
            var counterObserver = new IntersectionObserver(function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        startCounters();
                        obs.disconnect();
                    }
                });
            }, { threshold: 0.3 });
            counterObserver.observe(proof);
        }
    }

    var spyLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
    var spyPairs = [];
    spyLinks.forEach(function (link) {
        var target = document.querySelector(link.getAttribute("href"));
        if (target) spyPairs.push({ link: link, target: target });
    });

    if (spyPairs.length && "IntersectionObserver" in window) {
        var spyObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                spyPairs.forEach(function (pair) {
                    var active = pair.target === entry.target;
                    pair.link.classList.toggle("active", active);
                    if (active) pair.link.setAttribute("aria-current", "location");
                    else pair.link.removeAttribute("aria-current");
                });
            });
        }, { rootMargin: "-28% 0px -58% 0px", threshold: 0 });
        spyPairs.forEach(function (pair) { spyObserver.observe(pair.target); });
    }

    var shotFrame = document.querySelector(".hero-visual .shot-frame");
    var canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (shotFrame && canHover && !reduceMotion) {
        shotFrame.addEventListener("pointerenter", function () {
            shotFrame.classList.add("is-tilting");
        });
        shotFrame.addEventListener("pointermove", function (event) {
            var rect = shotFrame.getBoundingClientRect();
            var x = (event.clientX - rect.left) / rect.width - 0.5;
            var y = (event.clientY - rect.top) / rect.height - 0.5;
            shotFrame.style.setProperty("--tilt-x", (-y * 1.8).toFixed(2) + "deg");
            shotFrame.style.setProperty("--tilt-y", (x * 2.2).toFixed(2) + "deg");
        });
        shotFrame.addEventListener("pointerleave", function () {
            shotFrame.classList.remove("is-tilting");
            shotFrame.style.setProperty("--tilt-x", "0deg");
            shotFrame.style.setProperty("--tilt-y", "0deg");
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            var id = link.getAttribute("href");
            if (!id || id === "#") return;
            var target = document.querySelector(id);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            if (history.replaceState) history.replaceState(null, "", id);
        });
    });
})();
