const links = [...document.querySelectorAll('.menu a')];
const sections = [...document.querySelectorAll('main > section[id]')];
const header = document.querySelector('.site-header');
let scrollFrame = 0;

function updateNavigation() {
    const readingLine = header.getBoundingClientRect().bottom + window.innerHeight * 0.25;
    let activeSection = sections[0];

    for (const section of sections) {
        if (section.getBoundingClientRect().top > readingLine) break;
        activeSection = section;
    }

    const pageBottom = document.documentElement.scrollHeight - window.innerHeight;
    if (pageBottom > 0 && window.scrollY >= pageBottom - 2) {
        activeSection = sections.at(-1);
    }

    for (const link of links) {
        if (link.hash === '#' + activeSection.id) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    }
}

function scheduleNavigationUpdate() {
    if (scrollFrame) return;

    scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateNavigation();
    });
}

window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate);
window.addEventListener('pageshow', scheduleNavigationUpdate);
updateNavigation();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const roleText = document.querySelector('.especialidad-texto');
const rolesByLanguage = {
    es: [roleText.textContent, 'Desarrollador web', 'Desarrollador móvil'],
    en: ['Full-stack developer', 'Web developer', 'Mobile developer']
};
let language = 'es';
let roleTimer;

function cycleRoles() {
    const roles = rolesByLanguage[language];
    clearTimeout(roleTimer);
    roleText.textContent = roles[0];
    roleText.classList.toggle('is-typing', !reducedMotion.matches);
    if (reducedMotion.matches) return;

    let roleIndex = 0;
    let length = roles[0].length;
    let deleting = true;

    function typeNext() {
        length += deleting ? -1 : 1;
        const role = roles[roleIndex];
        roleText.textContent = role.slice(0, length);

        if (length === 0) {
            roleIndex = (roleIndex + 1) % roles.length;
            deleting = false;
            roleTimer = setTimeout(typeNext, 200);
        } else if (length === role.length) {
            deleting = true;
            roleTimer = setTimeout(typeNext, 1900);
        } else {
            roleTimer = setTimeout(typeNext, deleting ? 42 : 75);
        }
    }

    roleTimer = setTimeout(typeNext, 1900);
}

reducedMotion.addEventListener('change', cycleRoles);

const languageButton = document.querySelector('.idioma');
const languageCode = languageButton.querySelector('.idioma-codigo');
const languagePreference = 'portfolio-language';
const textTranslations = Array.from(document.querySelectorAll('[data-en]'), element => ({
    element, es: element.textContent, en: element.dataset.en
}));
const attributeTranslations = ['alt', 'aria-label', 'content'].flatMap(attribute =>
    Array.from(document.querySelectorAll(`[data-en-${attribute}]`), element => ({
        element, attribute, es: element.getAttribute(attribute), en: element.getAttribute(`data-en-${attribute}`)
    }))
);

function setLanguage(nextLanguage) {
    language = nextLanguage;
    document.documentElement.lang = language;

    for (const translation of textTranslations) {
        translation.element.textContent = translation[language];
    }
    for (const translation of attributeTranslations) {
        translation.element.setAttribute(translation.attribute, translation[language]);
    }

    const english = language === 'en';
    languageCode.textContent = english ? 'ES' : 'EN';
    languageButton.setAttribute('aria-label', english ? 'Switch to Spanish' : 'Cambiar a inglés');
    cycleRoles();
    scheduleNavigationUpdate();
}

try {
    if (localStorage.getItem(languagePreference) === 'en') language = 'en';
} catch {
    // The toggle also works when browser storage is unavailable.
}

languageButton.addEventListener('click', () => {
    setLanguage(language === 'es' ? 'en' : 'es');
    try {
        localStorage.setItem(languagePreference, language);
    } catch {
        // The selected language still applies to the current page.
    }
});

setLanguage(language);
languageButton.hidden = false;

if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            entry.target.classList.toggle('entrada', entry.isIntersecting);
        }
    });

    const blocks = document.querySelectorAll('.hero-texto, .retrato, .perfil-imagen, .perfil-info, #titulo-proyectos, .proyecto, .contacto-inner');
    blocks.forEach(block => reveal.observe(block));
}
