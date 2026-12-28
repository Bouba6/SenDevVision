import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Github, Linkedin, Mail } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Portrait } from "@/components/ui/Portrait";
import { useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

const grounds = ["bg-mint", "bg-haze", "bg-haze", "bg-mint", "bg-haze", "bg-emerald", "bg-mint", "bg-haze"];

function MemberProfile({ member, ground, onPrevious, onNext }) {
  const { t } = useLanguage();
  const links = [
    { label: "LinkedIn", href: member.linkedin, icon: Linkedin },
    { label: "GitHub", href: member.github, icon: Github },
    { label: t("E-mail", "Email"), href: member.email && `mailto:${member.email}`, icon: Mail },
  ].filter(({ href }) => href);
  const arrow = "grid size-11 place-items-center rounded-full border border-line-strong transition-colors hover:border-ink hover:bg-mist";
  return (
    <div className="grid md:grid-cols-[2fr_3fr]">
      <Portrait member={member} headTop={0.18} headSize={0.42} className={cn(member.cut === false ? "max-md:aspect-square" : "max-md:h-60", "md:min-h-[30rem]", ground)} />
      <div className="flex flex-col p-6 sm:p-10">
        <div key={member.id} className="page-in" aria-live="polite">
          <h2 id="member-name" className="pr-10 text-[1.75rem] leading-tight tracking-tight">{member.name}</h2>
          <p className="mt-2 text-slate">{member.role}</p>
          {member.quote && <blockquote className="mt-7 text-lead">{t(`«\u00a0${member.quote}\u00a0»`, `“${member.quote}”`)}</blockquote>}
          {member.strengths && (
            <>
              <h3 className="sr-only">{t("Points forts", "Strengths")}</h3>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                {member.strengths.map((strength) => (
                  <li key={strength} className="flex items-baseline gap-2.5">
                    <span className="vee" aria-hidden="true" />
                    {strength}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-9">
          <ul className="flex flex-wrap gap-x-5">
            {links.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                  className="inline-flex items-center gap-2 py-2.5 font-medium transition-colors hover:text-emerald-deep"
                >
                  <Icon className="size-[1.125rem]" /> {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onPrevious} aria-label={t("Profil précédent", "Previous profile")} className={arrow}><ArrowLeft className="size-5" /></button>
            <button type="button" onClick={onNext} aria-label={t("Profil suivant", "Next profile")} className={arrow}><ArrowRight className="size-5" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Uncovered along the 2:1 cut of the logo. */
const covered = "polygon(0% 0%, 0% 0%, -65% 100%, 0% 100%)";
const uncovered = "polygon(0% 0%, 165% 0%, 100% 100%, 0% 100%)";

/* `index` is the open profile, or null. The page owns it: the group photo opens profiles too. */
export function TeamGrid({ team, index, setIndex }) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const move = (step) => setIndex((current) => (current + step + team.length) % team.length);
  /* The list item is what gets watched: a fully clipped element never counts as visible. */
  const watch = !reduced && { initial: "covered", whileInView: "uncovered", viewport: { once: true, amount: 0.25 } };
  const reveal = (position) => !reduced && {
    variants: {
      covered: { clipPath: covered },
      uncovered: { clipPath: uncovered, transition: { duration: 0.9, delay: (position % 4) * 0.09, ease: [0.22, 0.8, 0.24, 1] } },
    },
  };

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-12">
        {team.map((member, position) => (
          <motion.li key={member.id} {...watch}>
            <button
              type="button"
              onClick={() => setIndex(position)}
              aria-haspopup="dialog"
              className="group block w-full text-left"
            >
              <motion.span className="block" {...reveal(position)}>
                <Portrait
                  member={member}
                  className={cn(
                    "aspect-[4/5] rounded-tl-[clamp(3rem,8vw,7rem)] transition-[border-radius] duration-500 ease-brand group-hover:rounded-tl-none",
                    grounds[position]
                  )}
                />
              </motion.span>
              <span className="mt-4 block font-semibold leading-snug">{member.name}</span>
              <span className="mt-1 block text-[0.9375rem] leading-snug text-slate">{member.role}</span>
            </button>
            {/* In the text for robots: on the site, it opens with the profile. */}
            {import.meta.env.SSR && member.quote && <blockquote>{member.quote}</blockquote>}
          </motion.li>
        ))}
        <li className="col-span-full">
          <Link
            to="/contact"
            className="on-ink group flex items-center gap-5 rounded-br-[clamp(3rem,8vw,7rem)] bg-navy px-6 py-9 text-white transition-colors duration-200 hover:bg-navy-raised sm:gap-7 sm:px-10 sm:py-12"
          >
            <span className="vee size-6 shrink-0 sm:size-9" aria-hidden="true" />
            <span className="text-lg font-semibold leading-snug sm:text-heading">
              {t("Et vous, quel est votre projet\u00a0?", "And you, what is your project?")}
            </span>
            <ArrowRight className="ml-auto size-6 shrink-0 transition-transform duration-300 ease-brand group-hover:translate-x-1.5" />
          </Link>
        </li>
      </ul>

      <Modal
        open={index !== null}
        onClose={() => setIndex(null)}
        labelledBy="member-name"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
      >
        {index !== null && (
          <MemberProfile
            member={team[index]}
            ground={grounds[index]}
            onPrevious={() => move(-1)}
            onNext={() => move(1)}
          />
        )}
      </Modal>
    </>
  );
}
