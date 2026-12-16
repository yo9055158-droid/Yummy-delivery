/* Landing page: Figma layout, live restaurant data from Express. */
const demoReviews = [
    {name:'Mariam',area:'Smouha',text:'The koshary arrived hot and the tracking page was easy to follow.'},
    {name:'Omar',area:'Stanley',text:'I like seeing the delivery fee and the total before confirming.'},
    {name:'Nour',area:'Miami',text:'Finding a favourite restaurant and ordering dinner is simple.'},
    {name:'Salma',area:'Gleem',text:'The variety of menus makes choosing a meal convenient.'}
];
let reviewIndex = 0, galleryIndex = 0;
function renderReviews(){
    const count=demoReviews.length;
    document.getElementById('reviews').innerHTML=[0,1].map(i=>{const r=demoReviews[(reviewIndex+i)%count];return `<article class="f-review-card"><div class="f-review-top"><div class="f-review-avatar" aria-hidden="true">${esc(r.name[0])}</div><div><div class="f-review-name">${esc(r.name)}</div><div class="f-review-meta">${esc(r.area)} · Sample review</div><div class="f-stars" aria-label="5 stars">★★★★★</div></div></div><div class="f-review-mark" aria-hidden="true">“</div><p>${esc(r.text)}</p></article>`}).join('');
    document.getElementById('reviewDots').innerHTML=demoReviews.map((_,i)=>`<span class="${i===reviewIndex?'active':''}"></span>`).join('');
}
function renderGallery(){
    if(!RESTAURANTS.length)return;
    const n=RESTAURANTS.length;
    [['galleryLeft',-1],['galleryMain',0],['galleryRight',1]].forEach(([id,offset])=>{
        const r=RESTAURANTS[(galleryIndex+offset+n)%n];
        document.getElementById(id).innerHTML=`<a href="restaurant.html?id=${encodeURIComponent(r.id)}" aria-label="View ${esc(r.name)}"><img src="${esc(r.cover||'/images/food/default.svg')}" alt="${esc(r.cuisine)} food"></a>`;
    });
    document.getElementById('galleryTitle').textContent=RESTAURANTS[galleryIndex].cuisine;
}
document.addEventListener('DOMContentLoaded',async()=>{
    renderReviews();
    for(const [id,step] of [['reviewPrev',-1],['reviewNext',1]]) document.getElementById(id).addEventListener('click',()=>{reviewIndex=(reviewIndex+step+demoReviews.length)%demoReviews.length;renderReviews();});
    for(const [id,step] of [['galleryPrev',-1],['galleryNext',1]]) document.getElementById(id).addEventListener('click',()=>{if(RESTAURANTS.length){galleryIndex=(galleryIndex+step+RESTAURANTS.length)%RESTAURANTS.length;renderGallery();}});
    // One FAQ answer at a time, preserving the reference accordion geometry.
    document.querySelectorAll('.f-faq-list details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.f-faq-list details').forEach(other=>{if(other!==d)other.open=false;});}));
    const box=document.getElementById('topRest');
    try{
        await loadRestaurants();
        const top=[...RESTAURANTS].sort((a,b)=>b.rating-a.rating).slice(0,4);
        box.innerHTML=top.length?top.map(r=>`<a class="f-food-card" href="restaurant.html?id=${encodeURIComponent(r.id)}" aria-label="${esc(r.name)} – ${esc(r.cuisine)} cuisine"><img src="${esc(r.cover||'/images/food/default.svg')}" alt="${esc(r.cuisine)} food"><span>${esc(r.cuisine)}</span></a>`).join(''):'<p class="f-loading">No restaurants available.</p>';
        renderGallery();
    }catch(e){box.innerHTML='<p class="f-loading" role="alert"></p>';box.firstChild.textContent=e.message||'Could not load restaurants.';}
});
