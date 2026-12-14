const cartCount = document.querySelector(".cart-count");
const toast = document.querySelector(".toast");
const cartOverlay = document.querySelector(".cart-overlay");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartTotal = document.querySelector(".cart-total");
const cartButton = document.querySelector(".cart-button");
const productGrid = document.querySelector(".product-grid");
const checkoutOverlay = document.querySelector(".checkout-overlay");
const checkoutForm = document.querySelector(".checkout-form");
const checkoutItems = document.querySelector(".checkout-items");
const checkoutResult = document.querySelector(".checkout-result");
const consentBanner = document.querySelector(".consent-banner");
const analyticsMeasurementId = "G-76ZB5PQ3DW";
const tagManagerId = "GTM-5TSDSMZ6";
const formatter = new Intl.NumberFormat("hu-HU", {
  style: "currency",
  currency: "HUF",
  maximumFractionDigits: 0,
});
const products = new Map();
let cart = {};
let supabase = null;
let adminUser = null;
let analyticsLoaded = false;
let tagManagerLoaded = false;

function updateAnalyticsConsent(granted) {
  const consent = granted ? "granted" : "denied";
  window.gtag("consent", "update", {
    analytics_storage: consent,
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted",
  });

  if (!granted || analyticsLoaded) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsMeasurementId}`;
  document.head.append(script);
  if (!tagManagerLoaded) {
    const tagManager = document.createElement("script");
    tagManager.async = true;
    tagManager.src = `https://www.googletagmanager.com/gtm.js?id=${tagManagerId}`;
    document.head.append(tagManager);
    tagManagerLoaded = true;
  }
  window.gtag("js", new Date());
  window.gtag("config", analyticsMeasurementId);
  analyticsLoaded = true;
}

function saveAnalyticsChoice(granted) {
  localStorage.setItem("brickly-analytics-consent", granted ? "granted" : "denied");
  updateAnalyticsConsent(granted);
  consentBanner.hidden = true;
}

const savedAnalyticsChoice = localStorage.getItem("brickly-analytics-consent");
if (savedAnalyticsChoice === "granted") {
  updateAnalyticsConsent(true);
} else if (savedAnalyticsChoice === "denied") {
  updateAnalyticsConsent(false);
} else {
  consentBanner.hidden = false;
}

document.querySelector(".consent-accept").addEventListener("click", () => saveAnalyticsChoice(true));
document.querySelector(".consent-reject").addEventListener("click", () => saveAnalyticsChoice(false));
document.querySelector(".consent-settings").addEventListener("click", () => {
  consentBanner.hidden = false;
});

document.querySelectorAll(".product-card").forEach((card) => {
  const name = card.dataset.name;
  const price = Number(card.querySelector(".product-bottom strong").textContent.replace(/[^\d]/g, ""));
  products.set(name, { name, price });
});

try {
  const savedCart = JSON.parse(localStorage.getItem("brickly-cart") || "{}");
  if (savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)) {
    cart = Object.fromEntries(
      Object.entries(savedCart).filter(([, quantity]) => Number.isInteger(quantity) && quantity > 0),
    );
  }
} catch (error) {
  console.warn("A korábban elmentett kosár nem tölthető be.", error);
}

