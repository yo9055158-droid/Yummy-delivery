/* restaurant.js - one restaurant: menu, search, add to cart */

const id = new URLSearchParams(location.search).get("id");
let rest;
const head = document.getElementById("restHead");
const menuBox = document.getElementById("menu");
const bar = document.getElementById("cartBar");
const menuSearch = document.getElementById("menuSearch");
let menu = [];

function qtyOf(itemId) {
    const c = getCart();
    if (c.restaurantId !== rest.id) return 0;
    const line = c.items.find(i => i.id === itemId);
    return line ? line.qty : 0;
}

function renderMenu() {
    const q = menuSearch.value.trim().toLowerCase();
    const rows = menu.filter(m => m.name.toLowerCase().includes(q));
    if (!rows.length) { menuBox.innerHTML = `<p class="empty-state">No dish matches "${esc(menuSearch.value)}".</p>`; return; }
    menuBox.innerHTML = rows.map(m => {
        const n = qtyOf(m.id);
        const control = n
            ? `<div class="qty"><button type="button" data-act="dec" data-id="${m.id}" aria-label="Remove one">-</button><span>${n}</span><button type="button" data-act="inc" data-id="${m.id}" aria-label="Add one">+</button></div>`
            : `<button class="btn btn-small btn-fill" type="button" data-act="inc" data-id="${m.id}">Add</button>`;
        return `
        <div class="menu-item">
            <img src="${esc(m.thumb)}" alt="${esc(m.name)}" loading="lazy">
            <div class="info"><h3>${esc(m.name)}</h3><span class="price">${money(m.price)}</span></div>
            ${control}
        </div>`;
    }).join("");
}

function renderBar() {
    const c = getCart();
    if (c.restaurantId !== rest.id || !c.items.length) { bar.hidden = true; return; }
    const t = totals(c);
    bar.hidden = false;
    bar.innerHTML = `<span>${cartCount()} items</span><span>${money(t.subtotal)}</span><a class="btn btn-small" style="background:#fff;color:#c9440f;border-color:#fff" href="cart.html">View cart</a>`;
}

function change(itemId, delta) {
    if (!rest) return;
    const item = menu.find(m => m.id === itemId);
    if (!item) return;
    let cart = getCart();

    if (cart.restaurantId && cart.restaurantId !== rest.id && cart.items.length) {
        const other = findRestaurant(cart.restaurantId);
        if (!confirm(`Your cart has items from ${other ? other.name : "another restaurant"}. Start a new cart from ${rest.name}?`)) return;
        cart = { restaurantId: null, items: [], promo: "" };
    }
    cart.restaurantId = rest.id;
    const line = cart.items.find(i => i.id === itemId);
    if (line) line.qty = Math.min(99,line.qty + delta);
    else if (delta > 0) cart.items.push({ id: item.id, name: item.name, thumb: item.thumb, price: item.price, qty: 1 });
    cart.items = cart.items.filter(i => i.qty > 0);
    setCart(cart);
    renderMenu();
    renderBar();
    if (delta > 0 && !line) toast(item.name + " added");
}

menuBox.addEventListener("click", e => {
    const b = e.target.closest("[data-act]");
    if (b) change(b.dataset.id, b.dataset.act === "inc" ? 1 : -1);
});
menuSearch.addEventListener("input", renderMenu);

async function start() {
    try { if(id) { rest = await api("restaurants/" + encodeURIComponent(id)); RESTAURANTS = [rest]; } } catch(e) { if(e.status!==404 && e.status!==400) { showError(head,e); return; } }
    if (!rest) {
        head.innerHTML = `<p class="empty-state">Restaurant not found. <a href="restaurants.html" style="color:var(--accent)">See all restaurants</a></p>`;
        document.getElementById("menuTools").hidden = true;
        return;
    }
    document.title = rest.name + " | Yummy";
    head.innerHTML = `
        <div class="cover" id="heroCover"><i class="fa-solid fa-utensils"></i></div>
        <div>
            <h1>${esc(rest.name)}</h1>
            <p style="color:var(--muted);margin-bottom:.5rem">${esc(rest.cuisine)} food in ${esc(rest.area)}</p>
            <div class="rest-meta">
                <span><i class="fa-solid fa-star"></i>${rest.rating} rating</span>
                <span><i class="fa-regular fa-clock"></i>${esc(rest.time)} min</span>
                <span><i class="fa-solid fa-motorcycle"></i>${rest.fee} EGP delivery</span>
                <span><i class="fa-solid fa-bag-shopping"></i>Minimum order ${rest.min} EGP</span>
            </div>
        </div>`;
    try {
        loader(true);
        menu = await loadMenu(rest);
        const cover = document.getElementById("heroCover");
        if (menu[0]) cover.innerHTML = `<img src="${esc(menu[0].thumb)}" alt="">`;
        renderMenu();
        renderBar();
    } catch (e) {
        menuBox.innerHTML = `<p class="empty-state error-state">Could not load the menu. Check your internet connection and refresh.</p>`;
    } finally {
        loader(false);
    }
}
document.addEventListener("DOMContentLoaded", start);
