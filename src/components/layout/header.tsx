import { lazy, Suspense, useEffect, useId, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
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
} from "lucide-react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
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
import { LanguageSwitch } from "@/components/layout/language-switch";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useI18n } from "@/i18n";

const PromoterRequestDialog = lazy(() =>
  import("@/components/requests/promoter-request-dialog").then((module) => ({
    default: module.PromoterRequestDialog,
  })),
);
const AgencyRequestDialog = lazy(() =>
  import("@/components/requests/agency-request-dialog").then((module) => ({
    default: module.AgencyRequestDialog,
  })),
);

const NAV_LABEL_KEYS: Record<string, string> = {
  ACHETER: "nav.buy",
  "Maisons & villas": "nav.houses",
  Appartements: "nav.apartments",
  Terrains: "nav.land",
  "Programmes neufs": "nav.newPrograms",
  "Guide de l'achat": "nav.buyGuide",
  LOUER: "nav.rent",
  "Biens à louer": "nav.rentals",
  Meublés: "nav.furnished",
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
  "QUI ÊTES-VOUS ?": "nav.whoAreYou",
  Propriétaire: "nav.owner",
  Agence: "nav.agency",
  Promoteur: "nav.promoter",
};

const NAV_SECTIONS = [
  {
    label: "ACHETER",
    items: [
      {
        label: "Maisons & villas",
        to: "/proprietes",
        search: { transactionType: "SALE", types: ["HOUSE", "VILLA"] as ("HOUSE" | "VILLA")[] },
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
        search: {
          transactionTypes: ["RENTAL_LONG", "RENTAL_SHORT"] as ("RENTAL_LONG" | "RENTAL_SHORT")[],
        },
      },
      { label: "Meublés", to: "/proprietes", search: { transactionType: "RENTAL_SHORT" } },
      { label: "Guide de la location", to: "/articles", search: { category: "LOCATION" } },
      { label: "Déposer une annonce", to: "/deposer-une-annonce" },
    ],
  },
  {
    label: "VENDRE",
    items: [
      { label: "Estimer mon bien", to: "/vendre/estimation" },
      { label: "Déposer une annonce", to: "/deposer-une-annonce" },
      { label: "Nos dernières ventes", to: "/proprietes", search: { transactionType: "SALE" } },
    ],
  },
  {
    label: "EMPRUNTER",
    items: [
      { label: "Simuler mon financement", to: "/contact" },
      { label: "Préparer mon dossier", to: "/contact" },
    ],
  },
  {
    label: "QUI ÊTES-VOUS ?",
    items: [
      { label: "Propriétaire", action: "owner" },
      { label: "Agence", action: "agency" },
      { label: "Promoteur", action: "promoter" },
    ],
  },
] as const;

export function Header({ solid = false }: { solid?: boolean }) {
  const navigationId = useId();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [requestForm, setRequestForm] = useState<"agency" | "promoter" | null>(null);
  const { user, favorites, openAuth, signOut, requireAuth } = useApp();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === "/";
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

  const openProfile = (profile: "owner" | "agency" | "promoter") => {
    setActiveMenu(null);
    setMobileOpen(false);
    setMobileSection(null);
    if (profile === "owner") {
      goToDeposit();
      return;
    }
    requireAuth(() => setRequestForm(profile));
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
      <div className="section-shell flex h-18 items-center gap-2 py-3 sm:gap-4">
        <Link to="/" className="flex shrink-0 items-center" aria-label="AgenceRose — accueil">
          <Logo
            inverted={onDark}
            compact
            version="v2"
            className="h-10 w-[120px] sm:h-12 sm:w-[152px]"
          />
        </Link>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex"
          aria-label={t("nav.main")}
          onMouseLeave={() => setActiveMenu(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              const trigger = event.currentTarget.querySelector<HTMLButtonElement>(
                "button[aria-expanded=true]",
              );
              setActiveMenu(null);
              trigger?.focus();
              event.stopPropagation();
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setActiveMenu(null);
            }
          }}
        >
          {NAV_SECTIONS.map((section, index) => (
            <div
              key={section.label}
              className="relative"
              onMouseEnter={() => setActiveMenu(section.label)}
            >
              <button
                type="button"
                aria-expanded={activeMenu === section.label}
                aria-controls={`${navigationId}-${index}`}
                onClick={() => setActiveMenu(section.label)}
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
                <div
                  id={`${navigationId}-${index}`}
                  className="absolute left-1/2 top-full z-50 w-[min(88vw,21rem)] -translate-x-1/2 pt-3"
                >
                  <div className="rounded-2xl border border-border/80 bg-popover p-2 text-popover-foreground shadow-[var(--shadow-lift)]">
                    <p className="px-3 pb-2 pt-1 text-[10px] font-bold tracking-[0.16em] text-primary">
                      {navLabel(section.label)}
                    </p>
                    <div className="grid gap-0.5">
                      {section.items.map((item) =>
                        "action" in item ? (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => openProfile(item.action)}
                            className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:bg-accent hover:text-primary"
                          >
                            {navLabel(item.label)}
                          </button>
                        ) : "search" in item ? (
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
          <LanguageSwitch inverted={onDark} className="hidden sm:flex" />
          <ThemeToggle inverted={onDark} />

          {!isInternalUser ? (
            <Button
              variant="ghost"
              size="iconSm"
              aria-label={`${t("nav.favorites")} (${favorites.length})`}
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
              className="hidden md:inline-flex"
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
                    aria-label={t("nav.myAccount")}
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
              {!isHomePage ? (
                <Button
                  variant={onDark ? "onDark" : "outline"}
                  size="sm"
                  onClick={() => openAuth("register")}
                >
                  {t("nav.register")}
                </Button>
              ) : null}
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
              <div className="flex h-dvh flex-col">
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
                <nav className="min-h-0 flex-1 overflow-y-auto p-3" aria-label={t("nav.mobile")}>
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
                            "action" in item ? (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => openProfile(item.action)}
                                className="rounded-lg px-4 py-2.5 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                              >
                                {navLabel(item.label)}
                              </button>
                            ) : "search" in item ? (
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
                  <div className="flex items-center justify-between pb-2 sm:hidden">
                    <span className="text-sm text-muted-foreground">{t("common.language")}</span>
                    <LanguageSwitch />
                  </div>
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
                      {!isHomePage ? (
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
                      ) : null}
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
                      {isAdmin
                        ? t("nav.administration")
                        : user.isInternal
                          ? t("nav.crm")
                          : t("nav.agency")}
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
      <Suspense fallback={null}>
        {requestForm === "promoter" ? (
          <PromoterRequestDialog onOpenChange={(open) => !open && setRequestForm(null)} />
        ) : requestForm === "agency" ? (
          <AgencyRequestDialog onOpenChange={(open) => !open && setRequestForm(null)} />
        ) : null}
      </Suspense>
    </header>
  );
}
