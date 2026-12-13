const cartCount = document.querySelector(".cart-count");
const toast = document.querySelector(".toast");
const cartOverlay = document.querySelector(".cart-overlay");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartTotal = document.querySelector(".cart-total");
const cartButton = document.querySelector(".cart-button");
const formatter = new Intl.NumberFormat("hu-HU", {
  style: "currency",
  currency: "HUF",
  maximumFractionDigits: 0,
});
const products = new Map(
  [...document.querySelectorAll(".product-card")].map((card) => [
    card.dataset.name,
    {
      name: card.dataset.name,
      price: Number(card.querySelector(".product-bottom strong").textContent.replace(/[^\d]/g, "")),
    },
  ]),
);

let cart = {};
try {
  const savedCart = JSON.parse(localStorage.getItem("brickly-cart") || "{}");
  if (savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)) {
    cart = Object.fromEntries(
      Object.entries(savedCart).filter(([name, quantity]) =>
        products.has(name) && Number.isInteger(quantity) && quantity > 0,
      ),
    );
  }
} catch (error) {
  console.warn("A korábban elmentett kosár nem tölthető be.", error);
}

function renderCart() {
  const entries = Object.entries(cart);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [name, quantity]) => sum + products.get(name).price * quantity, 0);

  cartCount.textContent = itemCount;
  cartItems.replaceChildren();
  cartEmpty.hidden = entries.length > 0;
  cartTotal.textContent = formatter.format(total);
  document.querySelector(".cart-summary").hidden = entries.length === 0;

  entries.forEach(([name, quantity]) => {
    const product = products.get(name);
    const row = document.createElement("article");
    row.className = "cart-item";

    const details = document.createElement("div");
    details.className = "cart-item-details";
    const title = document.createElement("strong");
    title.textContent = product.name;
    const price = document.createElement("span");
    price.textContent = formatter.format(product.price * quantity);
    details.append(title, price);

    const controls = document.createElement("div");
    controls.className = "quantity-controls";
    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `${name} mennyiségének csökkentése`);
    decrease.dataset.cartAction = "decrease";
    decrease.dataset.product = name;
    const quantityLabel = document.createElement("span");
    quantityLabel.textContent = quantity;
    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `${name} mennyiségének növelése`);
    increase.dataset.cartAction = "increase";
    increase.dataset.product = name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-remove";
    remove.textContent = "Törlés";
    remove.dataset.cartAction = "remove";
    remove.dataset.product = name;
    controls.append(decrease, quantityLabel, increase, remove);
    row.append(details, controls);
    cartItems.append(row);
  });

  localStorage.setItem("brickly-cart", JSON.stringify(cart));
}

function openCart() {
  cartOverlay.classList.add("open");
  cartOverlay.setAttribute("aria-hidden", "false");
  cartButton.setAttribute("aria-expanded", "true");
  document.querySelector(".cart-close").focus();
}

function closeCart() {
  cartOverlay.classList.remove("open");
  cartOverlay.setAttribute("aria-hidden", "true");
  cartButton.setAttribute("aria-expanded", "false");
  cartButton.focus();
}

renderCart();

document.querySelectorAll(".add-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.closest(".product-card").dataset.name;
    cart[name] = (cart[name] || 0) + 1;
    renderCart();
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 1800);
  });
});

cartButton.addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
document.querySelector(".cart-continue").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", (event) => {
  if (event.target === cartOverlay) closeCart();
});
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;

  const { product, cartAction } = button.dataset;
  if (cartAction === "increase") cart[product] = (cart[product] || 0) + 1;
  if (cartAction === "decrease") {
    cart[product] -= 1;
    if (cart[product] <= 0) delete cart[product];
  }
  if (cartAction === "remove") delete cart[product];
  renderCart();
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
  const query = searchInput.value.trim().toLocaleLowerCase("hu");
  let matches = 0;
  document.querySelectorAll(".product-card").forEach((card) => {
    const match = !query || card.textContent.toLocaleLowerCase("hu").includes(query);
    card.hidden = !match;
    if (match) matches += 1;
  });
  document.querySelector(".products .section-heading h2").textContent =
    query ? `Keresési eredmények (${matches})` : "Népszerű játékok";
  document.querySelector(".search-empty").hidden = matches > 0;
  searchOverlay.classList.remove("open");
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
});
searchInput.addEventListener("input", () => {
  if (!searchInput.value.trim()) {
    document.querySelectorAll(".product-card").forEach((card) => { card.hidden = false; });
    document.querySelector(".products .section-heading h2").textContent = "Népszerű játékok";
    document.querySelector(".search-empty").hidden = true;
  }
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

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (cartOverlay.classList.contains("open")) closeCart();
    if (searchOverlay.classList.contains("open")) searchOverlay.classList.remove("open");
  }
});
