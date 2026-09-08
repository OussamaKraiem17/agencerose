import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bell,
  Building2,
  Heart,
  Menu,
  Plus,
  LogOut,
  User,
  CalendarCheck,
  MessageSquare,
  Settings,
  ChevronDown,
  Languages,
} from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useI18n } from "@/i18n";

const NAV_LABEL_KEYS: Record<string, string> = {
  ACHETER: "nav.buy",
  "Maisons & villas": "nav.houses",
  Appartements: "nav.apartments",
  Terrains: "nav.land",
  "Programmes neufs": "nav.newPrograms",
  "Guide de l'achat": "nav.buyGuide",
  LOUER: "nav.rent",
  "Biens à louer": "nav.rentals",
  "Meublés": "nav.furnished",
  "Longue durée": "nav.longTerm",
  "Bureaux & commerces": "nav.offices",
  "Locations corporate": "nav.corporate",
  "Guide de la location": "nav.rentGuide",
  VENDRE: "nav.sell",
  "Estimer mon bien": "nav.estimate",
  "Confier mon bien": "nav.confide",
  "Déposer une annonce": "nav.deposit",
  "Préparer mon dossier": "nav.prepare",
  "Nos dernières ventes": "nav.latestSales",
  EMPRUNTER: "nav.borrow",
  "Simuler mon financement": "nav.finance",
  "Calculer ma capacité": "nav.capacity",
  "Partenaires financiers": "nav.partners",
};

const NAV_SECTIONS = [
  {
    label: "ACHETER",
    items: [
      {
        label: "Maisons & villas",
        to: "/proprietes",
        search: { transactionType: "SALE", types: ["HOUSE", "VILLA"] },
      },
      {
        label: "Appartements",
        to: "/proprietes",
        search: { transactionType: "SALE", type: "APARTMENT" },
      },
      { label: "Terrains", to: "/proprietes", search: { transactionType: "SALE", type: "LAND" } },
      {
        label: "Programmes neufs",
        to: "/proprietes",
        search: { transactionType: "NEW_DEVELOPMENT" },
      },
      { label: "Guide de l'achat", to: "/articles", search: { category: "ACHAT" } },
    ],
  },
  {
    label: "LOUER",
    items: [
      {
        label: "Biens à louer",
        to: "/proprietes",
        search: { transactionTypes: ["RENTAL_LONG", "RENTAL_SHORT"] },
      },
      { label: "Meublés", to: "/proprietes", search: { transactionType: "RENTAL_SHORT" } },
      { label: "Longue durée", to: "/proprietes", search: { transactionType: "RENTAL_LONG" } },
      {
        label: "Bureaux & commerces",
        to: "/proprietes",
        search: { transactionType: "RENTAL_LONG", types: ["OFFICE", "COMMERCIAL"] },
      },
      { label: "Locations corporate", to: "/contact" },
      { label: "Guide de la location", to: "/articles", search: { category: "LOCATION" } },
    ],
  },
  {
    label: "VENDRE",
    items: [
      { label: "Estimer mon bien", to: "/vendre/estimation" },
      { label: "Confier mon bien", to: "/vendre/estimation" },
      { label: "Déposer une annonce", to: "/deposer-une-annonce" },
      { label: "Préparer mon dossier", to: "/contact" },
      { label: "Nos dernières ventes", to: "/proprietes", search: { transactionType: "SALE" } },
    ],
  },
  {
    label: "EMPRUNTER",
    items: [
      { label: "Simuler mon financement", to: "/contact" },
      { label: "Calculer ma capacité", to: "/contact" },
      { label: "Partenaires financiers", to: "/contact" },
      { label: "Préparer mon dossier", to: "/contact" },
    ],
  },
] as const;

