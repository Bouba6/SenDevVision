export const navItems = [
  { label: "Accueil", to: "/accueil" },
  { label: "Services", to: "/services" },
  { label: "Démos", to: "/demos" },
  { label: "À propos", to: "/apropos" },
  { label: "Contact", to: "/contact" },
];

/* Google Analytics 4 measurement ID ("G-..."). Public. Empty: no measurement, no question to visitors. */
export const gaId = "G-RB3F8WQ4ZF";

/* Files for Google and for people who write about us, in public/. The symbol is the square logo next to our name on Google. */
export const logo = { src: "/sendev-vision-logo.png", width: 1600, height: 500 };
export const logoSymbol = "/sendev-vision-symbole.png";

/* Addresses of the company's own pages (LinkedIn, X...). Google links them to the site. Not the pages of the members. */
export const socials = ["https://www.linkedin.com/company/sendev-vision/", "https://x.com/SenDevVision"];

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
