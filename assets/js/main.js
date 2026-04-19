/* =========================================================================
   BUTOPIA CLINIC — main.js
   ========================================================================= */

(function () {
    'use strict';

    const WHATSAPP_NUMBER = '966552235354';
    const $  = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

    /* ------------------------------------------------------------------
       1. FLOATING ISLAND NAV — scroll state
    ------------------------------------------------------------------ */
    const header = $('#siteHeader');
    let lastScrolled = false;

    function handleScroll() {
        const scrolled = window.scrollY > 30;
        if (scrolled !== lastScrolled) {
            header.classList.toggle('site-header--scrolled', scrolled);
            lastScrolled = scrolled;
        }
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    /* ------------------------------------------------------------------
       2. MOBILE MENU
    ------------------------------------------------------------------ */
    const menuToggle = $('#menuToggle');
    const mobileMenu = $('#mobileMenu');
    const menuBackdrop = $('#menuBackdrop');

    function openMenu() {
        menuToggle.classList.add('is-open');
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileMenu.classList.add('is-open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        menuBackdrop.classList.add('is-visible');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        menuToggle.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('is-open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        menuBackdrop.classList.remove('is-visible');
        document.body.style.overflow = '';
    }

    menuToggle.addEventListener('click', () => {
        if (mobileMenu.classList.contains('is-open')) closeMenu();
        else openMenu();
    });

    menuBackdrop.addEventListener('click', closeMenu);

    $$('.mobile-nav-links a, .mobile-menu__ctas a').forEach(a => {
        a.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1100) closeMenu();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) closeMenu();
    });

    /* ------------------------------------------------------------------
       3. LANGUAGE TOGGLE (EN ↔ AR) with persistence
    ------------------------------------------------------------------ */
    const langToggle = $('#langToggle');
    const langCurrent = langToggle.querySelector('.lang-toggle__current');
    const LANG_KEY = 'butopia:lang';

    function applyLanguage(lang) {
        const isAr = lang === 'ar';
        document.documentElement.lang = lang;
        document.documentElement.dir = isAr ? 'rtl' : 'ltr';
        langCurrent.textContent = isAr ? 'EN' : 'AR';
        langToggle.setAttribute('aria-label', isAr ? 'Switch to English' : 'التحويل إلى العربية');

        $$('[data-en]').forEach(el => {
            const val = isAr ? el.dataset.ar : el.dataset.en;
            if (val !== undefined) el.textContent = val;
        });

        $$('[data-placeholder-en]').forEach(el => {
            const val = isAr ? el.dataset.placeholderAr : el.dataset.placeholderEn;
            if (val !== undefined) el.placeholder = val;
        });

        try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    }

    langToggle.addEventListener('click', () => {
        const current = document.documentElement.lang === 'ar' ? 'ar' : 'en';
        applyLanguage(current === 'ar' ? 'en' : 'ar');
    });

    try {
        const saved = localStorage.getItem(LANG_KEY);
        if (saved === 'ar') applyLanguage('ar');
    } catch (_) {}

    /* ------------------------------------------------------------------
       4. SCROLLSPY — active nav link
    ------------------------------------------------------------------ */
    const sections = $$('main section[id]');
    const navLinks = $$('.primary-nav a[href^="#"]');

    const spyObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(a => {
                    a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
                });
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(s => spyObserver.observe(s));

    /* ------------------------------------------------------------------
       5. SCROLL REVEAL
    ------------------------------------------------------------------ */
    const revealTargets = $$(
        '.philosophy__figure, .philosophy__copy, .spec-card, .doctor-card, .visit__form-wrap, .visit__info, .cta-banner__inner'
    );

    revealTargets.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });

    revealTargets.forEach(el => revealObserver.observe(el));

    /* ------------------------------------------------------------------
       6. BOOKING FORM → WHATSAPP
    ------------------------------------------------------------------ */
    const form = $('#bookingForm');

    form.addEventListener('submit', e => {
        e.preventDefault();

        const name    = form.name.value.trim();
        const phone   = form.phone.value.trim();
        const service = form.service.value;
        const message = form.message.value.trim();

        if (!name || !phone || !service) {
            form.reportValidity();
            return;
        }

        const isAr = document.documentElement.lang === 'ar';

        const bodyLines = isAr
            ? [
                'السلام عليكم بيوتوبيا 🌿',
                `الاسم: ${name}`,
                `الجوال: ${phone}`,
                `الخدمة: ${service}`,
                message ? `ملاحظات: ${message}` : null,
                '',
                'أود حجز استشارة من فضلكم.'
              ]
            : [
                'Hello Butopia 🌿',
                `Name: ${name}`,
                `Phone: ${phone}`,
                `Interested in: ${service}`,
                message ? `Notes: ${message}` : null,
                '',
                "I'd like to book a consultation, please."
              ];

        const body = bodyLines.filter(Boolean).join('\n');
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(body)}`;
        window.open(url, '_blank', 'noopener');
    });

    /* ------------------------------------------------------------------
       7. SPECIALTY CARDS → JUMP TO BOOKING WITH PRE-SELECTED SERVICE
    ------------------------------------------------------------------ */
    $$('.spec-card').forEach(card => {
        const title = card.querySelector('h3');
        if (!title) return;

        card.style.cursor = 'pointer';
        card.addEventListener('click', e => {
            if (e.target.closest('a, button')) return;
            const select = $('#f-service');
            const label = title.textContent.trim();
            const match = Array.from(select.options).find(o =>
                o.value && label.toLowerCase().includes(o.value.toLowerCase().split(' ')[0])
            );
            if (match) select.value = match.value;
            document.querySelector('#visit').scrollIntoView({ behavior: 'smooth' });
        });
    });

    /* ------------------------------------------------------------------
       8. MARQUEE — clone each track's cards into TWO halves so
          translateX(-50%) loops seamlessly. We ensure each "half"
          is wide enough to cover the viewport at least 1.5×.
    ------------------------------------------------------------------ */
    function setupMarquee() {
        $$('.voices__track').forEach(track => {
            // Strip any previous clones from a prior run.
            $$('[data-marquee-clone]', track).forEach(c => c.remove());

            const originals = Array.from(track.children);
            if (!originals.length) return;

            // Pause animation while we mutate width to avoid mid-flight jumps.
            const prevAnim = track.style.animation;
            track.style.animation = 'none';

            // Measure the natural width of one "set" of cards.
            const setWidth = track.scrollWidth;
            const target = Math.max(window.innerWidth * 1.6, setWidth);

            // Repeat the originals enough times to fill `target`, then mirror
            // the entire run once more for the seamless -50% loop.
            let currentWidth = setWidth;
            while (currentWidth < target) {
                originals.forEach(card => {
                    const clone = card.cloneNode(true);
                    clone.setAttribute('aria-hidden', 'true');
                    clone.setAttribute('data-marquee-clone', 'fill');
                    track.appendChild(clone);
                });
                currentWidth = track.scrollWidth;
            }

            // Now duplicate the whole run once so -50% lands on identical content.
            const filled = Array.from(track.children);
            filled.forEach(card => {
                const clone = card.cloneNode(true);
                clone.setAttribute('aria-hidden', 'true');
                clone.setAttribute('data-marquee-clone', 'mirror');
                track.appendChild(clone);
            });

            // Restore animation on the next frame so layout settles first.
            requestAnimationFrame(() => { track.style.animation = prevAnim; });
        });
    }

    setupMarquee();

    let resizeT;
    window.addEventListener('resize', () => {
        clearTimeout(resizeT);
        resizeT = setTimeout(setupMarquee, 200);
    });

})();
