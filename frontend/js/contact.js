/* contact.js - validated contact form saved through the API */

const cform = document.getElementById("contactForm");
const cmsg = document.getElementById("formMsg");

const rules = {
    cName: v => (v.trim().length >= 2 ? "" : "Enter your name"),
    cEmail: v => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email"),
    cPhone: v => (/^(\+?20|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter an Egyptian mobile number, like 01012345678"),
    cMessage: v => (v.trim().length >= 10 ? "" : "Write at least 10 characters")
};

function check(id) {
    const input = document.getElementById(id);
    const text = rules[id](input.value);
    input.classList.toggle("invalid", !!text);
    document.getElementById(id + "Err").textContent = text;
    return !text;
}

Object.keys(rules).forEach(id => document.getElementById(id).addEventListener("blur", () => check(id)));

cform.addEventListener("submit", async e => {
    e.preventDefault();
    cmsg.className = "form-msg";
    cmsg.textContent = "";
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { cmsg.className = "form-msg error"; cmsg.textContent = "Fix the highlighted fields and send again."; return; }

    const btn = cform.querySelector('button[type="submit"]'); if(btn) btn.disabled=true;
    try { await api("messages",false,{method:"POST",body:JSON.stringify({name:cName.value.trim(),email:cEmail.value.trim(),phone:cPhone.value.trim(),message:cMessage.value.trim()})}); } catch(e) { cmsg.className="form-msg error"; cmsg.textContent=e.message; return; } finally { if(btn)btn.disabled=false; }
    cform.reset();
    cmsg.className = "form-msg ok";
    cmsg.textContent = "Thanks, your message has been saved.";
});
