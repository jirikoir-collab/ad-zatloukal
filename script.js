const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "×" : "☰";
  });
}
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => {
  nav?.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
  if (menuButton) menuButton.textContent = "☰";
}));
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const form = document.getElementById("requestForm");
const feedback = document.getElementById("formFeedback");
if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = encodeURIComponent("Poptávka přepravy – AD-ZATLOUKAL");
    const body = encodeURIComponent(
`NOVÁ POPTÁVKA PŘEPRAVY

Odkud: ${data.get("from")}
Kam: ${data.get("to")}
Druh nákladu: ${data.get("cargo") || "Neuvedeno"}
Termín nakládky: ${data.get("date") || "Neuvedeno"}
Hmotnost / množství: ${data.get("weight") || "Neuvedeno"}
Rozměry / poznámka: ${data.get("dimensions") || "Neuvedeno"}

KONTAKT
Jméno / firma: ${data.get("name")}
Telefon: ${data.get("phone")}
E-mail: ${data.get("email")}

Doplňující informace:
${data.get("message") || "Neuvedeno"}`
    );
    feedback.textContent = "Otevíráme váš e-mailový program s připravenou poptávkou…";
    window.location.href = `mailto:info@ad-zatloukal.cz?subject=${subject}&body=${body}`;
  });
}
