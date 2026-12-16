/* Restaurant and order helpers. Restaurant data is fetched from the Express API. */

let RESTAURANTS = [];
const PROMO = { code: "YUMMY10", rate: 0.10 };
async function loadRestaurants(cuisine = "All") { const rows = await api("restaurants" + (cuisine === "All" ? "" : "?cuisine=" + encodeURIComponent(cuisine))); if(cuisine === "All") RESTAURANTS = rows; return rows; }
function findRestaurant(id) { return RESTAURANTS.find(r => r.id === id); }
async function loadMenu(r) { return r.menu; }
function fillCover(r, box) { if (box) box.innerHTML = `<img src="${esc(r.cover || '/images/food/default.svg')}" alt="${esc(r.cuisine)} food illustration" loading="lazy">`; }
// Refresh the browser's temporary basket against current database prices and menu availability.
async function refreshCart() {
    const cart = getCart(); if (!cart.items.length) return;
    try { const r = await api("restaurants/" + encodeURIComponent(cart.restaurantId)); RESTAURANTS = [r];
      const items = cart.items.flatMap(i => { const m = r.menu.find(m => m.id === i.id); return m ? [{id:m.id,name:m.name,thumb:m.thumb,price:m.price,qty:Math.min(99,i.qty)}] : []; });
      if(items.length !== cart.items.length) toast("Unavailable dishes removed from your cart.");
      setCart({...cart,items});
    } catch(e) { if(e.status===404 || e.status===400) {setCart({restaurantId:null,items:[],promo:""});toast("Restaurant is no longer available.");} else throw e; }
}
function restaurantCard(r) {
    return `
    <a class="card rest-card" href="restaurant.html?id=${r.id}">
        <div class="cover" data-cover="${r.id}"><i class="fa-solid fa-utensils"></i></div>
        <div class="card-body">
            <h3>${esc(r.name)}</h3>
            <p>${esc(r.cuisine)} food in ${esc(r.area)}</p>
            <div class="rest-meta">
                <span><i class="fa-solid fa-star"></i>${r.rating}</span>
                <span><i class="fa-regular fa-clock"></i>${esc(r.time)} min</span>
                <span><i class="fa-solid fa-motorcycle"></i>${r.fee} EGP</span>
            </div>
        </div>
    </a>`;
}

/* ---------- cart maths ---------- */
function totals(cart) {
    const r = findRestaurant(cart.restaurantId);
    const subtotal = cart.items.reduce((s, i) => s + i.price * i.qty, 0);
    const fee = r && subtotal ? r.fee : 0;
    const discount = cart.promo === PROMO.code ? Math.round(subtotal * PROMO.rate) : 0;
    return { restaurant: r, subtotal, fee, discount, total: subtotal + fee - discount };
}

/* ---------- order tracking ----------
   Demo speed: a real order would take ~30 minutes, here the four
   stages change after 0s / 20s / 60s / 120s so you can see them. */
const STAGES = [
    { key: "received", label: "Order received", icon: "fa-clipboard-check", at: 0 },
    { key: "preparing", label: "Preparing", icon: "fa-fire", at: 20 },
    { key: "onway", label: "On the way", icon: "fa-motorcycle", at: 60 },
    { key: "delivered", label: "Delivered", icon: "fa-circle-check", at: 120 }
];
function orderStage(order) {
    const secs = (Date.now() - order.createdAt) / 1000;
    let stage = 0;
    STAGES.forEach((s, i) => { if (secs >= s.at) stage = i; });
    return { index: stage, secs, percent: Math.min(100, (secs / STAGES[3].at) * 100) };
}
async function getOrders() { return api("orders"); }
