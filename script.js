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

document.querySelectorAll('.address-input').forEach(input => {
  let timeout;
  let list = document.createElement('ul');
  list.className = 'address-suggestions';
  list.style.display = 'none';
  input.parentElement.appendChild(list);

  input.addEventListener('input', () => {
    clearTimeout(timeout);
    const query = input.value.trim();

    if (query.length < 3) {
      list.style.display = 'none';
      return;
    }

    // Počká 300 ms po dopsání, aby neposílal zbytečně moc požadavků
    timeout = setTimeout(async () => {
      try {
        // Omezení na Evropu (cca souřadnice bbox) a češtinu/angličtinu
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lang=cs&bbox=-11,34,35,71`;
        const res = await fetch(url);
        const data = await res.json();

        list.innerHTML = '';
        if (!data.features || data.features.length === 0) {
          list.style.display = 'none';
          return;
        }

        data.features.forEach(feature => {
          const p = feature.properties;
          const street = [p.street, p.housenumber].filter(Boolean).join(' ');
          const city = [p.postcode, p.city || p.town || p.village].filter(Boolean).join(' ');
          const country = p.country || '';

          // Složení čitelné adresy
          const fullAddress = [p.name !== p.street ? p.name : '', street, city, country]
            .filter(Boolean)
            .join(', ');

          const li = document.createElement('li');
          li.textContent = fullAddress;
          li.addEventListener('click', () => {
            input.value = fullAddress;
            list.style.display = 'none';
          });
          list.appendChild(li);
        });

        list.style.display = 'block';
      } catch (err) {
        list.style.display = 'none';
      }
    }, 300);
  });

  // Zavření seznamu při kliknutí mimo
  document.addEventListener('click', (e) => {
    if (!input.parentElement.contains(e.target)) {
      list.style.display = 'none';
    }
  });
});