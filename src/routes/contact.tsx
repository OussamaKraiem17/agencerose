import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ContactMap, AGENCE_ROSE_MAPS_URL } from "@/components/map/contact-map";
import { Button } from "@/components/ui/button";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";

const ADDRESS = "Lys Center 28, Av. Forces des Armées, Ex. Haut commandement, Gombe, Kinshasa";
const PHONE = "+243 845 334 441";
const EMAIL = "info@agenceroserdc.com";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contactez-nous - AgenceRose" },
      { name: "description", content: "Retrouvez AgenceRose à Gombe, Kinshasa, ou contactez notre équipe." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main>
        <section className="bg-ink pb-16 pt-32 text-ink-foreground sm:pb-20 sm:pt-40">
          <div className="section-shell">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">AgenceRose · Kinshasa</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">Contactez-nous</h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-foreground/65 sm:text-lg">
              Une question sur un bien, une visite ou un partenariat ? Notre équipe vous répond depuis
              notre agence à Gombe.
            </p>
          </div>
        </section>

        <section className="section-shell py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Parlons de votre projet</p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Retrouvez-nous ou écrivez-nous</h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Choisissez le moyen qui vous convient. Pour une visite à l'agence, nous vous recommandons de
                nous appeler avant de vous déplacer.
              </p>

              <div className="mt-8 divide-y divide-border border-y border-border">
                <ContactItem icon={MapPin} label="Notre agence" value={ADDRESS} href={AGENCE_ROSE_MAPS_URL} />
                <ContactItem icon={Phone} label="Téléphone" value={PHONE} href={`tel:${PHONE.replaceAll(" ", "")}`} />
                <ContactItem icon={MessageCircle} label="WhatsApp" value="Écrire à notre équipe" href="https://wa.me/243845334441" />
                <ContactItem icon={Mail} label="E-mail" value={EMAIL} href={`mailto:${EMAIL}`} />
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg"><a href={`tel:${PHONE.replaceAll(" ", "")}`}><Phone /> Appeler maintenant</a></Button>
                <Button asChild size="lg" variant="outline"><a href="https://wa.me/243845334441" target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a></Button>
              </div>
            </div>

            <ContactMap />
          </div>
        </section>
      </main>
      <Footer />
      <LazyAuthModal />
    </div>
  );
}

function ContactItem({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
  href?: string;
}) {
  const content = <><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="size-4" /></span><span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</span><span className="mt-1 block text-sm font-semibold leading-relaxed">{value}</span></span></>;
  return <div className="flex gap-3 py-4">{href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined} className="flex min-w-0 gap-3 transition-colors hover:text-primary">{content}</a> : content}</div>;
}
