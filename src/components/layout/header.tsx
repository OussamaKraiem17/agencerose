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

const NAV = [
  { label: "Accueil", to: "/" },
  { label: "Propriétés", to: "/proprietes" },
  { label: "Articles", to: "/articles" },
  { label: "À propos", to: "/a-propos" },
  { label: "Contactez-nous", to: "/contact" },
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
  const { user, favorites, openAuth, signOut, requireAuth } = useApp();
  const navigate = useNavigate();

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
      toast.success("Vous êtes déconnecté");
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
        <a href="#top" className="shrink-0" aria-label="AgenceRose — accueil">
          <Logo inverted={onDark} compact version="v2" />
        </a>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex"
          aria-label="Navigation principale"
        >
          {NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              hash={"hash" in item ? item.hash : undefined}
              className={cn(
                "relative rounded-full px-3 py-2 text-[13px] font-semibold transition-colors",
                onDark
                  ? "text-ink-foreground/85 hover:bg-ink-foreground/12 hover:text-ink-foreground"
                  : "text-foreground/75 hover:bg-accent hover:text-primary",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 xl:ml-0">
          <ThemeToggle inverted={onDark} />

          {!isInternalUser ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="iconSm"
                  aria-label="Notifications"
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
                  Activité récente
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
              {isAdmin ? "Administration" : user.isInternal ? "CRM" : "Agence"}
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
                Déconnexion
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className={cn(
                      "ml-1 flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition-colors",
                      onDark ? "hover:bg-ink-foreground/15" : "hover:bg-accent",
                    )}
                    aria-label="Menu du compte"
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
                    { icon: User, label: "Profil", to: "/profil" },
                    { icon: Building2, label: "Mes annonces", to: "/mes-annonces" },
                    { icon: Heart, label: "Favoris", to: "/favoris" },
                    { icon: CalendarCheck, label: "Réservations", to: "/reservations" },
                    { icon: MessageSquare, label: "Messages", to: "/messages" },
                    { icon: Settings, label: "Paramètres", to: "/parametres" },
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
                    Déconnexion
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
                Connexion
              </Button>
              <Button
                variant={onDark ? "onDark" : "outline"}
                size="sm"
                onClick={() => openAuth("register")}
              >
                Inscription
              </Button>
            </div>
          )}

          {!isInternalUser ? (
            <Button size="sm" className="ml-1 hidden lg:inline-flex" onClick={goToDeposit}>
              <Plus />
              Déposer une annonce
            </Button>
          ) : null}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="iconSm"
                aria-label="Ouvrir le menu"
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
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex h-full flex-col">
                <div className="border-b border-border p-5">
                  <Logo compact version="v2" />
                </div>
                <nav className="flex-1 overflow-y-auto p-3">
                  {NAV.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      hash={"hash" in item ? item.hash : undefined}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-xl px-4 py-3 text-sm font-semibold transition-colors hover:bg-accent hover:text-primary"
                    >
                      {item.label}
                    </Link>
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
                        Connexion
                      </Button>
                      <Button
                        variant="soft"
                        className="w-full"
                        onClick={() => {
                          setMobileOpen(false);
                          openAuth("register");
                        }}
                      >
                        Créer un compte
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
                      {isAdmin ? "Administration" : user.isInternal ? "CRM" : "Agence"}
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
                      Déconnexion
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
                      Déposer une annonce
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
