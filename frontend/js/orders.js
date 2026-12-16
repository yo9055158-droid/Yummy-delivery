/* orders.js - order history */

const ordersBox = document.getElementById("ordersBox");

document.addEventListener("DOMContentLoaded", async () => {
    await sessionReady;
    if (!requireLogin()) return;
    let rows; try { rows = await getOrders(); } catch(e) { showError(ordersBox,e); return; }
    if (!rows.length) {
        ordersBox.innerHTML = `<div class="empty-state"><p>You have not ordered yet.</p><a class="btn btn-fill" href="restaurants.html">Find something to eat</a></div>`;
        return;
    }
    ordersBox.innerHTML = rows.map(o => {
        const st = orderStage(o);
        const done = st.index === STAGES.length - 1;
        const count = o.items.reduce((n, i) => n + i.qty, 0);
        return `
        <a class="order-card" href="track.html?id=${esc(o.id)}">
            <div>
                <h3>${esc(o.restaurantName)}</h3>
                <p>Order ${esc(o.id)}, ${count} items, ${new Date(o.createdAt).toLocaleString()}</p>
            </div>
            <div style="text-align:right">
                <span class="pill ${done ? "done" : "pill-accent"}">${STAGES[st.index].label}</span>
                <p style="margin-top:.35rem"><strong style="color:var(--text)">${money(o.total)}</strong></p>
            </div>
        </a>`;
    }).join("");
});
