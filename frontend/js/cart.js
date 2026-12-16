/* cart.js - cart page: change quantities, promo code, go to checkout */

const linesBox = document.getElementById("lines");
const sumBox = document.getElementById("summary");
const promoMsg = () => document.getElementById("promoMsg");

function render() {
    const cart = getCart();
    if (!cart.items.length) {
        document.getElementById("cartLayout").innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <p>Your cart is empty.</p>
                <a class="btn btn-fill" href="restaurants.html">Find something to eat</a>
            </div>`;
        return;
    }
    const t = totals(cart);
    const belowMin = t.restaurant && t.subtotal < t.restaurant.min;

    linesBox.innerHTML = `<h2 style="font-size:1.2rem">From ${esc(t.restaurant ? t.restaurant.name : "your restaurant")}</h2>` +
        cart.items.map(i => `
        <div class="cart-line">
            <img src="${esc(i.thumb)}" alt="${esc(i.name)}">
            <div class="info"><h3>${esc(i.name)}</h3><span class="price">${money(i.price)}</span></div>
            <div class="qty"><button type="button" data-act="dec" data-id="${i.id}" aria-label="Remove one">-</button><span>${i.qty}</span><button type="button" data-act="inc" data-id="${i.id}" aria-label="Add one">+</button></div>
            <button class="link-btn" type="button" data-act="del" data-id="${i.id}" aria-label="Remove ${esc(i.name)}"><i class="fa-regular fa-trash-can"></i></button>
        </div>`).join("") +
        `<a class="back-link" href="restaurant.html?id=${esc(cart.restaurantId)}"><i class="fa-solid fa-plus"></i> Add more dishes</a>`;

    sumBox.innerHTML = `
        <h2>Order summary</h2>
        <div class="promo">
            <input class="input" id="promoInput" placeholder="Promo code" value="${esc(cart.promo)}" aria-label="Promo code">
            <button class="btn btn-small" id="promoBtn" type="button">Apply</button>
        </div>
        <div class="form-msg" id="promoMsg" style="min-height:1rem;margin:-.5rem 0 .5rem"></div>
        <div class="sum-row"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
        <div class="sum-row"><span>Delivery fee</span><span>${money(t.fee)}</span></div>
        ${t.discount ? `<div class="sum-row off"><span>Promo ${esc(cart.promo)}</span><span>-${money(t.discount)}</span></div>` : ""}
        <div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div>
        ${belowMin ? `<p class="form-msg error" style="margin-top:.75rem">Minimum order is ${t.restaurant.min} EGP. Add ${money(t.restaurant.min - t.subtotal)} more.</p>` : ""}
        <a class="btn btn-fill btn-block" id="checkoutBtn" href="checkout.html" ${belowMin ? 'aria-disabled="true" style="pointer-events:none;opacity:.5"' : ""}>Go to checkout</a>`;
}

linesBox.addEventListener("click", e => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const cart = getCart();
    const line = cart.items.find(i => i.id === b.dataset.id);
    if (!line) return;
    if (b.dataset.act === "inc") line.qty = Math.min(99,line.qty+1);
    if (b.dataset.act === "dec") line.qty--;
    if (b.dataset.act === "del") line.qty = 0;
    cart.items = cart.items.filter(i => i.qty > 0);
    setCart(cart);
    render();
});

sumBox.addEventListener("click", e => {
    if (e.target.id !== "promoBtn") return;
    const code = document.getElementById("promoInput").value.trim().toUpperCase();
    const cart = getCart();
    if (code === PROMO.code) {
        cart.promo = code;
        setCart(cart);
        render();
        promoMsg().className = "form-msg ok";
        promoMsg().textContent = "10% off applied.";
    } else {
        promoMsg().className = "form-msg error";
        promoMsg().textContent = code ? "That code is not valid." : "Type a promo code first.";
    }
});

document.addEventListener("DOMContentLoaded", async () => { try { await refreshCart(); render(); } catch(e) { showError(linesBox,e); } });