function renderCart() {
  const entries = Object.entries(cart).filter(([name]) => products.has(name));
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
    for (const [action, label, text] of [
      ["decrease", `${name} mennyiségének csökkentése`, "−"],
      ["quantity", "", String(quantity)],
      ["increase", `${name} mennyiségének növelése`, "+"],
      ["remove", "", "Törlés"],
    ]) {
      const control = document.createElement("button");
      control.type = "button";
      control.textContent = text;
      if (action === "quantity") {
        control.disabled = true;
        control.setAttribute("aria-label", `${quantity} darab`);
      } else {
        control.dataset.cartAction = action;
        control.dataset.product = name;
        if (label) control.setAttribute("aria-label", label);
        if (action === "remove") control.className = "cart-remove";
      }
      controls.append(control);
    }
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

function openCheckout() {
  const entries = Object.entries(cart).filter(([name]) => products.has(name));
  if (!entries.length) return;

  checkoutItems.replaceChildren();
  let total = 0;
  for (const [name, quantity] of entries) {
    const itemTotal = products.get(name).price * quantity;
    total += itemTotal;
    const item = document.createElement("li");
    item.textContent = `${quantity} × ${name} — ${formatter.format(itemTotal)}`;
    checkoutItems.append(item);
  }
  document.querySelector(".checkout-total").textContent = formatter.format(total);
  checkoutForm.reset();
  checkoutForm.hidden = false;
  checkoutResult.hidden = true;
  checkoutResult.textContent = "";
  cartOverlay.classList.remove("open");
  cartOverlay.setAttribute("aria-hidden", "true");
  cartButton.setAttribute("aria-expanded", "false");
  checkoutOverlay.classList.add("open");
  checkoutOverlay.setAttribute("aria-hidden", "false");
  window.requestAnimationFrame(() => document.querySelector("#checkoutName").focus());
}

function closeCheckout() {
  checkoutOverlay.classList.remove("open");
  checkoutOverlay.setAttribute("aria-hidden", "true");
  cartButton.focus();
}

function makeProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.name = product.name;
  card.dataset.search = `${product.name} ${product.category}`.toLocaleLowerCase("hu");

  const imageArea = document.createElement("div");
  imageArea.className = "product-image uploaded-product-image";
  const image = document.createElement("img");
  image.src = product.image_url;
  image.alt = product.name;
  image.loading = "lazy";
  imageArea.append(image);

  const favorite = document.createElement("button");
  favorite.type = "button";
  favorite.className = "favorite";
  favorite.setAttribute("aria-label", "Kedvencekhez");
  favorite.textContent = "♡";
  imageArea.append(favorite);

  const info = document.createElement("div");
  info.className = "product-info";
  const category = document.createElement("p");
  category.textContent = product.category;
  const title = document.createElement("h3");
  title.textContent = product.name;
  const bottom = document.createElement("div");
  bottom.className = "product-bottom";
  const price = document.createElement("strong");
  price.textContent = formatter.format(product.price);
  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "add-cart";
  addButton.setAttribute("aria-label", `Kosárba: ${product.name}`);
  addButton.textContent = "+";
  bottom.append(price, addButton);
  info.append(category, title, bottom);
  card.append(imageArea, info);
  return card;
}

function addProductToPage(product) {
  if (!product.name || !Number.isFinite(Number(product.price))) return;
  const normalized = { ...product, price: Number(product.price) };
  products.set(normalized.name, normalized);
  const alreadyShown = [...productGrid.querySelectorAll(".product-card")]
    .some((card) => card.dataset.name === normalized.name);
  if (normalized.image_url && !alreadyShown) {
    productGrid.append(makeProductCard(normalized));
  }
  renderCart();
}

async function loadSharedProducts() {
  const { data, error } = await supabase.from("products").select("id,name,category,price,image_url").order("created_at", { ascending: false });
  if (error) throw error;
  data.forEach(addProductToPage);
}

const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.querySelector(".nav-links");
const menuScrim = document.querySelector(".menu-scrim");

function closeMenu() {
  siteMenu.classList.remove("open");
  menuScrim.classList.remove("open");
  document.body.classList.remove("menu-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Menü megnyitása");
}

menuToggle.addEventListener("click", () => {
  const open = !siteMenu.classList.contains("open");
  siteMenu.classList.toggle("open", open);
  menuScrim.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Menü bezárása" : "Menü megnyitása");
  if (open) document.querySelector(".menu-close").focus();
});
document.querySelector(".menu-close").addEventListener("click", closeMenu);
menuScrim.addEventListener("click", closeMenu);
siteMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

const aboutOverlay = document.querySelector(".about-overlay");

function openAbout() {
  closeMenu();
  aboutOverlay.classList.add("open");
  aboutOverlay.setAttribute("aria-hidden", "false");
  document.querySelector(".about-close").focus();
}

function closeAbout() {
  aboutOverlay.classList.remove("open");
  aboutOverlay.setAttribute("aria-hidden", "true");
  menuToggle.focus();
}

