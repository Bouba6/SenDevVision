import { TextLink } from "@/components/ui/Button";
import { contact } from "@/data/site";
import { usePageTitle } from "@/lib/hooks";

const mail = <TextLink href={contact.emailHref}>{contact.email}</TextLink>;

const parts = [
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
    body: "Votre réponse sur la mesure d'audience, et le mode clair ou sombre, pour afficher la bonne couleur dès l'ouverture.",
  },
  {
    title: "Les autres services",
    body: "Le site est hébergé par Vercel. La carte de la page Contact vient de Google Maps. Pour s'afficher, ces services reçoivent votre adresse IP, comme tout site que vous visitez.",
  },
  {
    title: "Vos droits",
    body: <>Pour consulter, corriger ou faire supprimer vos informations, écrivez-nous à {mail}. Vous pouvez aussi vous adresser à la Commission de protection des données personnelles du Sénégal (CDP).</>,
  },
];

export default function PrivacyPage() {
  usePageTitle("Confidentialité");
  return (
    <section className="shell pb-20 pt-10 lg:pb-28 lg:pt-20">
      <h1 className="text-display max-w-3xl">Vos données, en clair</h1>
      <p className="mt-5 max-w-xl text-lead text-slate">Ce que le site recueille, pourquoi, et comment le refuser.</p>
      <div className="mt-12 max-w-3xl border-b border-line lg:mt-16">
        {parts.map(({ title, body }) => (
          <div key={title} className="border-t border-line py-7">
            <h2 className="text-heading font-semibold">{title}</h2>
            <p className="mt-2.5 leading-relaxed text-slate">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-[0.9375rem] text-slate">Dernière mise à jour : 27 décembre 2026.</p>
    </section>
  );
}
