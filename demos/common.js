// --- ORTAK MOTOR: dil sistemi, galeri (lightbox), video, scroll animasyonları ---
(function () {
    const I = window.I18N;
    const S = window.SITE;
    const listeners = [];

    let lang = 'tr';
    try { lang = localStorage.getItem('gman-lang') || 'tr'; } catch (e) { }
    if (!I[lang]) lang = 'tr';

    // "nav.about" gibi anahtarları çözer
    window.T = (key) => key.split('.').reduce((o, k) => (o ? o[k] : null), I[lang]) ?? key;
    // { tr, en, de } objesinden aktif dili seçer
    window.L = (obj) => (typeof obj === 'string' ? obj : obj[lang] || obj.tr);
    window.getLang = () => lang;
    window.onLang = (fn) => listeners.push(fn);

    window.setLang = (l) => {
        lang = l;
        try { localStorage.setItem('gman-lang', l); } catch (e) { }
        document.documentElement.lang = l;
        document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = T(el.dataset.i18n); });
        document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active', b.dataset.lang === l));
        listeners.forEach((fn) => fn(l));
        observeReveals();
    };

    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-lang]');
        if (b) setLang(b.dataset.lang);
    });

    // --- Video: kapak resmine tıklanınca sayfada oynat ---
    window.playVideo = (el) => {
        el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${S.video.id}?autoplay=1&rel=0"
            title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
        el.onclick = null;
        el.classList.add('playing');
    };

    // --- Scroll ile beliren öğeler ---
    const io = 'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => entries.forEach((en) => {
            if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        }), { threshold: 0.12 })
        : null;

    function observeReveals() {
        document.querySelectorAll('.reveal:not(.in)').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));
    }

    // --- Lightbox (zoom + sürükleme + klavye) ---
    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.hidden = true;
    lb.innerHTML = `
        <div class="lb-top"><span class="lb-count"></span><button class="lb-btn lb-close" aria-label="Kapat"><i class="fas fa-xmark"></i></button></div>
        <button class="lb-btn lb-nav lb-prev" aria-label="Önceki"><i class="fas fa-chevron-left"></i></button>
        <div class="lb-stage"><img class="lb-img" alt="" draggable="false"></div>
        <button class="lb-btn lb-nav lb-next" aria-label="Sonraki"><i class="fas fa-chevron-right"></i></button>
        <div class="lb-tools">
            <button class="lb-btn" data-z="-0.25" aria-label="Uzaklaştır"><i class="fas fa-minus"></i></button>
            <button class="lb-btn" data-z="0" aria-label="Sıfırla"><i class="fas fa-rotate-left"></i></button>
            <button class="lb-btn" data-z="0.25" aria-label="Yakınlaştır"><i class="fas fa-plus"></i></button>
        </div>`;
    document.body.appendChild(lb);

    const img = lb.querySelector('.lb-img');
    const counter = lb.querySelector('.lb-count');
    let idx = 0, scale = 1, tx = 0, ty = 0, drag = null;

    const apply = () => { img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`; };
    const reset = () => { scale = 1; tx = 0; ty = 0; apply(); };
    const zoom = (d) => { scale = Math.min(5, Math.max(0.5, scale + d)); apply(); };
    const show = () => {
        img.src = S.photos[idx];
        counter.textContent = `${idx + 1} / ${S.photos.length}`;
        reset();
    };

    window.openLightbox = (i) => {
        idx = i; show();
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
    };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; reset(); };
    const step = (d) => { idx = (idx + d + S.photos.length) % S.photos.length; show(); };

    lb.querySelector('.lb-close').onclick = close;
    lb.querySelector('.lb-prev').onclick = () => step(-1);
    lb.querySelector('.lb-next').onclick = () => step(1);
    lb.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => (+b.dataset.z ? zoom(+b.dataset.z) : reset())));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
    lb.querySelector('.lb-stage').addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 0.2 : -0.2); }, { passive: false });

    img.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX - tx, y: e.clientY - ty };
        img.setPointerCapture(e.pointerId);
    });
    img.addEventListener('pointermove', (e) => {
        if (!drag) return;
        tx = e.clientX - drag.x; ty = e.clientY - drag.y; apply();
    });
    img.addEventListener('pointerup', () => (drag = null));
    img.addEventListener('pointercancel', () => (drag = null));

    document.addEventListener('keydown', (e) => {
        if (lb.hidden) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === '+' || e.key === '=') zoom(0.25);
        if (e.key === '-') zoom(-0.25);
    });

    // Her demo kendi render fonksiyonlarını onLang ile kaydettikten sonra bunu çağırır
    window.boot = () => setLang(lang);
})();
