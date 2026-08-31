const navLinks = [...document.querySelectorAll(".nav-link")];
const sectionLinks = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter(({ section }) => section);

const navToggle = document.querySelector(".nav-toggle");
const navLinksContainer = document.querySelector(".nav-links");

if (navToggle && navLinksContainer) {
    navToggle.addEventListener("click", () => {
        const isOpen = navLinksContainer.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", isOpen);
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navLinksContainer.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
        });
    });

    // Close menu when clicking outside
    document.addEventListener("click", (e) => {
        if (!navToggle.contains(e.target) && !navLinksContainer.contains(e.target)) {
            navLinksContainer.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
        }
    });
}

function updateActiveNavLink() {
    const activationLine = window.innerHeight * 0.45;
    const active = sectionLinks.reduce((current, item) => (
        item.section.getBoundingClientRect().top <= activationLine ? item : current
    ), null);

    for (const { link } of sectionLinks) {
        const isActive = link === active?.link;
        link.classList.toggle("active", isActive);
        if (isActive)                 link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
}

let ticking = false;
window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        updateActiveNavLink();
        ticking = false;
    });
}, { passive: true });

window.addEventListener("resize", updateActiveNavLink);
updateActiveNavLink();
