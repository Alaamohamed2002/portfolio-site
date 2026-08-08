const body = document.body;
const progress = document.querySelector('.scroll-progress');
const cursorGlow = document.querySelector('.cursor-glow');
const heroVisual = document.querySelector('#heroVisual');
const devCard = document.querySelector('#devCard');
const themeToggle = document.querySelector('#themeToggle');
const menuToggle = document.querySelector('#menuToggle');
const mobileMenu = document.querySelector('#mobileMenu');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Scroll progress */
const updateProgress = () => {
    const scrollTop = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${height > 0 ? (scrollTop / height) * 100 : 0}%`;
};

window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

/* Cursor glow */
window.addEventListener('pointermove', (event) => {
    if (!cursorGlow) return;
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
});

/* Theme */
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'light') body.classList.add('light-theme');

const updateThemeIcon = () => {
    if (!themeToggle) return;
    themeToggle.innerHTML = body.classList.contains('light-theme')
        ? '<i class="fas fa-moon"></i>'
        : '<i class="fas fa-sun"></i>';
};

updateThemeIcon();

themeToggle?.addEventListener('click', () => {
    body.classList.toggle('light-theme');
    localStorage.setItem(
        'portfolio-theme',
        body.classList.contains('light-theme') ? 'light' : 'dark'
    );
    updateThemeIcon();
});

/* Mobile navigation */
menuToggle?.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.innerHTML = open
        ? '<i class="fas fa-xmark"></i>'
        : '<i class="fas fa-bars"></i>';
});

mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    });
});

/* Reveal on scroll */
const revealItems = document.querySelectorAll('.reveal');

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add('visible'));
}

/* Active navigation */
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.desktop-nav a');

if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
                link.classList.toggle(
                    'active',
                    link.getAttribute('href') === `#${entry.target.id}`
                );
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px' });

    sections.forEach((section) => sectionObserver.observe(section));
}

/* 3D hero card follows pointer */
if (heroVisual && devCard && !prefersReducedMotion) {
    heroVisual.addEventListener('pointermove', (event) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        const rotateY = -16 + x * 20;
        const rotateX = 7 - y * 18;

        devCard.style.transform =
            `translate(-50%, -50%) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(2deg)`;
    });

    heroVisual.addEventListener('pointerleave', () => {
        devCard.style.transform =
            'translate(-50%, -50%) rotateX(7deg) rotateY(-16deg) rotateZ(2deg)';
    });
}

/* Project card 3D tilt */
if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const rect = card.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            const rotateX = (0.5 - y) * 5;
            const rotateY = (x - 0.5) * 6;

            card.style.transform =
                `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
        });

        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
        });
    });
}

/* Magnetic buttons */
if (!prefersReducedMotion) {
    document.querySelectorAll('.magnetic').forEach((button) => {
        button.addEventListener('pointermove', (event) => {
            const rect = button.getBoundingClientRect();
            const x = event.clientX - rect.left - rect.width / 2;
            const y = event.clientY - rect.top - rect.height / 2;

            button.style.transform = `translate(${x * .12}px, ${y * .12}px)`;
        });

        button.addEventListener('pointerleave', () => {
            button.style.transform = '';
        });
    });
}

/* Count-up for the project stat */
const counter = document.querySelector('[data-count]');

if (counter && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
        if (!entries[0].isIntersecting) return;

        const target = Number(counter.dataset.count);
        let current = 0;
        const duration = 900;
        const start = performance.now();

        const tick = (now) => {
            const progressValue = Math.min((now - start) / duration, 1);
            current = Math.floor(progressValue * target);
            counter.textContent = current;

            if (progressValue < 1) {
                requestAnimationFrame(tick);
            } else {
                counter.textContent = target;
            }
        };

        requestAnimationFrame(tick);
        observer.unobserve(counter);
    }, { threshold: .7 });

    counterObserver.observe(counter);
}

/* Smooth keyboard-friendly focus */
document.querySelectorAll('a, button').forEach((element) => {
    element.addEventListener('focus', () => element.style.outline = '2px solid rgba(124,92,255,.55)');
    element.addEventListener('blur', () => element.style.outline = '');
});
