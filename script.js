const cartCount = document.querySelector(".cart-count");
const toast = document.querySelector(".toast");
let count = 0;

document.querySelectorAll(".add-cart").forEach((button) => {
  button.addEventListener("click", () => {
    count += 1;
    cartCount.textContent = count;
    button.textContent = "✓";
    button.style.background = "#77a98c";
    button.style.color = "#171716";
    button.style.borderColor = "#77a98c";
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 1800);
  });
});

document.querySelectorAll(".favorite").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("active");
    button.textContent = button.classList.contains("active") ? "♥" : "♡";
  });
});

const searchOverlay = document.querySelector(".search-overlay");
const searchInput = document.querySelector("#searchInput");
document.querySelector(".search-button").addEventListener("click", () => {
  searchOverlay.classList.add("open");
  window.setTimeout(() => searchInput.focus(), 50);
});
document.querySelector(".search-close").addEventListener("click", () => {
  searchOverlay.classList.remove("open");
});
searchOverlay.addEventListener("click", (event) => {
  if (event.target === searchOverlay) searchOverlay.classList.remove("open");
});
document.querySelector(".search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  searchOverlay.classList.remove("open");
});

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.querySelector("#discoverButton").addEventListener("click", () => {
  document.querySelector("#categories").scrollIntoView({ behavior: "smooth" });
});
