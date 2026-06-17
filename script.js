/* ==========================================================================
   珊瑚海能碳管理平台 · 交互脚本
   纯原生 JS，无依赖
   功能：导航吸顶 / 移动端菜单 / 滚动渐显 / 数字滚动
   ========================================================================== */
(function () {
    'use strict';

    /* ---------- 1. 给 Hero 区元素添加阶梯延迟索引 ---------- */
    var heroReveals = document.querySelectorAll('.hero-inner .reveal');
    heroReveals.forEach(function (el, i) { el.style.setProperty('--i', i); });

    /* ---------- 2. 导航栏吸顶 ---------- */
    var navbar = document.getElementById('navbar');
    var onScrollNav = function () {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', onScrollNav, { passive: true });
    onScrollNav(); // 初始化

    /* ---------- 3. 移动端汉堡菜单 ---------- */
    var navToggle = document.getElementById('navToggle');
    var navMenu = document.getElementById('navMenu');
    var overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);

    var closeMenu = function () {
        navMenu.classList.remove('open');
        navToggle.classList.remove('active');
        overlay.classList.remove('show');
        navToggle.setAttribute('aria-expanded', 'false');
    };
    var toggleMenu = function () {
        var isOpen = navMenu.classList.toggle('open');
        navToggle.classList.toggle('active', isOpen);
        overlay.classList.toggle('show', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
    };
    navToggle.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', closeMenu);
    // 点击菜单内链接后自动收起
    navMenu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', closeMenu);
    });
    // ESC 关闭
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMenu();
    });

    /* ---------- 4. 滚动渐显（IntersectionObserver） ---------- */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // 触发该元素内的数字滚动
                    triggerCountUp(entry.target);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
        revealEls.forEach(function (el) { io.observe(el); });
    } else {
        // 降级：直接显示
        revealEls.forEach(function (el) {
            el.classList.add('visible');
            triggerCountUp(el);
        });
    }

    /* ---------- 5. 数字滚动动画 ---------- */
    var animatedNums = new WeakSet();

    function triggerCountUp(container) {
        var nums = container.querySelectorAll('.stat-num');
        nums.forEach(function (num) {
            if (animatedNums.has(num)) return;
            // 容器可见后再启动
            var target = parseInt(num.getAttribute('data-target'), 10);
            var suffix = num.getAttribute('data-suffix') || '';
            if (isNaN(target)) return;
            animatedNums.add(num);
            countUp(num, target, suffix, 1600);
        });
    }

    function countUp(el, target, suffix, duration) {
        var start = null;
        var prefersReduced = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // 若用户偏好减少动画，直接显示终值
        if (prefersReduced) {
            el.textContent = target + suffix;
            return;
        }
        function step(ts) {
            if (!start) start = ts;
            var progress = Math.min((ts - start) / duration, 1);
            // easeOutCubic 缓动
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.round(target * eased);
            el.textContent = current + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = target + suffix;
            }
        }
        requestAnimationFrame(step);
    }

    /* ---------- 6. 平滑滚动偏移修正（吸顶导航遮挡修正） ---------- */
    // 利用 CSS scroll-behavior 已实现平滑，这里修正锚点定位偏移
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (href === '#' || href.length < 2) return;
            var target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            var navH = navbar.offsetHeight;
            var top = target.getBoundingClientRect().top + window.scrollY - navH + 1;
            window.scrollTo({ top: top, behavior: 'smooth' });
        });
    });

})();
