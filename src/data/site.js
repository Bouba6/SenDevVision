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
  hours: "Disponibles 7j/7",
  email: "contact@sendevvision.com",
  emailHref: "mailto:contact@sendevvision.com",
  emailNote: "Réponse sous 24h",
  city: "Dakar, Sénégal",
  cityNote: "Disponible à distance",
};

export const contactLink = (service) =>
  service ? `/contact?service=${encodeURIComponent(service)}` : "/contact";