document.querySelector(".menu-about").addEventListener("click", openAbout);
document.querySelector(".about-close").addEventListener("click", closeAbout);
document.querySelector(".about-shop").addEventListener("click", () => {
  closeAbout();
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
});
aboutOverlay.addEventListener("click", (event) => {
  if (event.target === aboutOverlay) closeAbout();
});

document.querySelector("#discoverButton").addEventListener("click", () => {
  document.querySelector("#categories").scrollIntoView({ behavior: "smooth" });
});

const adminOverlay = document.querySelector(".admin-overlay");
const adminStatus = document.querySelector(".admin-status");
const adminLogin = document.querySelector(".admin-login");
const productForm = document.querySelector(".product-form");
const adminLogout = document.querySelector(".admin-logout");
const adminPanel = document.querySelector(".admin-panel");

function openAdmin() {
  adminOverlay.classList.add("open");
  adminOverlay.setAttribute("aria-hidden", "false");
  document.querySelector(".admin-close").focus();
}

function closeAdmin() {
  adminOverlay.classList.remove("open");
  adminOverlay.setAttribute("aria-hidden", "true");
}

function updateAdminPanel(user) {
  adminUser = user;
  const configuredUserId = window.BRICKLY_SUPABASE?.adminUserId?.trim();
  const isAdmin = Boolean(user && configuredUserId && user.id === configuredUserId);
  adminLogin.hidden = !supabase || Boolean(user);
  productForm.hidden = !isAdmin;
  adminLogout.hidden = !user;

  if (!supabase) {
    adminStatus.textContent = "A közös feltöltés nincs még beállítva. Kérd meg a weboldal kezelőjét, hogy végezze el a Supabase beállításokat.";
  } else if (isAdmin) {
    adminStatus.textContent = "Adminisztrátorként bejelentkezve.";
  } else if (user) {
    adminStatus.textContent = "Ezzel a fiókkal nincs jogosultság terméket feltölteni.";
  } else {
    adminStatus.textContent = configuredUserId
      ? "A termékek mindenki számára láthatók; feltölteni csak az admin tud bejelentkezés után."
      : "A közös feltöltés beállítása még nem teljes. Az admin felhasználó azonosítója még hiányzik.";
  }
}

document.querySelector(".menu-add").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  closeMenu();
  openAdmin();
});
document.querySelector(".admin-close").addEventListener("click", closeAdmin);
adminOverlay.addEventListener("click", (event) => {
  if (event.target === adminOverlay) closeAdmin();
});

adminLogin.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabase) return;
  const submit = adminLogin.querySelector("button[type=submit]");
  submit.disabled = true;
  adminStatus.textContent = "Bejelentkezés…";
  const { error } = await supabase.auth.signInWithPassword({
    email: document.querySelector("#adminEmail").value.trim(),
    password: document.querySelector("#adminPassword").value,
  });
  submit.disabled = false;
  if (error) adminStatus.textContent = "Nem sikerült bejelentkezni. Ellenőrizd az e-mail-címet és a jelszót.";
});

adminLogout.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) adminStatus.textContent = "Nem sikerült kijelentkezni. Próbáld újra.";
});

function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("A fotó feldolgozása nem sikerült."));
      }, "image/jpeg", 0.84);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("A kiválasztott fotó nem olvasható."));
    };
    image.src = objectUrl;
  });
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabase || !adminUser) return;
  const submit = productForm.querySelector("button[type=submit]");
  const photo = document.querySelector("#productPhoto").files[0];
  if (!photo || !photo.type.startsWith("image/")) {
    adminStatus.textContent = "Válassz egy képfájlt vagy készíts fotót a kamerával.";
    return;
  }

  submit.disabled = true;
  adminStatus.textContent = "Fotó feltöltése és termék közzététele…";
  try {
    const imageBlob = await compressPhoto(photo);
    const filePath = `${crypto.randomUUID()}.jpg`;
    const { error: uploadError } = await supabase.storage.from("products").upload(filePath, imageBlob, {
      contentType: "image/jpeg",
      upsert: false,
    });
    if (uploadError) throw uploadError;

    const { data: imageData } = supabase.storage.from("products").getPublicUrl(filePath);
    const formData = new FormData(productForm);
    const { data, error } = await supabase.from("products").insert({
      name: formData.get("name").trim(),
      category: formData.get("category").trim(),
      price: Number(formData.get("price")),
      image_url: imageData.publicUrl,
    }).select("id,name,category,price,image_url").single();
    if (error) {
      await supabase.storage.from("products").remove([filePath]);
      throw error;
    }
    addProductToPage(data);
    productForm.reset();
    adminStatus.textContent = "A termék megjelent a webshopban, minden látogató számára.";
    document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(closeAdmin, 1400);
  } catch (error) {
    console.error("A termék feltöltése nem sikerült.", error);
    adminStatus.textContent = `Nem sikerült közzétenni a terméket: ${error.message || "ellenőrizd a beállításokat és próbáld újra."}`;
  } finally {
    submit.disabled = false;
  }
});

