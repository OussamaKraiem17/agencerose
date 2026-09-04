import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Pastille } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getConversation, getMyConversations, sendMessage } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/messages")({
  head: () => ({ meta: [{ title: "Messagerie - Administration Agence Rose" }] }),
  component: AdminMessagesPage,
});

function AdminMessagesPage() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const threadsQuery = useQuery({
    queryKey: ["admin", "conversations"],
    queryFn: getMyConversations,
    refetchInterval: 30_000,
  });
  const threads = useMemo(() => threadsQuery.data ?? [], [threadsQuery.data]);

  useEffect(() => {
    if (!activeId && threads[0]) setActiveId(threads[0].id);
  }, [activeId, threads]);

  const conversationQuery = useQuery({
    queryKey: ["admin", "conversation", activeId],
    queryFn: () => getConversation(activeId as string),
    enabled: Boolean(activeId),
  });
  const active = conversationQuery.data;
  const activeThread = threads.find((thread) => thread.id === activeId);
  const send = useMutation({
    mutationFn: (content: string) => sendMessage(activeId as string, content),
    onSuccess: async () => {
      setDraft("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "conversation", activeId] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "conversations"] }),
      ]);
    },
    onError: (error: Error) => toast.error(error.message || "Impossible d'envoyer le message."),
  });

  const sendDraft = () => {
    if (draft.trim() && activeId && !send.isPending) send.mutate(draft.trim());
  };

  return (
    <main>
      <PageHeader
        titre="Messagerie"
        code="MSG-001"
        description="Échangez avec les utilisateurs et les Promoteurs depuis l’administration."
        actions={
          <Pastille>
            {threads.length} conversation{threads.length === 1 ? "" : "s"}
          </Pastille>
        }
      />
      {threadsQuery.isLoading ? (
        <div className="grid min-h-[50vh] place-items-center text-sm text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin" />
        </div>
      ) : threadsQuery.error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          Impossible de charger la messagerie.
        </div>
      ) : threads.length === 0 ? (
        <div className="grid min-h-[50vh] place-items-center rounded-xl border border-border bg-card p-8 text-center">
          <div>
            <MessageSquare className="mx-auto size-8 text-primary" />
            <p className="mt-3 text-sm font-semibold">Aucune conversation</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Les échanges démarrés depuis les demandes Promoteur apparaîtront ici.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid min-h-[65vh] gap-4 md:grid-cols-[300px_1fr]">
          <aside
            className={cn(
              "rounded-xl border border-border bg-card p-2",
              active ? "hidden md:block" : "block",
            )}
          >
            {threads.map((thread) => {
              const participant = thread.participants[0];
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setActiveId(thread.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-secondary",
                    activeId === thread.id && "bg-primary-soft",
                  )}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground/85 text-xs font-bold text-background">
                    {participant
                      ? `${participant.firstName[0] ?? ""}${participant.lastName[0] ?? ""}`
                      : "AR"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {participant
                          ? `${participant.firstName} ${participant.lastName}`
                          : "Conversation"}
                      </span>
                      {thread.unreadCount > 0 ? (
                        <Pastille ton="or">{thread.unreadCount}</Pastille>
                      ) : null}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {thread.lastMessage?.content || "Aucun message"}
                    </span>
                  </span>
                </button>
              );
            })}
          </aside>
          <section
            className={cn(
              "flex min-h-[65vh] flex-col rounded-xl border border-border bg-card",
              active ? "flex" : "hidden md:flex",
            )}
          >
            {active ? (
              <>
                <header className="flex items-center gap-3 border-b border-border p-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setActiveId(null)}
                    aria-label="Retour"
                  >
                    <ArrowLeft className="size-4" />
                  </Button>
                  <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-primary">
                    <MessageSquare className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold">
                      {activeThread?.participants[0]
                        ? `${activeThread.participants[0].firstName} ${activeThread.participants[0].lastName}`
                        : "Conversation"}
                    </h2>
                    <p className="text-xs text-muted-foreground">Conversation utilisateur</p>
                  </div>
                </header>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {active.messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn("flex", message.isMine ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm",
                          message.isMine
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        <p className="whitespace-pre-wrap">{message.content}</p>
                        <p className="mt-1 text-[11px] opacity-70">
                          {new Date(message.createdAt).toLocaleString("fr-FR")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 border-t border-border p-4">
                  <Input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && sendDraft()}
                    placeholder="Écrire un message..."
                  />
                  <Button onClick={sendDraft} disabled={!draft.trim() || send.isPending}>
                    {send.isPending ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}{" "}
                    Envoyer
                  </Button>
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
    </main>
  );
}
