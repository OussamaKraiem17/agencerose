import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle, Mail, RotateCw, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panneau, Pastille, Tableau, Td, Th, type Ton } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  getInternalStaff,
  inviteInternalStaff,
  removeInternalStaff,
  resendInternalStaffInvitation,
  revokeInternalStaffInvitation,
  updateInternalStaffRole,
  updateInternalStaffStatus,
  type InternalRole,
} from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/equipe")({ component: TeamPage });

const roles: InternalRole[] = ["MANAGER", "MODERATOR", "FINANCE", "ADMIN", "SUPER_ADMIN"];
const labels: Record<InternalRole, string> = { MANAGER: "Manager", MODERATOR: "Modérateur", FINANCE: "Finance", ADMIN: "Admin", SUPER_ADMIN: "Super-admin" };
const tones: Record<InternalRole, Ton> = { MANAGER: "info", MODERATOR: "orange", FINANCE: "vert", ADMIN: "or", SUPER_ADMIN: "rouge" };
const formatDate = (value: string | null) => value ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Jamais";

function TeamPage() {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InternalRole>("MANAGER");
  const query = useQuery({ queryKey: ["admin", "staff"], queryFn: getInternalStaff });
  const refresh = () => client.invalidateQueries({ queryKey: ["admin", "staff"] });
  const invite = useMutation({
    mutationFn: () => inviteInternalStaff(email, role),
    onSuccess: () => { toast.success("Invitation envoyée"); setEmail(""); setOpen(false); void refresh(); },
    onError: (error: Error) => toast.error(error.message),
  });
  const action = useMutation({
    mutationFn: (task: () => Promise<unknown>) => task(),
    onSuccess: () => void refresh(),
    onError: (error: Error) => toast.error(error.message),
  });
  const run = (task: () => Promise<unknown>, message: string) => action.mutate(task, { onSuccess: () => toast.success(message) });

  return <>
    <PageHeader titre="Équipe interne" description="Personnel, invitations et droits internes." actions={
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button size="sm"><UserPlus className="size-4" /> Ajouter un membre</Button></DialogTrigger>
        <DialogContent><DialogHeader><DialogTitle>Inviter un membre du staff</DialogTitle><DialogDescription>Le lien sécurisé expire après 7 jours.</DialogDescription></DialogHeader>
          <div className="grid gap-4"><div className="grid gap-1.5"><Label htmlFor="staff-email">Email</Label><Input id="staff-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></div>
            <div className="grid gap-1.5"><Label>Rôle</Label><Select value={role} onValueChange={(value) => setRole(value as InternalRole)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{roles.map((item) => <SelectItem key={item} value={item}>{labels[item]}</SelectItem>)}</SelectContent></Select></div></div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button><Button disabled={!email.trim() || invite.isPending} onClick={() => invite.mutate()}>{invite.isPending && <LoaderCircle className="size-4 animate-spin" />} Envoyer</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    } />
    {query.isLoading ? <Panneau className="grid place-items-center p-10"><LoaderCircle className="size-5 animate-spin" /></Panneau> : query.isError ? <Panneau className="p-5 text-destructive">{query.error.message}</Panneau> : <div className="space-y-4">
      <Tableau><thead><tr><Th>Nom</Th><Th>Email</Th><Th>Rôle</Th><Th>Statut</Th><Th>Dernière connexion</Th><Th className="text-right">Actions</Th></tr></thead><tbody>{query.data?.members.map((member) => <tr key={member.id}>
        <Td className="font-semibold">{member.firstName} {member.lastName}</Td><Td>{member.email}</Td><Td><Select value={member.internalRole} disabled={action.isPending} onValueChange={(next) => run(() => updateInternalStaffRole(member.id, next as InternalRole), "Rôle modifié")}><SelectTrigger className="h-8 w-40 border-0 shadow-none"><SelectValue /></SelectTrigger><SelectContent>{roles.map((item) => <SelectItem key={item} value={item}>{labels[item]}</SelectItem>)}</SelectContent></Select></Td>
        <Td><Pastille ton={member.status === "ACTIVE" ? "vert" : "rouge"}>{member.status === "ACTIVE" ? "Actif" : "Suspendu"}</Pastille></Td><Td>{formatDate(member.lastLoginAt)}</Td><Td className="text-right"><span className="flex justify-end gap-1"><Button size="sm" variant="outline" onClick={() => run(() => updateInternalStaffStatus(member.id, member.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"), member.status === "ACTIVE" ? "Membre suspendu" : "Membre réactivé")}>{member.status === "ACTIVE" ? "Suspendre" : "Réactiver"}</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={() => window.confirm("Retirer ce membre ?") && run(() => removeInternalStaff(member.id), "Membre retiré")}><Trash2 className="size-4" /></Button></span></Td>
      </tr>)}</tbody></Tableau>
      {!!query.data?.invitations.length && <Tableau><thead><tr><Th>Email invité</Th><Th>Rôle</Th><Th>Expiration</Th><Th className="text-right">Actions</Th></tr></thead><tbody>{query.data.invitations.map((item) => <tr key={item.id}><Td><span className="flex items-center gap-2"><Mail className="size-4" />{item.email}</span></Td><Td><Pastille ton={tones[item.role]}>{labels[item.role]}</Pastille></Td><Td>{formatDate(item.expiresAt)}</Td><Td className="text-right"><span className="flex justify-end gap-1"><Button size="sm" variant="outline" onClick={() => run(() => resendInternalStaffInvitation(item.id), "Invitation renvoyée")}><RotateCw className="size-4" /> Renvoyer</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={() => run(() => revokeInternalStaffInvitation(item.id), "Invitation annulée")}><Trash2 className="size-4" /></Button></span></Td></tr>)}</tbody></Tableau>}
    </div>}
  </>;
}
