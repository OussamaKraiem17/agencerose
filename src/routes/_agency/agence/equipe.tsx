import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UserPlus, ShieldCheck, Users, User, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pill, SectionCard } from "@/features/agency/components/ui";
import {
  getAgencyInvitations,
  getAgencyMembers,
  inviteAgencyMember,
  removeAgencyMember,
  resendAgencyInvitation,
  revokeAgencyInvitation,
  updateAgencyMemberRole,
  updateAgencyMemberStatus,
  type AgencyMember,
} from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/equipe")({ component: EquipePage });
const roleLabel: Record<AgencyMember["role"], string> = {
  ADMIN: "Administrateur agence",
  MANAGER: "Manager",
  AGENT: "Agent",
};
const roleTone = { ADMIN: "primary", MANAGER: "info", AGENT: "neutral" } as const;
const statusLabel = {
  ACTIVE: "Actif",
  SUSPENDED: "Suspendu",
  PENDING: "Invitation en attente",
} as const;
const statusTone = { ACTIVE: "success", SUSPENDED: "danger", PENDING: "warning" } as const;
const icons = { Agent: User, Manager: Users, "Administrateur agence": ShieldCheck };
const droitsParRole = [
  { role: "Agent", description: "Gère les annonces et les contacts qui lui sont attribués." },
  { role: "Manager", description: "Gère l'équipe et supervise les activités de l'agence." },
  {
    role: "Administrateur agence",
    description: "Administre le compte et les membres de l'agence.",
  },
];

function EquipePage() {
  const client = useQueryClient();
  const members = useQuery({ queryKey: ["agency", "members"], queryFn: getAgencyMembers });
  const invitations = useQuery({
    queryKey: ["agency", "invitations"],
    queryFn: getAgencyInvitations,
  });
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AgencyMember["role"]>("AGENT");
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ["agency", "members"] });
    void client.invalidateQueries({ queryKey: ["agency", "invitations"] });
    void client.invalidateQueries({ queryKey: ["agency", "context"] });
  };
  const invite = useMutation({
    mutationFn: () => inviteAgencyMember({ email, role }),
    onSuccess: () => {
      toast.success("Invitation envoyée");
      setEmail("");
      setOpen(false);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const action = (fn: () => Promise<unknown>, message: string) =>
    void fn()
      .then(() => {
        toast.success(message);
        refresh();
      })
      .catch((error: Error) => toast.error(error.message));
  if (members.isLoading || invitations.isLoading)
    return <div className="p-6 text-sm text-muted-foreground">Chargement de l'équipe…</div>;
  if (members.error || invitations.error)
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Impossible de charger l'équipe.
      </div>
    );
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        {droitsParRole.map((item) => {
          const Icon = icons[item.role as keyof typeof icons];
          return (
            <div key={item.role} className="rounded-2xl border bg-card p-3.5 shadow-soft">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-3.5" />
                </span>
                <p className="font-display text-sm font-bold">{item.role}</p>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">{item.description}</p>
            </div>
          );
        })}
      </div>
      <SectionCard
        titre="Membres de l'équipe"
        description={`${members.data?.length ?? 0} membres actifs dans votre agence`}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <UserPlus className="size-4" /> Inviter un membre
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Inviter un membre</DialogTitle>
                <DialogDescription>L'invitation sera disponible pendant 7 jours.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="invite-email">Adresse email</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label>Rôle</Label>
                  <Select
                    value={role}
                    onValueChange={(value) => setRole(value as AgencyMember["role"])}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AGENT">Agent</SelectItem>
                      <SelectItem value="MANAGER">Manager</SelectItem>
                      <SelectItem value="ADMIN">Administrateur agence</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Annuler
                </Button>
                <Button disabled={!email || invite.isPending} onClick={() => invite.mutate()}>
                  Envoyer l'invitation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Ajouté le</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.data?.map((member) => {
                const name = `${member.user.firstName} ${member.user.lastName}`.trim();
                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-muted text-xs font-semibold">
                            {name
                              .split(/\s+/)
                              .map((part) => part[0])
                              .join("")
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-semibold">{name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Pill tone={roleTone[member.role]}>{roleLabel[member.role]}</Pill>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {member.user.email ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Pill tone={statusTone[member.status]}>{statusLabel[member.status]}</Pill>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(member.joinedAt).toLocaleDateString("fr-FR")}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              const next =
                                member.role === "AGENT"
                                  ? "MANAGER"
                                  : member.role === "MANAGER"
                                    ? "ADMIN"
                                    : "AGENT";
                              action(
                                () => updateAgencyMemberRole(member.id, next),
                                "Rôle mis à jour",
                              );
                            }}
                          >
                            Modifier le rôle
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              action(
                                () =>
                                  updateAgencyMemberStatus(
                                    member.id,
                                    member.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                                  ),
                                member.status === "ACTIVE" ? "Membre suspendu" : "Membre réactivé",
                              )
                            }
                          >
                            {member.status === "ACTIVE" ? "Suspendre l'accès" : "Réactiver l'accès"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() =>
                              action(() => removeAgencyMember(member.id), "Membre retiré")
                            }
                          >
                            Retirer de l'agence
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
              {invitations.data
                ?.filter((invitation) => invitation.status === "PENDING")
                .map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell className="font-medium">Invitation en attente</TableCell>
                    <TableCell>
                      <Pill tone={roleTone[invitation.role]}>{roleLabel[invitation.role]}</Pill>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {invitation.email}
                    </TableCell>
                    <TableCell>
                      <Pill tone="warning">Invitation en attente</Pill>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(invitation.createdAt).toLocaleDateString("fr-FR")}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            Actions
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              action(
                                () => resendAgencyInvitation(invitation.id),
                                "Invitation renvoyée",
                              )
                            }
                          >
                            Renvoyer
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() =>
                              action(
                                () => revokeAgencyInvitation(invitation.id),
                                "Invitation révoquée",
                              )
                            }
                          >
                            Révoquer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </SectionCard>
    </div>
  );
}
