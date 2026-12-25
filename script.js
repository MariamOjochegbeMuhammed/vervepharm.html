const menuButton = document.getElementById("menuButton");
const mobileMenu = document.getElementById("mobileMenu");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const searchButton = document.getElementById("searchButton");
const searchPanel = document.getElementById("searchPanel");
const cartItems = document.getElementById("cartItems");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartCounts = [
  document.getElementById("cartCount"),
  document.getElementById("floatingCartCount")
].filter(Boolean);

let cart = JSON.parse(localStorage.getItem("vervecare-cart") || "[]");

if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => mobileMenu.classList.toggle("open"));
  mobileMenu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => mobileMenu.classList.remove("open")));
}

function openCart() {
  if (!cartDrawer || !cartOverlay) return;
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCartDrawer() {
  if (!cartDrawer || !cartOverlay) return;
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("cartButton")?.addEventListener("click", openCart);
document.getElementById("floatingCartButton")?.addEventListener("click", openCart);
document.getElementById("closeCart")?.addEventListener("click", closeCartDrawer);
cartOverlay?.addEventListener("click", closeCartDrawer);

function formatNaira(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

function renderCart() {
  cartCounts.forEach(count => { count.textContent = cart.length; });
  if (!cartItems || !cartSubtotal) return;
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
  } else {
    cartItems.innerHTML = cart.map((item, index) =>
      `<div class="cart-line"><div><strong>${item.name}</strong><br><span>${formatNaira(item.price)}</span></div><button data-remove="${index}" aria-label="Remove ${item.name}">&times;</button></div>`
    ).join("");
  }
  cartSubtotal.textContent = formatNaira(cart.reduce((sum, item) => sum + item.price, 0));
  cartItems.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      cart.splice(Number(button.dataset.remove), 1);
      saveCart();
    });
  });
}

function saveCart() {
  localStorage.setItem("vervecare-cart", JSON.stringify(cart));
  renderCart();
}

document.querySelectorAll(".add-btn").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    if (!card) return;
    cart.push({ name: card.dataset.name, price: Number(card.dataset.price) });
    saveCart();
    button.classList.add("added");
    setTimeout(() => button.classList.remove("added"), 500);
    openCart();
  });
});

document.querySelectorAll(".wish-btn").forEach(button => {
  button.addEventListener("click", () => button.classList.toggle("active"));
});

if (searchButton && searchPanel) {
  searchButton.addEventListener("click", () => {
    searchPanel.classList.add("open");
    document.getElementById("siteSearch")?.focus();
  });
}
document.getElementById("closeSearch")?.addEventListener("click", () => searchPanel?.classList.remove("open"));

const categoryFilter = document.getElementById("categoryFilter");
const productCards = [...document.querySelectorAll(".product-card")];
function applyProductFilter() {
  if (!categoryFilter) return;
  productCards.forEach(card => {
    card.hidden = categoryFilter.value !== "all" && card.dataset.category !== categoryFilter.value;
  });
}
if (categoryFilter) {
  const requestedCategory = new URLSearchParams(location.search).get("category");
  const categoryAliases = { "medical-devices": "devices" };
  const selection = categoryAliases[requestedCategory] || requestedCategory;
  if ([...categoryFilter.options].some(option => option.value === selection)) categoryFilter.value = selection;
  categoryFilter.addEventListener("change", applyProductFilter);
  applyProductFilter();
}

document.getElementById("siteSearch")?.addEventListener("input", event => {
  const query = event.currentTarget.value.trim().toLowerCase();
  productCards.forEach(card => {
    if (categoryFilter && categoryFilter.value !== "all") {
      card.hidden = card.dataset.category !== categoryFilter.value || !card.dataset.name.toLowerCase().includes(query);
    } else {
      card.hidden = query.length > 0 && !card.dataset.name.toLowerCase().includes(query);
    }
  });
});

document.getElementById("newsletterForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.createElement("p");
  status.className = "form-status";
  status.setAttribute("role", "status");
  status.textContent = "This preview is not connected to a mailing list; your email was not saved.";
  form.after(status);
  form.reset();
});

document.querySelectorAll(".demo-form").forEach(form => {
  form.addEventListener("submit", event => {
    event.preventDefault();
    const status = form.querySelector(".form-status");
    if (status) status.textContent = form.classList.contains("request-form") && form.querySelector('[type="file"]')
      ? "Demo only: no prescription file or personal information was uploaded."
      : "Demo only: this form is not connected, and your details were not sent.";
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCartDrawer();
    searchPanel?.classList.remove("open");
    mobileMenu?.classList.remove("open");
  }
});

renderCart();
