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
const roles = [roleText.textContent, 'Desarrollador web', 'Desarrollador móvil'];
let roleTimer;

function cycleRoles() {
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
cycleRoles();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            entry.target.classList.toggle('entrada', entry.isIntersecting);
        }
    });

    const blocks = document.querySelectorAll('.hero-texto, .retrato, .perfil-imagen, .perfil-info, #titulo-proyectos, .proyecto, .contacto-inner');
    blocks.forEach(block => reveal.observe(block));
}
