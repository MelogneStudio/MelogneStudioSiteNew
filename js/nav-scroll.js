const navLinks = [...document.querySelectorAll(".nav-link")];
const sectionLinks = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter(({ section }) => section);

function updateActiveNavLink() {
    const activationLine = window.innerHeight * 0.45;
    const active = sectionLinks.reduce((current, item) => (
        item.section.getBoundingClientRect().top <= activationLine ? item : current
    ), null);

    for (const { link } of sectionLinks) {
        const isActive = link === active?.link;
        link.classList.toggle("active", isActive);
        if (isActive) link.setAttribute("aria-current", "page");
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
