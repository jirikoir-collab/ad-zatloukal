import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    from,
    to,
    cargo,
    date,
    weight,
    dimensions,
    name,
    phone,
    email,
    message,
  } = req.body || {};

  if (!from || !to || !cargo || !date || !weight || !name || !phone || !email) {
    return res.status(400).json({ error: "Vyplňte prosím všechna povinná pole." });
  }

  try {
    await resend.emails.send({
      from: "Poptávky <noreply@ad-zatloukal.cz>",
      to: ["info@ad-zatloukal.cz"],
      replyTo: email,
      subject: `Nová poptávka: ${from} → ${to} (${name})`,
      text: [
        `Odkud: ${from}`,
        `Kam: ${to}`,
        `Druh nákladu: ${cargo}`,
        `Termín nakládky: ${date}`,
        `Hmotnost / množství: ${weight}`,
        `Rozměry / poznámka: ${dimensions || "-"}`,
        "",
        `Jméno / firma: ${name}`,
        `Telefon: ${phone}`,
        `E-mail: ${email}`,
        "",
        `Doplňující informace:\n${message || "-"}`,
      ].join("\n"),
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "E-mail se nepodařilo odeslat." });
  }
}