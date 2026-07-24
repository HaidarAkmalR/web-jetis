// =========================================================
// DUSUN JETIS — SCRIPT UTAMA
// Navbar scroll effect, smooth scroll active link, AOS init
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  // Inisialisasi AOS (Animate On Scroll)
  AOS.init({
    duration: 700,
    easing: "ease-out-cubic",
    once: true,
    offset: 60,
  });

  // Navbar berubah tampilan saat di-scroll
  const navbar = document.getElementById("mainNavbar");
  const onScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Tutup menu mobile otomatis setelah klik salah satu link
  const navLinks = document.querySelectorAll("#navMenu .nav-link");
  const navMenu = document.getElementById("navMenu");
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (navMenu.classList.contains("show")) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navMenu);
        bsCollapse.hide();
      }
    });
  });

  // Highlight menu aktif sesuai section yang sedang dilihat
  const sections = document.querySelectorAll("section[id], header[id]");
  const highlightActiveLink = () => {
    let current = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active");
      }
    });
  };
  window.addEventListener("scroll", highlightActiveLink, { passive: true });
});
