import {
  Building2,
  Calendar,
  ChevronDown,
  Heart,
  LogOut,
  MessageSquare,
  Plus,
  Settings,
  User,
} from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useApp } from "@/context/app-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const menuItems = [
  { label: "Profil", to: "/profil", icon: User },
  { label: "Mes annonces", to: "/mes-annonces", icon: Building2 },
  { label: "Favoris", to: "/favoris", icon: Heart },
  { label: "Réservations", to: "/reservations", icon: Calendar },
  { label: "Messages", to: "/messages", icon: MessageSquare },
  { label: "Paramètres", to: "/parametres", icon: Settings },
] as const;

export function AccountHeader() {
  const { user, favorites, signOut, requireAuth } = useApp();
  const navigate = useNavigate();
  const displayUser = user ?? { name: "Mon compte", email: "", initials: "AR" };

  return (
    <header className="sticky top-0 z-50 border-b border-primary/20 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1600px] items-center gap-6 px-4 lg:px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="AgenceRose accueil">
          <Logo />
        </Link>
        <nav
          className="hidden flex-1 items-center justify-center gap-6 xl:flex"
          aria-label="Navigation principale"
        >
          {[
            "Acheter",
            "Louer",
            "Construire",
            "Bureaux & Commerces",
            "Emprunter",
            "Déménager",
            "Vendre",
          ].map((label) => (
            <Link
              key={label}
              to="/"
              className="text-sm font-semibold text-foreground/80 transition-colors hover:text-primary"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/favoris"
            aria-label={`Favoris (${favorites.length})`}
            className="relative hidden h-10 w-10 place-items-center rounded-full hover:bg-secondary sm:grid"
          >
            <Heart className="h-5 w-5" />
            {favorites.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {favorites.length}
              </span>
            )}
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 rounded-full outline-none">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {displayUser.initials}
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2">
              <DropdownMenuLabel className="px-3 py-2">
                <p className="text-sm font-bold">{displayUser.name}</p>
                {displayUser.email && (
                  <p className="text-xs font-normal text-muted-foreground">{displayUser.email}</p>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {menuItems.map((item) => (
                <DropdownMenuItem asChild key={item.to} className="rounded-lg px-3 py-2.5">
                  <Link to={item.to} className="flex items-center gap-3 text-sm font-medium">
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  void signOut().then(() => {
                    toast.success("Vous êtes déconnecté");
                    navigate({ to: "/" });
                  })
                }
                className="rounded-lg px-3 py-2.5 text-primary focus:text-primary"
              >
                <LogOut className="h-4 w-4" />
                <span className="text-sm font-medium">Déconnexion</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            className="hidden md:flex"
            onClick={() =>
              requireAuth(() =>
                navigate({
                  to: "/deposer-une-annonce",
                  search: { propertyId: undefined, mode: "new" },
                }),
              )
            }
          >
            <Plus className="h-4 w-4" /> Déposer une annonce
          </Button>
        </div>
      </div>
    </header>
  );
}
