/* auth.js - login.html + register.html
   Accounts are stored in MongoDB through the Express API. */

function nextUrl() {
    const n = new URLSearchParams(location.search).get("next");
    // only allow same-site relative pages
    return n && /^[\w\-]+\.html([?#][\w\-=&%.]*)?$/.test(n) ? n : "restaurants.html";
}

const form = document.getElementById("authForm");
const msg = document.getElementById("formMsg");
const isRegister = !!document.getElementById("authName");

function fieldError(id, text) {
    const input = document.getElementById(id);
    input.classList.toggle("invalid", !!text);
    document.getElementById(id + "Err").textContent = text || "";
    return !text;
}

form.addEventListener("submit", async e => {
    e.preventDefault();
    msg.className = "form-msg";
    msg.textContent = "";

    const email = document.getElementById("authEmail").value.trim().toLowerCase();
    const password = document.getElementById("authPassword").value;
    let ok = fieldError("authEmail", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Enter a valid email, like name@example.com");

    if (isRegister) {
        const name = document.getElementById("authName").value.trim();
        const confirm = document.getElementById("authConfirm").value;
        ok = fieldError("authName", name.length >= 2 ? "" : "Enter your full name") && ok;
        ok = fieldError("authPassword", password.length >= 6 ? "" : "Use at least 6 characters") && ok;
        ok = fieldError("authConfirm", password === confirm ? "" : "Passwords do not match") && ok;
        if (!ok) return;
    } else {
        ok = fieldError("authPassword", password ? "" : "Enter your password") && ok;
        if (!ok) return;
    }
    const btn = form.querySelector('button[type="submit"]');
    if(btn) btn.disabled = true;
    try { await api("auth/" + (isRegister ? "register" : "login"), false, {method:"POST",body:JSON.stringify({email,password,...(isRegister?{name:document.getElementById("authName").value.trim()}: {})})}); location.href=nextUrl(); }
    catch(e) { msg.className="form-msg error"; msg.textContent=e.message; if(btn)btn.disabled=false; }

});

// keep the ?next= value when switching between the two pages
const switchLink = document.getElementById("switchLink");
const next = new URLSearchParams(location.search).get("next");
if (switchLink && next) switchLink.href += "?next=" + encodeURIComponent(next);
