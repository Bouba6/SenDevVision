import { DotText } from "@/components/effects/DotText";
import { Button } from "@/components/ui/Button";
import { usePageTitle } from "@/lib/hooks";

export default function NotFound({ title = "Cette page n'existe pas" }) {
  usePageTitle("Page introuvable");
  return (
    <section className="shell flex min-h-[70dvh] flex-col items-start justify-center py-20">
      <DotText text="404" className="mb-8 h-44 max-w-md sm:h-64 sm:max-w-2xl" />
      <h1 className="text-display max-w-3xl">{title}</h1>
      <p className="mt-5 max-w-lg text-lead text-slate">
        Le lien est peut-être ancien ou incomplet. Vous pouvez repartir de l'accueil ou parcourir nos services.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Button to="/accueil">Retour à l'accueil</Button>
        <Button to="/services" variant="outline">Voir nos services</Button>
      </div>
    </section>
  );
}
