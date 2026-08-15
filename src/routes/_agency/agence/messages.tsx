import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, MessageSquare, Search, Send, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  deleteConversation,
  getConversation,
  getMyConversations,
  sendMessage,
} from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_agency/agence/messages")({
  head: () => ({ meta: [{ title: "Messagerie agence - AgenceRose" }] }),
  component: AgencyMessagesPage,
});

const initials = (firstName?: string, lastName?: string) =>
  `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "AR";

function AgencyMessagesPage() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const conversations = useQuery({
    queryKey: ["agency", "messages"],
    queryFn: getMyConversations,
    refetchInterval: 2000,
  });

  const threads = conversations.data ?? [];
  const filteredThreads = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return threads;
    return threads.filter((thread) => {
      const participant = thread.participants[0];
      const name = participant
        ? `${participant.firstName} ${participant.lastName}`
        : "Conversation";
      return `${name} ${thread.property?.title ?? ""} ${thread.lastMessage?.content ?? ""}`
        .toLowerCase()
        .includes(value);
    });
  }, [search, threads]);

  useEffect(() => {
    if (!activeId && threads[0]) setActiveId(threads[0].id);
    if (activeId && !threads.some((thread) => thread.id === activeId))
      setActiveId(threads[0]?.id ?? null);
  }, [activeId, threads]);

  const active = useQuery({
    queryKey: ["agency", "conversation", activeId],
    queryFn: () => getConversation(activeId as string),
    enabled: Boolean(activeId),
  });

  const send = useMutation({
    mutationFn: (content: string) => sendMessage(activeId as string, content),
    onSuccess: async () => {
      setDraft("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["agency", "conversation", activeId] }),
        queryClient.invalidateQueries({ queryKey: ["agency", "messages"] }),
      ]);
    },
  });
  const remove = useMutation({
    mutationFn: (conversationId: string) => deleteConversation(conversationId),
    onSuccess: async (_, conversationId) => {
      queryClient.setQueryData<Awaited<ReturnType<typeof getMyConversations>>>(
        ["agency", "messages"],
        (current) => current?.filter((thread) => thread.id !== conversationId) ?? [],
      );
      queryClient.removeQueries({ queryKey: ["agency", "conversation", conversationId] });
      setActiveId(null);
      await queryClient.invalidateQueries({ queryKey: ["agency", "messages"] });
      toast.success("Conversation supprimée");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer la conversation"),
  });

  const sendDraft = () => {
    const content = draft.trim();
    if (content && activeId && !send.isPending) send.mutate(content);
  };

  if (conversations.isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Chargement de la messagerie...</div>;
  }

  if (conversations.error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Impossible de charger les conversations.
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Relation client
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold">Messagerie</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Centralisez les échanges avec vos prospects et clients.
          </p>
        </div>
        <span className="hidden items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground sm:flex">
          <MessageSquare className="size-4 text-primary" /> {threads.length} conversation
          {threads.length > 1 ? "s" : ""}
        </span>
      </div>

      {threads.length === 0 ? (
        <div className="grid min-h-[50vh] place-items-center rounded-xl border bg-card p-10 text-center shadow-sm">
          <div>
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10">
              <MessageSquare className="size-6 text-primary" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold">Aucun message pour le moment</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Les conversations liées à vos annonces apparaîtront ici.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid min-h-[calc(100vh-12rem)] overflow-hidden rounded-xl border bg-card shadow-sm md:grid-cols-[320px_minmax(0,1fr)]">
          <aside
            className={cn("border-r border-border", active.data ? "hidden md:block" : "block")}
          >
            <div className="border-b border-border p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Rechercher une conversation"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="max-h-[calc(100vh-16rem)] overflow-y-auto p-2">
              {filteredThreads.map((thread) => {
                const person = thread.participants[0];
                const name = person ? `${person.firstName} ${person.lastName}` : "Conversation";
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveId(thread.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted",
                      activeId === thread.id && "bg-primary/10",
                    )}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-xs font-bold text-background">
                      {initials(person?.firstName, person?.lastName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{name}</span>
                        {thread.unreadCount > 0 && (
                          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                            {thread.unreadCount}
                          </span>
                        )}
                      </span>
                      {thread.property && (
                        <span className="mt-0.5 block truncate text-xs font-medium text-primary">
                          {thread.property.title}
                        </span>
                      )}
                      <span className="mt-1 block truncate text-xs text-muted-foreground">
                        {thread.lastMessage?.content ?? "Aucun message"}
                      </span>
                    </span>
                  </button>
                );
              })}
              {filteredThreads.length === 0 && (
                <p className="p-5 text-center text-xs text-muted-foreground">Aucun résultat.</p>
              )}
            </div>
          </aside>

          <section className={cn("flex min-w-0 flex-col", active.data ? "flex" : "hidden md:flex")}>
            {active.data ? (
              <>
                <header className="flex items-center gap-3 border-b border-border p-4">
                  <button
                    type="button"
                    className="grid size-9 place-items-center rounded-lg hover:bg-muted md:hidden"
                    onClick={() => setActiveId(null)}
                    aria-label="Retour"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {initials(
                      active.data.participants[0]?.firstName,
                      active.data.participants[0]?.lastName,
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {active.data.participants[0]
                        ? `${active.data.participants[0].firstName} ${active.data.participants[0].lastName}`
                        : "Conversation"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {active.data.property?.title ?? "Demande générale"}
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-auto shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Supprimer la conversation"
                        disabled={remove.isPending}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer cette conversation ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Cette action supprimera définitivement la conversation et tous ses messages pour les participants.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => remove.mutate(activeId as string)}
                        >
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </header>
                <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4">
                  {active.data.messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn("flex", message.isMine ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[min(75%,36rem)] rounded-2xl px-4 py-2.5 text-sm",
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
                <div className="border-t border-border bg-card p-3">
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
              <div className="m-auto p-10 text-center text-sm text-muted-foreground">
                Sélectionnez une conversation
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
