import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, MessageSquare, Send, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PropertyMiniCard } from "@/features/account/components/property-card";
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

export const Route = createFileRoute("/_account/messages")({
  head: () => ({ meta: [{ title: "Mes messages | AgenceRose" }] }),
  component: MessagesPage,
});

function MessagesPage() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const { data: threads = [], isLoading } = useQuery({
    queryKey: ["account", "conversations"],
    queryFn: getMyConversations,
  });

  useEffect(() => {
    if (!activeId && threads[0]) setActiveId(threads[0].id);
  }, [activeId, threads]);

  const { data: active } = useQuery({
    queryKey: ["account", "conversation", activeId],
    queryFn: () => getConversation(activeId as string),
    enabled: Boolean(activeId),
  });
  const send = useMutation({
    mutationFn: (content: string) => sendMessage(activeId as string, content),
    onSuccess: async () => {
      setDraft("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["account", "conversation", activeId] }),
        queryClient.invalidateQueries({ queryKey: ["account", "conversations"] }),
      ]);
    },
  });
  const remove = useMutation({
    mutationFn: (conversationId: string) => deleteConversation(conversationId),
    onSuccess: async (_, conversationId) => {
      queryClient.setQueryData<Awaited<ReturnType<typeof getMyConversations>>>(
        ["account", "conversations"],
        (current) => current?.filter((thread) => thread.id !== conversationId) ?? [],
      );
      queryClient.removeQueries({ queryKey: ["account", "conversation", conversationId] });
      setActiveId(null);
      await queryClient.invalidateQueries({ queryKey: ["account", "conversations"] });
      toast.success("Conversation supprimée");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer la conversation"),
  });

  if (!isLoading && threads.length === 0)
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center lg:px-8">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary-soft">
          <MessageSquare className="h-7 w-7 text-primary" />
        </span>
        <h1 className="mt-4 text-xl font-bold">Aucun message pour l&apos;instant</h1>
      </main>
    );

  const sendDraft = () => {
    if (draft.trim() && activeId) send.mutate(draft.trim());
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 lg:px-8">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Messages</h1>
      <div className="grid gap-6 md:grid-cols-[340px_1fr]">
        <aside
          className={cn(
            "rounded-2xl bg-card p-2 shadow-[var(--shadow-soft)]",
            active ? "hidden md:block" : "block",
          )}
        >
          {threads.map((thread) => {
            const other = thread.participants[0];
            return (
              <button
                key={thread.id}
                onClick={() => setActiveId(thread.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-secondary",
                  activeId === thread.id && "bg-primary-soft",
                )}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-foreground/85 text-xs font-bold text-background">
                  {other ? `${other.firstName[0] ?? ""}${other.lastName[0] ?? ""}` : "AR"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold">
                      {other ? `${other.firstName} ${other.lastName}` : "Conversation"}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {thread.lastMessage
                        ? new Date(thread.lastMessage.createdAt).toLocaleDateString("fr-FR")
                        : ""}
                    </span>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {thread.lastMessage?.content}
                  </span>
                </span>
                {thread.unreadCount > 0 && (
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {thread.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </aside>
        <section
          className={cn(
            "flex min-h-[60vh] flex-col rounded-2xl bg-card shadow-[var(--shadow-soft)]",
            active ? "flex" : "hidden md:flex",
          )}
        >
          {active ? (
            <>
              <header className="flex items-center gap-3 border-b border-border p-4">
                <button
                  className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary md:hidden"
                  onClick={() => setActiveId(null)}
                  aria-label="Retour"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                {active.property && <PropertyMiniCard property={active.property} />}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="ml-auto shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Supprimer la conversation"
                      disabled={remove.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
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
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {active.messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn("flex", message.isMine ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
                        message.isMine
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground",
                      )}
                    >
                      <p>{message.content}</p>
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
              <div className="flex items-center gap-2 border-t border-border p-4">
                <Input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && sendDraft()}
                  placeholder="Écrire un message…"
                  className="rounded-full"
                />
                <Button
                  onClick={sendDraft}
                  disabled={send.isPending}
                  className="rounded-full px-5 font-bold"
                >
                  <Send className="h-4 w-4" /> Envoyer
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
    </main>
  );
}
