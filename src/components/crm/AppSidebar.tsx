import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { navGroups } from "@/features/crm/nav";
import { getMyConversations } from "@/lib/api";

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const inbox = useQuery({
    queryKey: ["crm", "messages"],
    queryFn: getMyConversations,
    refetchInterval: 30_000,
  });
  const unreadMessages = (inbox.data ?? []).reduce(
    (total, thread) => total + thread.unreadCount,
    0,
  );

  return (
    <aside className="hidden w-[248px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex items-center gap-2.5 border-b border-sidebar-border px-4 py-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <span className="font-display text-base font-extrabold">AR</span>
        </div>
        <div className="leading-tight">
          <div className="font-display text-[15px] font-bold tracking-tight text-sidebar-accent-foreground">
            Agence Rose
          </div>
          <div className="text-[11px] text-sidebar-foreground/60">CRM · Kinshasa</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {navGroups.map((group) => (
          <div key={group.titre} className="mb-4">
            <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/45">
              {group.titre}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.to;
                const badge =
                  item.to === "/crm/messages" ? unreadMessages || undefined : item.badge;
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
                      {badge !== undefined && (
                        <span
                          className={cn(
                            "num ml-auto rounded px-1.5 py-px text-[10px] font-semibold tabular-nums",
                            active
                              ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                              : item.tone === "rouge"
                                ? "bg-primary text-primary-foreground"
                                : item.tone === "or"
                                  ? "bg-gold text-gold-foreground"
                                  : "bg-sidebar-accent text-sidebar-accent-foreground",
                          )}
                        >
                          {badge}
                        </span>
                      )}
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
