import {
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Twitter,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/shared/logo";
import { useI18n } from "@/i18n";

const FOOTER_LABEL_KEYS: Record<string, string> = {
  Accueil: "footer.home",
  "Propriétés": "footer.properties",
  "Déposer une annonce": "footer.list",
  "À propos": "footer.about",
  "Notre équipe": "footer.team",
  "Contactez-nous": "footer.contactUs",
};

const MAPS_URL =
  "https://www.google.com/maps/place/4%C2%B019'01.2%22S+15%C2%B017'10.3%22E/@-4.317009,15.286197,17z/data=!3m1!4b1!4m4!3m3!8m2!3d-4.317009!4d15.286197?entry=ttu&g_ep=EgoyMDI2MDgxMi4wIKXMDSoASAFQAw%3D%3D";

const MENU = [
  { label: "Accueil", to: "/" },
  { label: "Propriétés", to: "/proprietes" },
  { label: "Déposer une annonce", to: "/deposer-une-annonce" },
  { label: "À propos", to: "/a-propos" },
  { label: "Notre équipe", to: "/a-propos", hash: "equipe" },
  { label: "Contactez-nous", to: "/contact" },
] as const;

const SOCIALS = [
  {
    icon: Instagram,
    label: "Instagram",
    href: "https://www.instagram.com/agencerose?igsh=MWcyMnUyczBhY2wybQ%3D%3D&utm_source=qr",
  },
  { icon: Twitter, label: "X / Twitter", href: "https://x.com/roseagence79555?s=21" },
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

const CONTACTS = [
  {
    icon: MapPin,
    label: "Lys Center 28, Av. Forces des Armées, Ex. Haut commandement, Gombe, Kinshasa",
    href: MAPS_URL,
    external: true,
  },
  { icon: Phone, label: "+243 845 334 441", href: "tel:+243845334441" },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    href: "https://wa.me/243845334441",
    external: true,
  },
  {
    icon: Mail,
    label: "marketing@agenceroserdc.com",
    href: "mailto:marketing@agenceroserdc.com",
  },
];

const footerLinkClass = "text-sm text-ink-foreground/65 transition-colors hover:text-primary";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="section-shell py-14 sm:py-16">
        <div className="grid gap-11 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.7fr_0.8fr_1.25fr] lg:gap-12">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex" aria-label="AgenceRose — accueil">
              <Logo inverted />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-foreground/65">
              {t("footer.tagline")}
            </p>
          </div>

          <FooterSection title={t("footer.menu")}>
            <ul className="space-y-2.5">
              {MENU.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    hash={"hash" in item ? item.hash : undefined}
                    className={footerLinkClass}
                  >
                    {t(FOOTER_LABEL_KEYS[item.label] ?? item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterSection>

          <FooterSection title={t("footer.follow")}>
            <ul className="space-y-2.5">
              {SOCIALS.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm text-ink-foreground/65 transition-colors hover:text-primary"
                  >
                    <Icon className="size-4 shrink-0" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </FooterSection>

          <FooterSection title={t("footer.contact")}>
            <ul className="space-y-3.5">
              {CONTACTS.map(({ icon: Icon, label, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer" : undefined}
                    className="flex items-start gap-3 text-sm leading-relaxed text-ink-foreground/65 transition-colors hover:text-primary"
                  >
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </FooterSection>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ink-foreground/12 pt-7 text-xs text-ink-foreground/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AgenceRose SARL. Tous droits réservés.</p>
          <p>RCCM CD/KIN/RCCM/24-B-0142</p>
        </div>
      </div>
    </footer>
  );
}

function FooterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="text-sm font-bold">{title}</h3>
      <div className="mt-5">{children}</div>
    </div>
  );
}
