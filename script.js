(function () {
    'use strict';

    const root = document.documentElement;
    const navbar = document.getElementById('navbar');
    const navMenu = document.getElementById('navMenu');
    const hamburger = document.getElementById('hamburger');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const themeToggle = document.getElementById('themeToggle');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const printProfileBtn = document.getElementById('printProfileBtn');
    const yearEl = document.getElementById('currentYear');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ------------------------------------------------------------------
    // Dynamic Copyright Year
    // ------------------------------------------------------------------
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // ------------------------------------------------------------------
    // Theme Toggle (Dark / Light)
    // ------------------------------------------------------------------
    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', theme === 'light' ? '#f8fafc' : '#070b14');
        }
        try {
            localStorage.setItem('pr-theme', theme);
        } catch (e) {
            // Storage unavailable (private mode, etc.)
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            applyTheme(current === 'light' ? 'dark' : 'light');
        });
    }

    // ------------------------------------------------------------------
    // Mobile Menu Drawer
    // ------------------------------------------------------------------
    function setMenuOpen(isOpen) {
        if (!navMenu || !hamburger) return;
        navMenu.classList.toggle('active', isOpen);
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
    }

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            const isOpen = navMenu.classList.contains('active');
            setMenuOpen(!isOpen);
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
        if (
            navMenu &&
            navMenu.classList.contains('active') &&
            !navMenu.contains(event.target) &&
            !hamburger.contains(event.target)
        ) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            setMenuOpen(false);
        }
    });

    // ------------------------------------------------------------------
    // Scroll Progress, Navbar State, Back to Top & Scroll Spy
    // ------------------------------------------------------------------
    const sections = navLinks
        .map((link) => {
            const id = link.getAttribute('href');
            return id && id.startsWith('#') ? document.querySelector(id) : null;
        })
        .filter(Boolean);

    function updateScrollUI() {
        const scrollTop = window.scrollY || window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${progress}%`;
        }

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollTop > 40);
        }

        if (backToTop) {
            backToTop.classList.toggle('show', scrollTop > 380);
        }

        // Scroll spy
        const marker = scrollTop + 180;
        let currentId = sections.length ? sections[0].id : '';
        for (const section of sections) {
            if (section.offsetTop <= marker) {
                currentId = section.id;
            }
        }
        // Highlight Contact at bottom of page
        if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24) {
            const last = sections[sections.length - 1];
            if (last) currentId = last.id;
        }

        navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${currentId}`);
        });
    }

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(() => {
                updateScrollUI();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    updateScrollUI();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // ------------------------------------------------------------------
    // Print / Save PDF
    // ------------------------------------------------------------------
    if (printProfileBtn) {
        printProfileBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // ------------------------------------------------------------------
    // Scroll Reveal Animations
    // ------------------------------------------------------------------
    const revealItems = document.querySelectorAll('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((el) => el.classList.add('visible'));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealItems.forEach((el) => revealObserver.observe(el));
    }

    // ------------------------------------------------------------------
    // Circular Progress Rings
    // ------------------------------------------------------------------
    const RING_CIRCUMFERENCE = 2 * Math.PI * 50; // r = 50 -> ~314.159

    function animateRing(el) {
        const circle = el.querySelector('.progress-ring-fill');
        const percent = parseInt(el.getAttribute('data-percent') || '0', 10);
        if (!circle) return;
        const clamped = Math.max(0, Math.min(100, percent));
        const offset = RING_CIRCUMFERENCE - (clamped / 100) * RING_CIRCUMFERENCE;
        circle.style.strokeDasharray = String(RING_CIRCUMFERENCE);
        circle.style.strokeDashoffset = String(offset);
    }

    const rings = document.querySelectorAll('.circular-progress');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        rings.forEach(animateRing);
    } else {
        const ringObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateRing(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.25 }
        );
        rings.forEach((ring) => ringObserver.observe(ring));
    }

    // ------------------------------------------------------------------
    // Hero KPI Count-up Animation
    // ------------------------------------------------------------------
    const kpiValues = document.querySelectorAll('.kpi-value[data-count]');
    if (!prefersReducedMotion) {
        kpiValues.forEach((el) => {
            const target = parseInt(el.getAttribute('data-count') || '0', 10);
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 1100;
            const start = performance.now();

            function step(now) {
                const elapsed = now - start;
                const t = Math.min(1, elapsed / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = `${Math.round(target * eased)}${suffix}`;
                if (t < 1) {
                    requestAnimationFrame(step);
                }
            }
            requestAnimationFrame(step);
        });
    }

    // ------------------------------------------------------------------
    // Skill Category Filter Tabs
    // ------------------------------------------------------------------
    const filterTabs = document.querySelectorAll('.filter-tab');
    const skillCards = document.querySelectorAll('.skill-card');

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const filter = tab.getAttribute('data-filter');

            filterTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });

            skillCards.forEach((card) => {
                const category = card.getAttribute('data-category');
                const show = filter === 'all' || category === filter;
                card.classList.toggle('is-hidden', !show);
                if (show) {
                    card.classList.add('visible');
                    const ring = card.querySelector('.circular-progress');
                    if (ring) {
                        requestAnimationFrame(() => animateRing(ring));
                    }
                }
            });
        });
    });

    // ------------------------------------------------------------------
    // Spotlight Pointer Glow on Cards
    // ------------------------------------------------------------------
    if (window.matchMedia('(pointer: fine)').matches) {
        const spotlightCards = document.querySelectorAll('[data-spotlight]');
        spotlightCards.forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--mouse-x', `${x}%`);
                card.style.setProperty('--mouse-y', `${y}%`);
            });
        });
    }

    // ------------------------------------------------------------------
    // Copy to Clipboard + Toast Notification
    // ------------------------------------------------------------------
    let toastTimer = null;

    function showToast(message) {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = message;
        toast.classList.add('show');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2600);
    }

    function fallbackCopy(text) {
        const input = document.createElement('textarea');
        input.value = text;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (e) {
            ok = false;
        }
        document.body.removeChild(input);
        return ok;
    }

    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.getAttribute('data-copy');
            const label = btn.getAttribute('data-label') || 'Value';
            if (!value) return;

            let copied = false;
            if (navigator.clipboard && window.isSecureContext) {
                try {
                    await navigator.clipboard.writeText(value);
                    copied = true;
                } catch (e) {
                    copied = fallbackCopy(value);
                }
            } else {
                copied = fallbackCopy(value);
            }

            if (copied) {
                showToast(`${label} copied: ${value}`);
            } else {
                showToast(`Could not copy ${label}`);
            }
        });
    });
})();
