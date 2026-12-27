export const navItems = [
  { label: "Accueil", to: "/accueil" },
  { label: "Services", to: "/services" },
  { label: "À propos", to: "/apropos" },
  { label: "Contact", to: "/contact" },
];

/* Google Analytics 4 measurement ID ("G-..."). Public. Empty: no measurement, no question to visitors. */
export const gaId = "G-RB3F8WQ4ZF";

export const contact = {
  phone: "+221 77 815 65 69",
  phoneHref: "tel:+221778156569",
  hours: "Lun-Ven, 9h-18h",
  email: "contact@sendevvision.com",
  emailHref: "mailto:contact@sendevvision.com",
  emailNote: "Réponse sous 24h",
  city: "Dakar, Sénégal",
  cityNote: "Disponible à distance",
  mapSrc:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d123498.57899790628!2d-17.612092494964585!3d14.693887291090016!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xec1728d9a13ec19%3A0x52c078b1c37b3b4e!2sGroupe%20ISM%20Dakar!5e0!3m2!1sfr!2ssn!4v1750734637235!5m2!1sfr!2ssn",
};

export const contactLink = (service) =>
  service ? `/contact?service=${encodeURIComponent(service)}` : "/contact";
