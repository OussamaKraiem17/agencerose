import { Instagram, Linkedin, Mail, MapPin, Music2, Phone, Twitter } from "lucide-react";
import { Logo } from "@/components/shared/logo";

const COLUMNS = [
  {
    title: "Société",
    links: ["À propos", "Nos équipes", "Carrières", "Presse", "Partenaires"],
  },
  {
    title: "Annonces",
    links: ["Acheter", "Louer", "Programmes neufs", "Terrains", "Bureaux & commerces"],
  },
  {
    title: "Support",
    links: [
      "Centre d'aide",
      "Estimer mon bien",
      "Guide de l'acheteur",
      "Signaler une annonce",
      "Nous contacter",
    ],
  },
  {
    title: "Légal",
    links: ["Conditions générales", "Politique de confidentialité", "Cookies", "Mentions légales"],
  },
];

const SOCIALS = [
  {
    icon: Instagram,
    label: "Instagram",
    href: "https://www.instagram.com/agencerose?igsh=MWcyMnUyczBhY2wybQ%3D%3D&utm_source=qr",
  },
  { icon: Twitter, label: "X", href: "https://x.com/roseagence79555?s=21" },
  {
    icon: Linkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/agence-rose-immobilier-106181363/",
  },
  {
    icon: Music2,
    label: "TikTok",
    href: "https://www.tiktok.com/@agence_rose?_t=ZM-8vbuWz2tDwl&_r=1",
  },
];

export function Footer() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="section-shell py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))]">
          <div className="min-w-0">
            <Logo inverted />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-foreground/65">
              La première plateforme immobilière de République démocratique du Congo. Annonces
              vérifiées, agences certifiées, visites organisées en 48 heures.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink-foreground/70">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <a
                  href="https://www.google.com/maps/place/4%C2%B019'01.2%22S+15%C2%B017'10.3%22E/@-4.317009,15.286197,17z/data=!3m1!4b1!4m4!3m3!8m2!3d-4.317009!4d15.286197?entry=ttu&g_ep=EgoyMDI2MDgxMi4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink-foreground"
                >
                  Lys Center 28, Av. Forces des Armées, Ex. Haut commandement, Gombe, Kinshasa
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-primary" />
                <a href="tel:+243845334441" className="hover:text-ink-foreground">
                  +243 845 334 441
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-primary" />
                <a href="mailto:info@agenceroserdc.com" className="hover:text-ink-foreground">
                  info@agenceroserdc.com
                </a>
              </li>
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="min-w-0">
              <h3 className="text-sm font-bold tracking-tight">{col.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href={
                        link === "Nous contacter"
                          ? "/contact"
                          : link === "À propos"
                            ? "/a-propos"
                            : link === "Nos équipes"
                              ? "/a-propos#equipe"
                              : "#top"
                      }
                      className="text-sm text-ink-foreground/65 transition-colors hover:text-primary"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-ink-foreground/12 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-foreground/50">
            © 2026 AgenceRose SARL. Tous droits réservés. RCCM CD/KIN/RCCM/24-B-0142.
          </p>
          <div className="flex items-center gap-2">
            {SOCIALS.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noreferrer"
                className="grid size-10 place-items-center rounded-full border border-ink-foreground/15 text-ink-foreground/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
