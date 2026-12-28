import { DotText } from "@/components/effects/DotText";
import { Button } from "@/components/ui/Button";
import { usePageTitle } from "@/lib/hooks";
import { useLanguage } from "@/lib/language";

export default function NotFound({ title }) {
  const { t } = useLanguage();
  usePageTitle(t("Page introuvable", "Page not found"));
  return (
    <section className="shell flex min-h-[70dvh] flex-col items-start justify-center py-20">
      <DotText text="404" className="mb-8 h-44 max-w-md sm:h-64 sm:max-w-2xl" />
      <h1 className="text-display max-w-3xl">{title ?? t("Cette page n'existe pas", "This page does not exist")}</h1>
      <p className="mt-5 max-w-lg text-lead text-slate">
        {t(
          "Le lien est peut-être ancien ou incomplet. Vous pouvez repartir de l'accueil ou parcourir nos services.",
          "The link may be old or incomplete. You can go back to the home page or browse our services."
        )}
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Button to="/accueil">{t("Retour à l'accueil", "Back to home")}</Button>
        <Button to="/services" variant="outline">{t("Voir nos services", "See our services")}</Button>
      </div>
    </section>
  );
}
