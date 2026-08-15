import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, MessageSquare, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getConversation, getMyConversations, sendMessage } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/messages")({
  head: () => ({ meta: [{ title: "Ma messagerie - Agence Rose CRM" }] }),
  component: CrmMessagesPage,
});

const initials = (firstName?: string, lastName?: string) =>
  `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "CL";

function CrmMessagesPage() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const conversations = useQuery({
    queryKey: ["crm", "messages"],
    queryFn: getMyConversations,
    refetchInterval: 5_000,
  });
  const threads = useMemo(() => conversations.data ?? [], [conversations.data]);
  const activeThread = threads.find((thread) => thread.id === activeId);
  const client = activeThread?.participants[0];

  const filteredThreads = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return threads;
    return threads.filter((thread) => {
      const participant = thread.participants[0];
      return `${participant?.firstName ?? ""} ${participant?.lastName ?? ""} ${thread.property?.title ?? ""} ${thread.lastMessage?.content ?? ""}`
        .toLowerCase()
        .includes(value);
    });
  }, [search, threads]);

  useEffect(() => {
    if (!activeId && threads[0]) setActiveId(threads[0].id);
    if (activeId && !threads.some((thread) => thread.id === activeId)) {
      setActiveId(threads[0]?.id ?? null);
    }
  }, [activeId, threads]);

  const active = useQuery({
    queryKey: ["crm", "conversation", activeId],
    queryFn: () => getConversation(activeId as string),
    enabled: Boolean(activeId),
  });
  const send = useMutation({
    mutationFn: (content: string) => sendMessage(activeId as string, content),
    onSuccess: async () => {
      setDraft("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["crm", "conversation", activeId] }),
        queryClient.invalidateQueries({ queryKey: ["crm", "messages"] }),
      ]);
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer le message"),
  });

  const sendDraft = () => {
    const content = draft.trim();
    if (content && activeId && !send.isPending) send.mutate(content);
  };

  return (
    <div className="p-4 lg:p-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-extrabold">Ma messagerie</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Conversations avec les clients qui vous sont attribuées.
          </p>
        </div>
        <span className="hidden items-center gap-2 text-xs font-semibold text-muted-foreground sm:flex">
          <MessageSquare className="size-4 text-primary" /> {threads.length} conversation
          {threads.length === 1 ? "" : "s"}
        </span>
      </div>

      {conversations.isLoading ? (
        <div className="grid min-h-96 place-items-center rounded-lg border bg-card">
          <LoaderCircle className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : conversations.error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center text-sm text-destructive">
          Impossible de charger votre messagerie.
        </div>
      ) : threads.length === 0 ? (
        <div className="grid min-h-[55vh] place-items-center rounded-lg border bg-card p-10 text-center">
          <div>
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10">
              <MessageSquare className="size-6 text-primary" />
            </span>
            <h2 className="mt-4 font-display text-base font-bold">Votre boîte est vide</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Les échanges avec vos clients apparaîtront ici.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid min-h-[calc(100vh-10rem)] overflow-hidden rounded-lg border bg-card shadow-soft md:grid-cols-[320px_minmax(0,1fr)]">
          <aside
            className={cn("border-r border-border", active.data ? "hidden md:block" : "block")}
          >
            <div className="border-b border-border p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Client, annonce ou message"
                  className="h-9 pl-9"
                />
              </div>
            </div>
            <div className="max-h-[calc(100vh-14rem)] overflow-y-auto p-2">
              {filteredThreads.map((thread) => {
                const participant = thread.participants[0];
                const name = participant
                  ? `${participant.firstName} ${participant.lastName}`
                  : "Client";
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveId(thread.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-md p-3 text-left hover:bg-muted",
                      activeId === thread.id && "bg-primary/10",
                    )}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-xs font-bold text-background">
                      {initials(participant?.firstName, participant?.lastName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{name}</span>
                        {thread.unreadCount > 0 ? (
                          <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                            {thread.unreadCount}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block truncate text-xs font-medium text-primary">
                        {thread.property?.title ?? "Demande générale"}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted-foreground">
                        {thread.lastMessage?.content ?? "Aucun message"}
                      </span>
                    </span>
                  </button>
                );
              })}
              {!filteredThreads.length ? (
                <p className="p-6 text-center text-xs text-muted-foreground">
                  Aucune conversation trouvée.
                </p>
              ) : null}
            </div>
          </aside>

          <section className={cn("min-w-0 flex-col", active.data ? "flex" : "hidden md:flex")}>
            {active.data ? (
              <>
                <header className="flex items-center gap-3 border-b border-border p-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setActiveId(null)}
                    aria-label="Retour aux conversations"
                  >
                    <ArrowLeft className="size-4" />
                  </Button>
                  <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {initials(client?.firstName, client?.lastName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {client ? `${client.firstName} ${client.lastName}` : "Client"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {activeThread?.property?.title ?? "Demande générale"}
                    </p>
                  </div>
                </header>
                <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4">
                  {active.data.messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn("flex", message.isMine ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[min(78%,38rem)] rounded-2xl px-4 py-2.5 text-sm",
                          message.isMine
                            ? "bg-primary text-primary-foreground"
                            : "bg-card shadow-sm",
                        )}
                      >
                        <p className="whitespace-pre-wrap">{message.content}</p>
                        <p className="mt-1 text-[11px] opacity-70">
                          {new Date(message.createdAt).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border p-3">
                  <div className="flex items-center gap-2">
                    <Input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          sendDraft();
                        }
                      }}
                      placeholder="Écrire un message..."
                    />
                    <Button onClick={sendDraft} disabled={!draft.trim() || send.isPending}>
                      <Send className="size-4" /> Envoyer
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="m-auto text-sm text-muted-foreground">
                Sélectionnez une conversation.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
