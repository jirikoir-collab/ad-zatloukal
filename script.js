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
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const submitBtn = form.querySelector(".submit-button");
    const payload = Object.fromEntries(new FormData(form).entries());

    if (submitBtn) submitBtn.disabled = true;
    if (feedback) feedback.textContent = "Odesílám poptávku…";

    try {
      const res = await fetch("/api/poptavka", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Nepodařilo se odeslat poptávku.");
      }

      form.reset();
      if (feedback) {
        feedback.textContent = "Poptávka byla úspěšně odeslána. Brzy se ozveme.";
      }
    } catch (err) {
      if (feedback) {
        feedback.textContent = err.message || "Chyba při odesílání, zkuste to prosím znovu.";
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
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
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&bbox=-11,34,35,71`;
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