const NOTIFICATIONS = [
  {
    id: 1,
    title: "Nouvelle annonce à Ngaliema",
    body: "Villa 5 chambres — 720 000 $",
    time: "il y a 12 min",
  },
  { id: 2, title: "Baisse de prix", body: "Penthouse Gombe : −25 000 $", time: "il y a 3 h" },
  { id: 3, title: "Visite confirmée", body: "Samedi 14h — Limete Résidentiel", time: "hier" },
];

export function Header({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const { user, favorites, openAuth, signOut, requireAuth } = useApp();
  const { language: siteLanguage, setLanguage, t } = useI18n();
  const navigate = useNavigate();
  const navLabel = (label: string) => t(NAV_LABEL_KEYS[label] ?? label);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onDark = !solid && !scrolled;
  const isAdmin = user?.internalRole === "ADMIN" || user?.internalRole === "SUPER_ADMIN";
  const isInternalUser = Boolean(user?.isInternal);

  const goToWorkspace = () => {
    if (isAdmin) {
      void navigate({ to: "/admin" });
      return;
    }
    void navigate({ to: user?.isInternal ? "/crm" : "/agence" });
  };

  const goToDeposit = () => {
    requireAuth(() =>
      navigate({
        to: "/deposer-une-annonce",
        search: { propertyId: undefined, mode: "new" },
      }),
    );
  };

  const handleSignOut = () => {
    void signOut().then(() => {
      toast.success(t("toast.signedOut"));
      void navigate({ to: "/" });
    });
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        scrolled || solid
          ? "border-b border-border bg-surface/90 backdrop-blur-xl shadow-[var(--shadow-soft)]"
          : "bg-transparent",
      )}
    >
      <div className="section-shell flex h-18 items-center gap-4 py-3">
        <Link to="/" className="flex shrink-0 items-center" aria-label="AgenceRose — accueil">
          <Logo inverted={onDark} compact version="v2" />
        </Link>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex"
          aria-label={t("nav.main")}
          onMouseLeave={() => setActiveMenu(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setActiveMenu(null);
            }
          }}
        >
          {NAV_SECTIONS.map((section) => (
            <div
              key={section.label}
              className="relative"
              onMouseEnter={() => setActiveMenu(section.label)}
            >
              <button
                type="button"
                aria-expanded={activeMenu === section.label}
                onFocus={() => setActiveMenu(section.label)}
                className={cn(
                  "group inline-flex items-center gap-1 rounded-full px-3 py-2 text-[12px] font-bold tracking-[0.08em] transition-colors",
                  onDark
                    ? "text-ink-foreground/85 hover:bg-ink-foreground/12 hover:text-ink-foreground"
                    : "text-foreground/75 hover:bg-accent hover:text-primary",
                )}
              >
                {navLabel(section.label)}
                <ChevronDown className="size-3.5 transition-transform group-aria-expanded:rotate-180" />
              </button>

              {activeMenu === section.label ? (
                <div className="absolute left-1/2 top-full z-50 w-[min(88vw,21rem)] -translate-x-1/2 pt-3">
                  <div className="rounded-2xl border border-border/80 bg-popover p-2 text-popover-foreground shadow-[var(--shadow-lift)]">
                    <p className="px-3 pb-2 pt-1 text-[10px] font-bold tracking-[0.16em] text-primary">
                      {navLabel(section.label)}
                    </p>
                    <div className="grid gap-0.5">
                      {section.items.map((item) =>
                        "search" in item ? (
                          <Link
                            key={item.label}
                            to={item.to}
                            search={item.search}
                            onClick={() => setActiveMenu(null)}
                            className="rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-accent hover:text-primary"
                          >
                            {navLabel(item.label)}
                          </Link>
                        ) : (
                          <Link
                            key={item.label}
                            to={item.to}
                            onClick={() => setActiveMenu(null)}
                            className="rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-accent hover:text-primary"
                          >
                            {navLabel(item.label)}
                          </Link>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 xl:ml-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="iconSm" aria-label={t("nav.changeLanguage")} title={t("common.language")} className={cn(onDark && "text-ink-foreground hover:bg-ink-foreground/15 hover:text-ink-foreground")}>
                <Languages />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36 rounded-xl p-1">
              {(["fr", "en"] as const).map((language) => (
                <DropdownMenuItem key={language} className="cursor-pointer rounded-lg" onClick={() => setLanguage(language)}>
                  <span className={cn("mr-2 text-xs font-bold", siteLanguage === language && "text-primary")}>{language.toUpperCase()}</span>
                  {language === "fr" ? t("common.french") : t("common.english")}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeToggle inverted={onDark} />

          {!isInternalUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="iconSm"
                  aria-label={t("nav.notifications")}
                  className={cn(
                    "relative hidden sm:inline-flex",
                    onDark &&
                      "text-ink-foreground hover:bg-ink-foreground/15 hover:text-ink-foreground",
                  )}
                >
                  <Bell />
                  <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary ring-2 ring-surface" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 rounded-2xl p-2">
                <DropdownMenuLabel className="px-3 py-2 text-sm font-bold">
                  {t("nav.recentActivity")}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {NOTIFICATIONS.map((n) => (
                  <DropdownMenuItem key={n.id} className="cursor-pointer rounded-xl px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{n.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{n.body}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{n.time}</p>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}

          {!isInternalUser ? (
            <Button
              variant="ghost"
              size="iconSm"
              aria-label={`Favoris (${favorites.length})`}
              onClick={() => requireAuth(() => navigate({ to: "/favoris" }))}
              className={cn(
                "relative hidden sm:inline-flex",
                onDark &&
                  "text-ink-foreground hover:bg-ink-foreground/15 hover:text-ink-foreground",
              )}
            >
              <Heart />
              {favorites.length > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {favorites.length}
                </span>
              ) : null}
            </Button>
          ) : null}

          {user?.isAgencyMember || user?.isInternal ? (
            <Button
              variant={onDark ? "onDark" : "outline"}
              size="sm"
              className="hidden sm:inline-flex"
              onClick={goToWorkspace}
            >
              <Building2 />
              {isAdmin ? t("nav.administration") : user.isInternal ? t("nav.crm") : t("nav.agency")}
            </Button>
          ) : null}

          {user ? (
            isInternalUser ? (
              <Button
                variant={onDark ? "onDark" : "outline"}
                size="sm"
                className="hidden sm:inline-flex"
                onClick={handleSignOut}
              >
                <LogOut />
                {t("nav.logout")}
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className={cn(
                      "ml-1 flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition-colors",
                      onDark ? "hover:bg-ink-foreground/15" : "hover:bg-accent",
                    )}
                    aria-label={t("nav.menu")}
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {user.initials}
                    </span>
                    <ChevronDown
                      className={cn(
                        "size-4",
                        onDark ? "text-ink-foreground" : "text-muted-foreground",
                      )}
                    />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 rounded-2xl p-2">
                  <DropdownMenuLabel className="px-3 py-2">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {[
                    { icon: User, label: t("nav.profile"), to: "/profil" },
                    { icon: Building2, label: t("nav.myListings"), to: "/mes-annonces" },
                    { icon: Heart, label: t("nav.favorites"), to: "/favoris" },
                    { icon: CalendarCheck, label: t("nav.reservations"), to: "/reservations" },
                    { icon: MessageSquare, label: t("nav.messages"), to: "/messages" },
                    { icon: Settings, label: t("nav.settings"), to: "/parametres" },
                  ]
                    .filter(({ to }) => (user.isAgencyMember ? to === "/parametres" : true))
                    .map(({ icon: Icon, label, to }) => (
                      <DropdownMenuItem
                        asChild
                        key={label}
                        className="cursor-pointer gap-2.5 rounded-xl px-3 py-2 text-sm"
                      >
                        <Link to={to}>
                          <Icon className="size-4 text-muted-foreground" />
                          {label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="cursor-pointer gap-2.5 rounded-xl px-3 py-2 text-sm text-primary"
                  >
                    <LogOut className="size-4" />
                    {t("nav.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openAuth("login")}
                className={cn(
                  onDark &&
                    "text-ink-foreground hover:bg-ink-foreground/15 hover:text-ink-foreground",
                )}
              >
                {t("nav.login")}
              </Button>
              <Button
                variant={onDark ? "onDark" : "outline"}
                size="sm"
                onClick={() => openAuth("register")}
              >
                {t("nav.register")}
              </Button>
            </div>
          )}

          {!isInternalUser ? (
            <Button size="sm" className="ml-1 hidden lg:inline-flex" onClick={goToDeposit}>
              <Plus />
              {t("nav.depositShort")}
            </Button>
          ) : null}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="iconSm"
                aria-label={t("nav.menu")}
                className={cn(
                  "xl:hidden",
                  onDark &&
                    "text-ink-foreground hover:bg-ink-foreground/15 hover:text-ink-foreground",
                )}
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-sm border-l p-0">
              <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
              <div className="flex h-full flex-col">
                <div className="border-b border-border p-5">
                  <Link
                    to="/"
                    className="inline-flex items-center"
                    aria-label="AgenceRose — accueil"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Logo compact version="v2" />
                  </Link>
                </div>
                <nav className="flex-1 overflow-y-auto p-3" aria-label={t("nav.mobile")}>
                  {NAV_SECTIONS.map((section) => (
                    <div key={section.label} className="border-b border-border/70 last:border-b-0">
                      <button
                        type="button"
                        aria-expanded={mobileSection === section.label}
                        onClick={() =>
                          setMobileSection((current) =>
                            current === section.label ? null : section.label,
                          )
                        }
                        className="group flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm font-bold tracking-[0.08em] transition-colors hover:bg-accent hover:text-primary"
                      >
                        {navLabel(section.label)}
                        <ChevronDown className="size-4 transition-transform group-aria-expanded:rotate-180" />
                      </button>
                      {mobileSection === section.label ? (
                        <div className="mb-2 grid gap-0.5 pl-3">
                          {section.items.map((item) =>
                            "search" in item ? (
                              <Link
                                key={item.label}
                                to={item.to}
                                search={item.search}
                                onClick={() => {
                                  setMobileOpen(false);
                                  setMobileSection(null);
                                }}
                                className="rounded-lg px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                              >
                                {navLabel(item.label)}
                              </Link>
                            ) : (
                              <Link
                                key={item.label}
                                to={item.to}
                                onClick={() => {
                                  setMobileOpen(false);
                                  setMobileSection(null);
                                }}
                                className="rounded-lg px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                              >
                                {navLabel(item.label)}
                              </Link>
                            ),
                          )}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </nav>
                <div className="space-y-2 border-t border-border p-4">
                  {!user ? (
                    <>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          setMobileOpen(false);
                          openAuth("login");
                        }}
                      >
                        {t("nav.login")}
                      </Button>
                      <Button
                        variant="soft"
                        className="w-full"
                        onClick={() => {
                          setMobileOpen(false);
                          openAuth("register");
                        }}
                      >
                        {t("nav.createAccount")}
                      </Button>
                    </>
                  ) : null}
                  {user?.isAgencyMember || user?.isInternal ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setMobileOpen(false);
                        goToWorkspace();
                      }}
                    >
                      <Building2 />
                      {isAdmin ? t("nav.administration") : user.isInternal ? t("nav.crm") : t("nav.agency")}
                    </Button>
                  ) : null}
                  {isInternalUser ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setMobileOpen(false);
                        handleSignOut();
                      }}
                    >
                      <LogOut />
                      {t("nav.logout")}
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={() => {
                        setMobileOpen(false);
                        goToDeposit();
                      }}
                    >
                      <Plus />
                      {t("nav.depositShort")}
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <AnimatePresence>
        {scrolled ? (
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ scaleX: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="h-px origin-left bg-primary/50"
          />
        ) : null}
      </AnimatePresence>
    </header>
  );
}
