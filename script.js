// Set this to Carla's real email address — the contact form opens the visitor's email app addressed to it.
const CONTACT_EMAIL = "carla@example.com";

/* ---------- Mobile menu ---------- */
const navButton = document.querySelector(".nav-toggle");
const nav = document.getElementById("siteNav");

function setMenu(open) {
    nav.classList.toggle("open", open);
    navButton.setAttribute("aria-expanded", String(open));
}
navButton.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenu(!nav.classList.contains("open"));
});
document.addEventListener("click", (e) => { if (!nav.contains(e.target)) setMenu(false); });
document.addEventListener("scroll", () => setMenu(false), { passive: true });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- Footer year ---------- */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/* ---------- Carousel (home page) ---------- */
function initCarousel() {
    const track = document.querySelector(".carouselTrack");
    if (!track) return;
    const slides = Array.from(track.children);
    const carousel = track.parentElement;
    let index = 0;
    let perView = 1;

    const getPerView = () => (window.innerWidth >= 1000 ? 3 : window.innerWidth >= 700 ? 2 : 1);

    function render() {
        perView = Math.min(getPerView(), slides.length);
        carousel.style.setProperty("--per-view", perView);
        index = Math.min(index, slides.length - perView);
        track.style.transform = `translateX(${(-index * 100) / perView}%)`;
    }
    function go(step) {
        const max = slides.length - perView;
        index += step;
        if (index > max) index = 0;   // wrap forward
        if (index < 0) index = max;   // wrap backward
        render();
    }

    carousel.querySelector(".next").addEventListener("click", () => go(1));
    carousel.querySelector(".prev").addEventListener("click", () => go(-1));

    // swipe support
    let startX = null;
    carousel.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener("touchend", (e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        startX = null;
    });

    window.addEventListener("resize", render);
    render();
}

/* ---------- Gallery + lightbox (gallery page) ---------- */
function initGallery() {
    const gallery = document.getElementById("gallery");
    if (!gallery) return;

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const closeBtn = document.getElementById("closeLtbox");

    const open = (src, alt) => {
        lightboxImg.src = src;
        lightboxImg.alt = alt;
        lightbox.hidden = false;
        closeBtn.focus();
    };
    const close = () => { lightbox.hidden = true; lightboxImg.src = ""; };

    // listeners are added once, not on every image click
    closeBtn.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lightbox.hidden) close(); });

    fetch("image/images/gallery.json")
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then((files) => {
            files.forEach((file, i) => {
                const img = document.createElement("img");
                img.src = `image/images/${encodeURIComponent(file)}`;
                img.alt = `Clay earrings made for a client, photo ${i + 1}`;
                img.loading = "lazy";
                img.tabIndex = 0;
                img.addEventListener("click", () => open(img.src, img.alt));
                img.addEventListener("keydown", (e) => { if (e.key === "Enter") open(img.src, img.alt); });
                gallery.appendChild(img);
            });
        })
        .catch((err) => {
            console.error("Error loading gallery JSON:", err);
            gallery.innerHTML = '<p class="gallery-message">The gallery could not be loaded. Please try again later.</p>';
        });
}

/* ---------- Contact form ---------- */
function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const d = new FormData(form);
        const subject = encodeURIComponent(`Message from ${d.get("name")}`);
        const body = encodeURIComponent(`${d.get("message")}\n\n${d.get("name")}\n${d.get("email")}`);
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
        form.querySelector(".form-status").textContent = "Opening your email app to send the message…";
    });
}

initCarousel();
initGallery();
initContactForm();
