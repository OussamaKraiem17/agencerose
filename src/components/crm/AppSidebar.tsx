import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { navGroups } from "@/features/crm/nav";
import logoWhite from "@/assets/brand/logo-white.png";
import logoRed from "@/assets/brand/logo-red.png";

export function AppSidebar({ mobile = false }: { mobile?: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside
      className={cn(
        "flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
        mobile ? "flex h-full w-full" : "sticky top-0 hidden h-dvh w-[248px] shrink-0 lg:flex",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2.5 border-b border-sidebar-border px-4 py-4",
          mobile && "pr-12",
        )}
      >
        <Link to="/" className="flex items-center" aria-label="AgenceRose — accueil">
          <img
            src={logoRed}
            alt="Logo Agence Rose"
            className="h-8 w-[100px] object-contain object-left dark:hidden"
          />
          <img
            src={logoWhite}
            alt=""
            aria-hidden="true"
            className="hidden h-8 w-[100px] object-contain object-left dark:block"
          />
        </Link>
        <div className="leading-tight">
          <div className="text-[11px] text-sidebar-foreground/60">CRM · Kinshasa</div>
        </div>
      </div>

      <nav aria-label="Navigation CRM" className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
        {navGroups.map((group) => (
          <div key={group.titre} className="mb-4">
            <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/45">
              {group.titre}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.to;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md px-2 py-[7px] text-[13px] font-medium",
                        active
                          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-soft"
                          : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <item.icon className="size-[15px] shrink-0" strokeWidth={2} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-4 py-3 text-[11px] text-sidebar-foreground/55">
        Équipe interne
      </div>
    </aside>
  );
}
