/* =========================================================
   common.js - loaded on every page
   theme, session, cart helpers, header/footer, toast, loader
   ========================================================= */

const API = "/api/";
const KEYS = { theme: "yummyTheme", cart: "yummyCart" };

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function store(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; }
}
function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
}
const money = n => Math.round(n) + " EGP";

/* ---------- theme ---------- */
function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    save(KEYS.theme, theme);
    const icon = document.getElementById("themeIcon");
    if (icon) icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
}
applyTheme(store(KEYS.theme, document.documentElement.dataset.theme || "dark"));

/* ---------- session ---------- */
let activeUser = null;
function currentUser() { return activeUser; }
async function loadSession() { try { activeUser = await api("auth/me", true); } catch { activeUser = null; } return activeUser; }
const sessionReady = loadSession();
function requireLogin() {
    if (currentUser()) return true;
    const here = location.pathname.split("/").pop() + location.search;
    location.href = "login.html?next=" + encodeURIComponent(here);
    return false;
}

/* ---------- cart (one restaurant at a time, like Talabat) ---------- */
function getCart() {
    const c = store(KEYS.cart, null);
    return c && Array.isArray(c.items) ? c : { restaurantId: null, items: [], promo: "" };
}
function setCart(cart) {
    if (!cart.items.length) { cart.restaurantId = null; cart.promo = ""; }
    save(KEYS.cart, cart);
    updateBadge();
}
function cartCount() { return getCart().items.reduce((n, i) => n + i.qty, 0); }
function updateBadge() {
    const b = document.getElementById("cartBadge");
    if (!b) return;
    const n = cartCount();
    b.textContent = n;
    b.hidden = n === 0;
}

/* ---------- API + loader ---------- */
let pending = 0;
function loader(show) {
    const el = document.getElementById("loader");
    if (!el) return;
    pending = Math.max(0, pending + (show ? 1 : -1));
    el.classList.toggle("hide", pending === 0);
}
async function api(path, quiet = false, options = {}) {
    if (!quiet) loader(true);
    try {
        const res = await fetch(API + path, { ...options, headers: { "Content-Type": "application/json", ...options.headers } });
        const data = await res.json();
        if (!res.ok) throw Object.assign(new Error(data.message || "Request failed"), {status:res.status});
        return data;
    } finally { if (!quiet) loader(false); }
}
function showError(el, error) { el.textContent = error.message || "Could not connect to the server."; el.classList.add("error-state"); }
/* ---------- toast ---------- */
function toast(text) {
    const t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
}

/* ---------- header + footer ---------- */
const NAV = [
    { href: "index.html", label: "Home" },
    { href: "restaurants.html", label: "Restaurants" },
    { href: "orders.html", label: "My orders" },
    { href: "about.html", label: "About" },
    { href: "contact.html", label: "Contact" }
];

function buildHeader() {
    const host = document.getElementById("siteHeader");
    if (!host) return;
    const page = location.pathname.split("/").pop() || "index.html";
    const user = currentUser();

    const links = NAV.map(n => `<a href="${n.href}" class="${n.href === page ? "active" : ""}">${n.label}</a>`).join("");
    const actions = user
        ? `<span class="user-chip"><i class="fa-regular fa-user"></i> ${esc(user.name.split(" ")[0])}</span>
           <button class="btn btn-small" id="signOutBtn" type="button">Sign out</button>`
        : `<a class="btn btn-small" href="login.html">Sign in</a>
           <a class="btn btn-small btn-fill" href="register.html">Sign up</a>`;

    host.innerHTML = `
    <header class="site-header">
        <div class="container header-inner">
            <a class="brand" href="index.html"><img src="images/logo.png" alt=""> Yummy</a>
            <nav class="main-nav" id="mainNav" aria-label="Main">${links}</nav>
            <div class="header-actions">
                <button class="icon-btn" id="themeToggle" type="button" aria-label="Toggle dark / light mode"><i id="themeIcon" class="fa-solid fa-sun"></i></button>
                <a class="icon-btn icon-link" href="cart.html" aria-label="Open cart"><i class="fa-solid fa-bag-shopping"></i><span class="badge" id="cartBadge" hidden>0</span></a>
                ${actions}
                <button class="icon-btn menu-toggle" id="menuToggle" type="button" aria-label="Open menu" aria-controls="mainNav" aria-expanded="false"><i class="fa-solid fa-bars"></i></button>
            </div>
        </div>
    </header>`;

    applyTheme(document.documentElement.dataset.theme);
    updateBadge();

    document.getElementById("themeToggle").addEventListener("click", () =>
        applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

    const menu = document.getElementById("mainNav"), toggle = document.getElementById("menuToggle");
    toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", menu.classList.toggle("open")));

    const out = document.getElementById("signOutBtn");
    if (out) out.addEventListener("click", () => { api("auth/logout", false, {method:"POST"}).then(() => location.href = "index.html").catch(e => toast(e.message)); });
}

function buildFooter() {
    const host = document.getElementById("siteFooter");
    if (!host) return;
    host.innerHTML = `
    <footer class="site-footer">
        <div class="container footer-inner">
            <div>
                <a class="brand" href="index.html"><img src="images/logo.png" alt=""> Yummy</a>
                <p style="margin-top:.75rem;max-width:36ch">Hot food from the restaurants around you, at your door in about half an hour.</p>
            </div>
            <div>
                <h4>Order</h4>
                <a href="restaurants.html">All restaurants</a>
                <a href="cart.html">Your cart</a>
                <a href="orders.html">Track an order</a>
            </div>
            <div>
                <h4>Yummy</h4>
                <a href="about.html">About</a>
                <a href="contact.html">Contact</a>
                <a href="login.html">Sign in</a>
                <a href="manage.html">Manage restaurants</a>
            </div>
        </div>
        <div class="copy">&copy; 2026 Yummy. Demo project, no real orders are placed. Illustrated sample menus.</div>
    </footer>`;
}

document.addEventListener("DOMContentLoaded", async () => { await sessionReady; buildHeader(); buildFooter(); });
