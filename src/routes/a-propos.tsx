import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  Handshake,
  KeyRound,
  Landmark,
  MapPin,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";
import { Button } from "@/components/ui/button";
import dahliaKisangani from "@/assets/team/dahlia-kisangani.webp";
import kalangaLumbayi from "@/assets/team/kalanga-lumbayi.webp";
import kiaraWazolaManasse from "@/assets/team/kiara-wazola-manasse.webp";
import mbavuDiyoka from "@/assets/team/mbavu-diyoka.webp";
import mbomboTshiabuMimie from "@/assets/team/mbombo-tshiabu-mimie.webp";
import pakuEdingwe from "@/assets/team/paku-edingwe.webp";
import snehaBardai from "@/assets/team/sneha-bardai.webp";
import vanguNsauAlain from "@/assets/team/vangu-nsau-alain.webp";

const EXPERTISE = [
  {
    icon: KeyRound,
    title: "Vente et location",
    description: "Villas, appartements et biens professionnels sélectionnés selon votre projet.",
  },
  {
    icon: Landmark,
    title: "Terrains",
    description: "Des opportunités foncières étudiées avec une attention particulière portée à la localisation.",
  },
  {
    icon: TrendingUp,
    title: "Investissement",
    description: "Une lecture claire du marché pour identifier des opportunités immobilières rentables en RDC.",
  },
  {
    icon: Building2,
    title: "Accompagnement",
    description: "Un interlocuteur disponible de la recherche du bien jusqu'à la concrétisation du projet.",
  },
];

const VALUES = [
  {
    icon: MapPin,
    title: "Expertise locale",
    description: "Une connaissance concrète du marché immobilier congolais et de ses réalités.",
  },
  {
    icon: ShieldCheck,
    title: "Confiance",
    description: "Des informations claires et un accompagnement attentif à chaque étape.",
  },
  {
    icon: Handshake,
    title: "Relation durable",
    description: "Nous construisons chaque collaboration autour de l'écoute et de vos priorités.",
  },
];

const TEAM = [
  { name: "Dahlia Kisangani", role: "CEO", image: dahliaKisangani },
  {
    name: "Kalanga Lumbayi Shekinah",
    role: "Sales Agent",
    image: kalangaLumbayi,
  },
  { name: "Kiara Wazola Manasse", role: "HR", image: kiaraWazolaManasse },
  { name: "Mbavu Diyoka Saint-Dick", role: "Sales Agent", image: mbavuDiyoka },
  {
    name: "Mbombo Tshiabu Mimie",
    role: "Assistant Property Manager",
    image: mbomboTshiabuMimie,
  },
  { name: "Paku Edlingwe Maera", role: "Sales Agent", image: pakuEdingwe },
  {
    name: "Sneha Bardai",
    role: "Assistant Sales & Marketing",
    image: snehaBardai,
  },
  {
    name: "Vangu N'Safu Alain",
    role: "Administrator Coordinator",
    image: vanguNsauAlain,
  },
];

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos - Agence Rose Immobilier" },
      {
        name: "description",
        content:
          "Découvrez Agence Rose, votre expert immobilier pour la vente, la location et l'investissement en République démocratique du Congo.",
      },
      { property: "og:title", content: "À propos d'Agence Rose" },
      {
        property: "og:description",
        content: "Une équipe engagée au service de vos projets immobiliers en RDC.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-background">
      <Header />
      <main>
        <section className="relative flex h-[82svh] min-h-[620px] w-full max-w-[100vw] items-end overflow-hidden bg-ink text-ink-foreground sm:max-h-[780px]">
          <img
            src={dahliaKisangani}
            alt="Dahlia Kisangani, CEO d'Agence Rose"
            className="absolute bottom-0 right-[-24%] h-[72%] max-w-none object-contain object-bottom opacity-75 [transform:scaleX(-1)] sm:right-[2%] sm:h-[96%] sm:opacity-100"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,20,21,0.98)_0%,rgba(20,20,21,0.88)_43%,rgba(20,20,21,0.18)_78%),linear-gradient(0deg,rgba(20,20,21,0.82)_0%,transparent_52%)]" />
          <div className="section-shell relative z-10 pb-14 sm:pb-20">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Immobilier en RDC</p>
            <h1 className="mt-4 max-w-3xl text-5xl font-extrabold leading-[1.02] sm:text-7xl">Agence Rose</h1>
            <p className="mt-5 max-w-[calc(100vw-2.5rem)] text-base leading-relaxed text-ink-foreground/80 sm:max-w-2xl sm:text-xl">
              Votre expert immobilier pour acheter, vendre, louer et investir avec confiance en République
              démocratique du Congo.
            </p>
            <div className="mt-8 flex max-w-[calc(100vw-2.5rem)] flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link to="/proprietes">Découvrir nos biens <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="onDark" className="w-full sm:w-auto">
                <Link to="/contact">Parler à notre équipe</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="section-shell py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="eyebrow">Pourquoi nous ?</p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
                L'immobilier, avec une vision claire du terrain.
              </h2>
            </div>
            <div className="lg:pt-8">
              <p className="text-lg leading-relaxed text-foreground sm:text-2xl">
                Agence Rose est votre expert immobilier pour la vente et la location de villas, appartements,
                terrains et opportunités rentables en RDC.
              </p>
              <p className="mt-6 max-w-2xl leading-relaxed text-muted-foreground">
                Notre équipe réunit connaissance du marché, disponibilité et sens du service. Nous prenons le
                temps de comprendre votre projet pour vous proposer des solutions adaptées, qu'il s'agisse de
                trouver un logement, vendre un bien ou préparer un investissement.
              </p>
            </div>
          </div>

          <div className="mt-16 grid border-y border-border sm:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                className={`py-8 sm:px-7 ${index > 0 ? "border-t border-border sm:border-l sm:border-t-0" : ""}`}
              >
                <Icon className="size-6 text-primary" />
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-ink py-16 text-ink-foreground sm:py-24">
          <div className="section-shell">
            <div className="max-w-2xl">
              <p className="eyebrow">Notre expertise</p>
              <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">Un accompagnement adapté à chaque projet.</h2>
            </div>
            <div className="mt-12 grid gap-x-10 gap-y-0 sm:grid-cols-2 lg:grid-cols-4">
              {EXPERTISE.map(({ icon: Icon, title, description }) => (
                <article key={title} className="border-t border-ink-foreground/15 py-7">
                  <Icon className="size-6 text-primary" />
                  <h3 className="mt-5 text-lg font-bold">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-foreground/60">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="equipe" className="section-shell py-16 sm:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Notre équipe</p>
              <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">Les visages derrière Agence Rose.</h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Une équipe proche de vous, mobilisée pour donner à chaque projet immobilier l'attention qu'il mérite.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {TEAM.map((member) => (
              <article key={member.name}>
                <div className="overflow-hidden rounded-md bg-muted">
                  <img
                    src={member.image}
                    alt={member.name}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-4 text-base font-bold sm:text-lg">{member.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{member.role}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-t border-border bg-surface py-16 sm:py-20">
          <div className="section-shell flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow">Votre projet commence ici</p>
              <h2 className="mt-4 text-3xl font-extrabold sm:text-5xl">Parlons de votre prochain projet immobilier.</h2>
            </div>
            <Button asChild size="lg" className="shrink-0 self-start lg:self-auto">
              <Link to="/contact">Nous contacter <ArrowRight /></Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
      <LazyAuthModal />
    </div>
  );
}
