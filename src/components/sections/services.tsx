import { ArrowRight, Key, Search, Tag } from "lucide-react";
import { SectionHeading, Reveal } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/app-context";
import { toast } from "sonner";

const SERVICES = [
  {
    icon: Search,
    title: "Acheter",
    body: "Un conseiller dédié analyse votre budget, présélectionne les biens et organise vos visites groupées en une journée.",
    cta: "Trouver mon bien",
  },
  {
    icon: Key,
    title: "Louer",
    body: "Dossier locatif numérique, bail électronique et garantie loyers impayés. Vous emménagez en moins de deux semaines.",
    cta: "Voir les locations",
  },
  {
    icon: Tag,
    title: "Vendre",
    body: "Estimation gratuite sous 24 h, reportage photo professionnel et diffusion sur les cinq premiers portails du pays.",
    cta: "Estimer mon bien",
  },
];

export function Services() {
  const { requireAuth } = useApp();

  return (
    <section id="services" className="bg-background py-20">
      <div className="section-shell">
        <SectionHeading
          eyebrow="Nos services"
          title="Accompagnés du premier clic aux clés"
          description="Trois parcours pensés pour le marché congolais, opérés par des équipes locales."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {SERVICES.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08} className="h-full">
              <article className="group hover-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-[var(--shadow-soft)]">
                <span className="grid size-14 place-items-center rounded-2xl bg-ink text-ink-foreground transition-colors duration-300 group-hover:bg-primary">
                  <s.icon className="size-6" />
                </span>
                <h3 className="mt-6 text-xl font-extrabold">{s.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                <Button
                  variant="link"
                  className="mt-5 h-auto w-fit p-0"
                  onClick={() => requireAuth(() => toast.success(`${s.title} : un conseiller vous rappelle`))}
                >
                  {s.cta} <ArrowRight />
                </Button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
