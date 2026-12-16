/* track.js - live order tracking (demo speed) */

const box = document.getElementById("trackBox");
const orderId = new URLSearchParams(location.search).get("id");
let timer;

function fmtSecs(s) { return s < 60 ? Math.round(s) + "s" : Math.floor(s / 60) + "m " + Math.round(s % 60) + "s"; }

function paint(order) {
    const st = orderStage(order);
    const done = st.index === STAGES.length - 1;
    const left = Math.max(0, STAGES[3].at - st.secs);

    document.getElementById("stage").textContent = STAGES[st.index].label;
    document.getElementById("eta").textContent = done ? "Enjoy your meal." : "Arriving in about " + fmtSecs(left) + " (demo speed)";
    document.getElementById("barFill").style.width = st.percent + "%";
    document.querySelectorAll(".step").forEach((el, i) => {
        el.classList.toggle("done", i < st.index || done);
        el.classList.toggle("current", i === st.index && !done);
    });
    if (done) clearInterval(timer);
}

function render(order) {
    document.title = "Order " + order.id + " | Yummy";
    const steps = STAGES.map(s => `<div class="step"><div class="dot"><i class="fa-solid ${s.icon}"></i></div>${s.label}</div>`).join("");
    box.innerHTML = `
    <div class="panel">
        <div class="track-status"><h2 id="stage"></h2><span class="pill">Order ${esc(order.id)}</span></div>
        <p id="eta" style="color:var(--muted);margin:.25rem 0 0"></p>
        <div class="stepper">${steps}</div>
        <div class="bar"><i id="barFill" style="width:0"></i></div>
    </div>
    <div class="cart-layout" style="margin-top:1.5rem">
        <div class="panel">
            <h3>${esc(order.restaurantName)}</h3>
            ${order.items.map(i => `<div class="sum-row"><span>${i.qty} x ${esc(i.name)}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
            <div class="sum-row"><span>Delivery fee</span><span>${money(order.fee)}</span></div>
            ${order.discount ? `<div class="sum-row off"><span>Promo ${esc(order.promo)}</span><span>-${money(order.discount)}</span></div>` : ""}
            <div class="sum-row total"><span>Total</span><span>${money(order.total)}</span></div>
        </div>
        <div class="panel">
            <h3>Delivery details</h3>
            <p style="margin-bottom:.4rem;color:var(--text)"><strong>${esc(order.name)}</strong></p>
            <p style="margin-bottom:.4rem;color:var(--muted)">${esc(order.address)}</p>
            <p style="margin-bottom:.4rem;color:var(--muted)"><i class="fa-solid fa-phone"></i> ${esc(order.phone)}</p>
            <p style="margin-bottom:.4rem;color:var(--muted)"><i class="fa-regular fa-credit-card"></i> ${order.payment === "card" ? "Card on delivery" : "Cash on delivery"}</p>
            ${order.note ? `<p style="color:var(--muted)"><i class="fa-regular fa-note-sticky"></i> ${esc(order.note)}</p>` : ""}
            <button class="btn btn-block" id="reorder" type="button" style="margin-top:1rem">Order the same again</button>
        </div>
    </div>`;

    document.getElementById("reorder").addEventListener("click", () => {
        setCart({ restaurantId: order.restaurantId, items: order.items.map(i => ({ ...i })), promo: "" });
        location.href = "cart.html";
    });
    paint(order);
    timer = setInterval(() => paint(order), 1000);
}

document.addEventListener("DOMContentLoaded", async () => {
    await sessionReady;
    if (!requireLogin()) return;
    let order; try { order = await api("orders/" + encodeURIComponent(orderId)); } catch(e) { showError(box,e); return; }
    if (!order) {
        box.innerHTML = `<p class="empty-state">We could not find this order. <a href="orders.html" style="color:var(--accent)">See your orders</a></p>`;
        return;
    }
    render(order);
});
