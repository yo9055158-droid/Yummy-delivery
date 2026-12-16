/* checkout.js - delivery details, payment choice, place order */

const form = document.getElementById("checkoutForm");
const msg = document.getElementById("formMsg");
const sum = document.getElementById("summary");

function showSummary() {
    const cart = getCart();
    const t = totals(cart);
    sum.innerHTML = `
        <h2>Your order</h2>
        <p style="color:var(--muted);margin-bottom:.75rem">${esc(t.restaurant ? t.restaurant.name : "")}</p>
        ${cart.items.map(i => `<div class="sum-row"><span>${i.qty} x ${esc(i.name)}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
        <div class="sum-row" style="margin-top:.5rem"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
        <div class="sum-row"><span>Delivery fee</span><span>${money(t.fee)}</span></div>
        ${t.discount ? `<div class="sum-row off"><span>Promo ${esc(cart.promo)}</span><span>-${money(t.discount)}</span></div>` : ""}
        <div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div>`;
}

const rules = {
    coName: v => (v.trim().length >= 2 ? "" : "Enter the receiver's name"),
    coPhone: v => (/^(\+?20|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter an Egyptian mobile number, like 01012345678"),
    coAddress: v => (v.trim().length >= 8 ? "" : "Write the street, building and floor (at least 8 characters)")
};
function check(fieldId) {
    const el = document.getElementById(fieldId);
    const text = rules[fieldId](el.value);
    el.classList.toggle("invalid", !!text);
    document.getElementById(fieldId + "Err").textContent = text;
    return !text;
}
Object.keys(rules).forEach(k => document.getElementById(k).addEventListener("blur", () => check(k)));

form.addEventListener("submit", async e => {
    e.preventDefault();
    msg.className = "form-msg";
    msg.textContent = "";
    if (!Object.keys(rules).map(check).every(Boolean)) {
        msg.className = "form-msg error";
        msg.textContent = "Fix the highlighted fields and place the order again.";
        return;
    }
    const cart = getCart();
    const t = totals(cart);
    if (!cart.items.length) { location.href = "cart.html"; return; }
    if (t.restaurant && t.subtotal < t.restaurant.min) { location.href = "cart.html"; return; }

    const btn = form.querySelector('button[type="submit"]');
    if(btn) btn.disabled = true;
    let order;
    try { order = await api("orders", false, {method:"POST",body:JSON.stringify({restaurantId:cart.restaurantId,items:cart.items.map(i=>({id:i.id,qty:i.qty})),promo:cart.promo,name:coName.value.trim(),phone:coPhone.value.trim(),address:coAddress.value.trim(),note:coNote.value.trim(),payment:form.elements.pay.value})}); }
    catch(e) { msg.className="form-msg error"; msg.textContent=e.message; if(btn)btn.disabled=false; return; }
    setCart({ restaurantId: null, items: [], promo: "" });
    location.href = "track.html?id=" + order.id;
});

document.addEventListener("DOMContentLoaded", async () => {
    await sessionReady;
    if (!requireLogin()) return;
    try { await refreshCart(); } catch(e) { showError(sum,e); form.querySelector('button[type="submit"]').disabled=true; return; }
    if (!getCart().items.length) { location.href = "cart.html"; return; }
    coName.value = currentUser().name;
    showSummary();
});
