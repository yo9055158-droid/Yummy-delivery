/* restaurants.js - listing with search, cuisine filter and sorting */

const list = document.getElementById("restGrid");
const chips = document.getElementById("chips");
const qInput = document.getElementById("restSearch");
const sortSel = document.getElementById("restSort");
const countEl = document.getElementById("restCount");

let cuisine = "All";
let request = 0;
async function render() {
    const version = ++request;
    let source;
    try { source = cuisine === "All" ? RESTAURANTS : await loadRestaurants(cuisine); } catch(e) { if(version===request) showError(list,e); return; }
    if(version!==request) return;
    const q = qInput.value.trim().toLowerCase();
    let rows = source.filter(r =>
        (cuisine === "All" || r.cuisine === cuisine) &&
        (!q || (r.name + " " + r.cuisine + " " + r.area).toLowerCase().includes(q)));

    const sorters = {
        rating: (a, b) => b.rating - a.rating,
        time: (a, b) => parseInt(a.time) - parseInt(b.time),
        fee: (a, b) => a.fee - b.fee
    };
    rows.sort(sorters[sortSel.value]);

    countEl.textContent = rows.length + (rows.length === 1 ? " restaurant" : " restaurants");
    list.innerHTML = rows.length
        ? rows.map(restaurantCard).join("")
        : `<p class="empty-state">No restaurant matches. Clear the search or pick another cuisine.</p>`;
    chips.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.c === cuisine));

    rows.forEach(r => fillCover(r, list.querySelector(`[data-cover="${r.id}"]`)));
}

chips.addEventListener("click", e => {
    const b = e.target.closest("[data-c]");
    if (b) { cuisine = b.dataset.c; render(); }
});
qInput.addEventListener("input", render);
sortSel.addEventListener("change", render);

document.addEventListener("DOMContentLoaded", async () => {
    try { await loadRestaurants(); } catch(e) { showError(list,e); return; }
    const cuisines = ["All", ...new Set(RESTAURANTS.map(r => r.cuisine))];
    chips.innerHTML = cuisines.map(c => `<button class="tab" type="button" data-c="${esc(c)}">${esc(c)}</button>`).join("");
    const q = new URLSearchParams(location.search).get("q");
    if (q) qInput.value = q;
    render();
});
