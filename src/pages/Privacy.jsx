import { TextLink } from "@/components/ui/Button";
import { contact } from "@/data/site";
import { usePageTitle } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";

const mail = <TextLink href={contact.emailHref}>{contact.email}</TextLink>;

const parts = {
  fr: [
    {
      title: "Quand vous nous écrivez",
      body: "Le formulaire de contact nous transmet votre nom, votre e-mail, votre téléphone, le service choisi et votre message. Ils servent uniquement à vous répondre. L'envoi passe par le service Web3Forms, qui nous les remet par e-mail.",
    },
    {
      title: "La mesure d'audience",
      body: "Avec votre accord, et seulement dans ce cas, Google Analytics compte les pages vues, les clics sur nos coordonnées et les demandes envoyées, avec une localisation approximative et le type d'appareil. Votre nom, votre e-mail et votre message ne lui sont jamais transmis, et rien n'est utilisé pour la publicité. Ses cookies durent 13 mois au plus.",
    },
    {
      title: "Changer d'avis",
      body: "Le lien « Gérer les cookies », en bas de chaque page, rouvre vos préférences. Si vous refusez, la mesure s'arrête et ses cookies sont supprimés. Nous reposons la question après six mois.",
    },
    {
      title: "Ce que le site garde sur votre appareil",
      body: "Votre réponse sur la mesure d'audience, la langue choisie, et le mode clair ou sombre, pour afficher la bonne couleur dès l'ouverture.",
    },
    {
      title: "Les autres services",
      body: "Le site est hébergé par Vercel. La carte de la page Contact vient de Google Maps. Pour s'afficher, ces services reçoivent votre adresse IP, comme tout site que vous visitez.",
    },
    {
      title: "Vos droits",
      body: <>Pour consulter, corriger ou faire supprimer vos informations, écrivez-nous à {mail}. Vous pouvez aussi vous adresser à la Commission de protection des données personnelles du Sénégal (CDP).</>,
    },
  ],
  en: [
    {
      title: "When you write to us",
      body: "The contact form sends us your name, email, phone number, chosen service and message. They are only used to reply to you. The form is sent through Web3Forms, which delivers it to us by email.",
    },
    {
      title: "Audience measurement",
      body: "With your consent, and only then, Google Analytics counts page views, clicks on our contact details and requests sent, with an approximate location and the type of device. Your name, email and message are never passed on to it, and nothing is used for advertising. Its cookies last 13 months at most.",
    },
    {
      title: "Changing your mind",
      body: "The “Manage cookies” link, at the bottom of every page, reopens your preferences. If you refuse, measurement stops and its cookies are deleted. We ask again after six months.",
    },
    {
      title: "What the site keeps on your device",
      body: "Your answer about audience measurement, the language you chose, and light or dark mode, to show the right colour as soon as the site opens.",
    },
    {
      title: "Other services",
      body: "The site is hosted by Vercel. The map on the Contact page comes from Google Maps. To work, these services receive your IP address, like any site you visit.",
    },
    {
      title: "Your rights",
      body: <>To view, correct or delete your information, write to us at {mail}. You can also contact Senegal's data protection authority, the Commission de protection des données personnelles (CDP).</>,
    },
  ],
};

export default function PrivacyPage() {
  const { language, t } = useLanguage();
  usePageTitle(t("Confidentialité", "Privacy"));
  return (
    <section className="shell pb-20 pt-10 lg:pb-28 lg:pt-20">
      <h1 className="text-display max-w-3xl">{t("Vos données, en clair", "Your data, in plain words")}</h1>
      <p className="mt-5 max-w-xl text-lead text-slate">{t("Ce que le site recueille, pourquoi, et comment le refuser.", "What the site collects, why, and how to refuse.")}</p>
      <div className="mt-12 max-w-3xl border-b border-line lg:mt-16">
        {parts[language].map(({ title, body }) => (
          <div key={title} className="border-t border-line py-7">
            <h2 className="text-heading font-semibold">{title}</h2>
            <p className="mt-2.5 leading-relaxed text-slate">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-[0.9375rem] text-slate">{t("Dernière mise à jour : 28 décembre 2026.", "Last updated: 28 December 2026.")}</p>
    </section>
  );
}