cartButton.addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
document.querySelector(".cart-checkout").addEventListener("click", openCheckout);
document.querySelector(".checkout-close").addEventListener("click", closeCheckout);
checkoutOverlay.addEventListener("click", (event) => {
  if (event.target === checkoutOverlay) closeCheckout();
});
checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const paymentMethod = new FormData(checkoutForm).get("paymentMethod");
  checkoutResult.textContent = paymentMethod === "card"
    ? "A bankkártyás fizetési mód tesztje sikeres. Nem történt valódi fizetés, és nem jött létre rendelés."
    : "Az utánvétes fizetési mód tesztje sikeres. Nem jött létre valódi rendelés, és semmilyen adatot nem küldtünk el.";
  checkoutForm.hidden = true;
  checkoutResult.hidden = false;
});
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

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-cart");
  if (addButton) {
    const name = addButton.closest(".product-card").dataset.name;
    cart[name] = (cart[name] || 0) + 1;
    renderCart();
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 1800);
    return;
  }
  const favorite = event.target.closest(".favorite");
  if (favorite) {
    favorite.classList.toggle("active");
    favorite.textContent = favorite.classList.contains("active") ? "♥" : "♡";
  }
});

const searchOverlay = document.querySelector(".search-overlay");
const searchInput = document.querySelector("#searchInput");
document.querySelector(".search-button").addEventListener("click", () => {
  searchOverlay.classList.add("open");
  window.setTimeout(() => searchInput.focus(), 50);
});
document.querySelector(".search-close").addEventListener("click", () => searchOverlay.classList.remove("open"));
searchOverlay.addEventListener("click", (event) => {
  if (event.target === searchOverlay) searchOverlay.classList.remove("open");
});
document.querySelector(".search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim().toLocaleLowerCase("hu");
  let matches = 0;
  document.querySelectorAll(".product-card").forEach((card) => {
    const haystack = `${card.dataset.search || ""} ${card.textContent}`.toLocaleLowerCase("hu");
    card.hidden = Boolean(query && !haystack.includes(query));
    if (!card.hidden) matches += 1;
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

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (checkoutOverlay.classList.contains("open")) closeCheckout();
  if (cartOverlay.classList.contains("open")) closeCart();
  if (searchOverlay.classList.contains("open")) searchOverlay.classList.remove("open");
  if (aboutOverlay.classList.contains("open")) closeAbout();
  if (adminOverlay.classList.contains("open")) closeAdmin();
  if (siteMenu.classList.contains("open")) closeMenu();
});

async function initializeBackend() {
  const config = window.BRICKLY_SUPABASE;
  if (!config?.url || !config?.anonKey) {
    updateAdminPanel(null);
    renderCart();
    return;
  }
  try {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    supabase = createClient(config.url, config.anonKey);
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    updateAdminPanel(session?.user || null);
    supabase.auth.onAuthStateChange((_event, nextSession) => {
      updateAdminPanel(nextSession?.user || null);
    });
    await loadSharedProducts();
  } catch (error) {
    console.error("A közös termékadatbázis nem tölthető be.", error);
    adminStatus.textContent = "A közös termékadatbázishoz nem sikerült csatlakozni. Ellenőrizd a beállításokat.";
  }
}

renderCart();
initializeBackend();
