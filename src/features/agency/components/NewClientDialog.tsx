import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { createAgencyContact } from "@/lib/api";

const options = {
  clientType: [
    "Individual",
    "Corporate",
    "Embassy",
    "NGO",
    "Investor",
    "Family",
    "Developer",
    "Other",
  ],
  transaction: ["Rent", "Buy", "Lease", "Short-term rental", "Corporate housing", "Investment"],
  propertyType: [
    "Apartment",
    "Villa",
    "House",
    "Office",
    "Commercial Space",
    "Full Building",
    "Land",
    "Warehouse",
    "Retail Space",
    "Mixed Use",
    "Other",
  ],
  urgency: ["Immediate", "This Week", "This Month", "Flexible"],
  bedrooms: ["Any", "Studio", "1", "2", "3", "4", "5+"],
  bathrooms: ["Any", "1", "2", "3", "4+"],
  furnished: ["Any", "Furnished", "Unfurnished", "Semi-furnished"],
  required: ["Any", "Required", "Not needed"],
  leadSource: [
    "Referral",
    "WhatsApp",
    "Event",
    "Restaurant",
    "LinkedIn",
    "Owner",
    "Commissionnaire",
    "Corporate",
    "Embassy",
    "Walk-in",
    "Other",
  ],
  priority: ["Hot", "Warm", "Cold"],
  stage: [
    "New Lead",
    "Contacted",
    "Needs Options",
    "Options Sent",
    "Visit Scheduled",
    "Visit Completed",
    "Negotiation",
    "Agreement Sent",
    "Payment Pending",
    "Closed Won",
    "Closed Lost",
    "On Hold",
  ],
  preferredContact: ["Call", "WhatsApp", "Email", "Meeting"],
};

const emptyForm = {
  fullName: "",
  birthday: "",
  phone: "",
  whatsapp: "",
  email: "",
  nationality: "",
  company: "",
  role: "",
  clientType: "",
  familySize: "",
  importantThings: "",
  requirementTransactionType: "",
  propertyTypeNeeded: "",
  urgency: "",
  preferredLocation: "",
  budgetMin: "",
  budgetMax: "",
  bedroomsNeeded: "",
  bathroomsNeeded: "",
  furnishedPreference: "",
  generatorPreference: "",
  parkingPreference: "",
  otherRequirements: "",
  leadSource: "",
  priority: "",
  salesStage: "New Lead",
  decisionMaker: "",
  nextFollowUpAt: "",
  preferredContact: "",
  notes: "",
};

type Form = typeof emptyForm;

export function NewClientDialog() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("personal");
  const [form, setForm] = useState<Form>(emptyForm);
  const set = (key: keyof Form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const create = useMutation({
    mutationFn: () =>
      createAgencyContact({
        type: "CLIENT",
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        birthday: form.birthday || undefined,
        whatsapp: form.whatsapp.trim() || undefined,
        email: form.email.trim() || undefined,
        nationality: form.nationality.trim() || undefined,
        company: form.company.trim() || undefined,
        role: form.role.trim() || undefined,
        clientType: form.clientType || undefined,
        familySize: form.familySize ? Number(form.familySize) : undefined,
        importantThings: form.importantThings.trim() || undefined,
        requirementTransactionType: form.requirementTransactionType || undefined,
        propertyTypeNeeded: form.propertyTypeNeeded || undefined,
        urgency: form.urgency || undefined,
        preferredLocation: form.preferredLocation.trim() || undefined,
        budgetMin: form.budgetMin ? Number(form.budgetMin) : undefined,
        budgetMax: form.budgetMax ? Number(form.budgetMax) : undefined,
        currency: "USD",
        bedroomsNeeded: form.bedroomsNeeded || undefined,
        bathroomsNeeded: form.bathroomsNeeded || undefined,
        furnishedPreference: form.furnishedPreference || undefined,
        generatorPreference: form.generatorPreference || undefined,
        parkingPreference: form.parkingPreference || undefined,
        otherRequirements: form.otherRequirements.trim() || undefined,
        leadSource: form.leadSource || undefined,
        priority: form.priority || undefined,
        salesStage: form.salesStage || undefined,
        decisionMaker: form.decisionMaker ? form.decisionMaker === "Yes" : undefined,
        nextFollowUpAt: form.nextFollowUpAt || undefined,
        preferredContact: form.preferredContact || undefined,
        notes: form.notes.trim() || undefined,
      }),
    onSuccess: async () => {
      setForm(emptyForm);
      setTab("personal");
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["agency", "contacts"] });
      toast.success("Client ajouté au CRM");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d'ajouter le client"),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="size-4" /> Nouveau Client
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Nouveau Client</DialogTitle>
          <DialogDescription>
            Créez la fiche personnelle, les besoins immobiliers et le suivi commercial.
          </DialogDescription>
        </DialogHeader>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal">Personal</TabsTrigger>
            <TabsTrigger value="requirements">Requirements</TabsTrigger>
            <TabsTrigger value="sales">Sales Info</TabsTrigger>
          </TabsList>
          <TabsContent value="personal" className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field
              id="nc-name"
              label="Full Name *"
              value={form.fullName}
              onChange={(v) => set("fullName", v)}
            />
            <Field
              id="nc-bday"
              label="Birthday"
              type="date"
              value={form.birthday}
              onChange={(v) => set("birthday", v)}
            />
            <Field
              id="nc-phone"
              label="Phone *"
              value={form.phone}
              onChange={(v) => set("phone", v)}
            />
            <Field
              id="nc-wa"
              label="WhatsApp"
              value={form.whatsapp}
              onChange={(v) => set("whatsapp", v)}
            />
            <Field
              id="nc-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(v) => set("email", v)}
            />
            <div className="grid gap-1.5">
              <Label htmlFor="nc-nat">Nationality</Label>
              <Input
                id="nc-nat"
                list="nationalities"
                value={form.nationality}
                onChange={(e) => set("nationality", e.target.value)}
              />
              <datalist id="nationalities">
                <option value="Congolese" />
                <option value="French" />
                <option value="Belgian" />
                <option value="American" />
                <option value="South African" />
                <option value="Kenyan" />
                <option value="Lebanese" />
                <option value="Indian" />
                <option value="Chinese" />
              </datalist>
            </div>
            <Field
              id="nc-company"
              label="Company / Where They Work"
              value={form.company}
              onChange={(v) => set("company", v)}
            />
            <Field
              id="nc-title"
              label="Job Title"
              value={form.role}
              onChange={(v) => set("role", v)}
            />
            <SelectField
              id="nc-ctype"
              label="Client Type"
              value={form.clientType}
              values={options.clientType}
              onChange={(v) => set("clientType", v)}
            />
            <Field
              id="nc-fam"
              label="Family Size"
              type="number"
              value={form.familySize}
              onChange={(v) => set("familySize", v)}
            />
            <LongField
              id="nc-remember"
              label="Important Things to Remember"
              value={form.importantThings}
              onChange={(v) => set("importantThings", v)}
              className="sm:col-span-2"
            />
          </TabsContent>
          <TabsContent value="requirements" className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField
              id="nc-looking"
              label="Transaction Type"
              value={form.requirementTransactionType}
              values={options.transaction}
              onChange={(v) => set("requirementTransactionType", v)}
            />
            <SelectField
              id="nc-proptype"
              label="Property Type Needed"
              value={form.propertyTypeNeeded}
              values={options.propertyType}
              onChange={(v) => set("propertyTypeNeeded", v)}
            />
            <SelectField
              id="nc-urg"
              label="Urgency"
              value={form.urgency}
              values={options.urgency}
              onChange={(v) => set("urgency", v)}
            />
            <Field
              id="nc-loc"
              label="Preferred Location"
              value={form.preferredLocation}
              onChange={(v) => set("preferredLocation", v)}
            />
            <Field
              id="nc-budmin"
              label="Budget Min ($)"
              type="number"
              value={form.budgetMin}
              onChange={(v) => set("budgetMin", v)}
            />
            <Field
              id="nc-budmax"
              label="Budget Max ($)"
              type="number"
              value={form.budgetMax}
              onChange={(v) => set("budgetMax", v)}
            />
            <SelectField
              id="nc-beds"
              label="Bedrooms"
              value={form.bedroomsNeeded}
              values={options.bedrooms}
              onChange={(v) => set("bedroomsNeeded", v)}
            />
            <SelectField
              id="nc-baths"
              label="Bathrooms"
              value={form.bathroomsNeeded}
              values={options.bathrooms}
              onChange={(v) => set("bathroomsNeeded", v)}
            />
            <SelectField
              id="nc-furn"
              label="Furnished"
              value={form.furnishedPreference}
              values={options.furnished}
              onChange={(v) => set("furnishedPreference", v)}
            />
            <SelectField
              id="nc-gen"
              label="Generator"
              value={form.generatorPreference}
              values={options.required}
              onChange={(v) => set("generatorPreference", v)}
            />
            <SelectField
              id="nc-parking"
              label="Parking"
              value={form.parkingPreference}
              values={options.required}
              onChange={(v) => set("parkingPreference", v)}
            />
            <LongField
              id="nc-other"
              label="Other Requirements"
              value={form.otherRequirements}
              onChange={(v) => set("otherRequirements", v)}
              className="sm:col-span-2"
            />
          </TabsContent>
          <TabsContent value="sales" className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField
              id="nc-source"
              label="Lead Source"
              value={form.leadSource}
              values={options.leadSource}
              onChange={(v) => set("leadSource", v)}
            />
            <SelectField
              id="nc-prio"
              label="Priority"
              value={form.priority}
              values={options.priority}
              onChange={(v) => set("priority", v)}
            />
            <SelectField
              id="nc-status"
              label="Stage"
              value={form.salesStage}
              values={options.stage}
              onChange={(v) => set("salesStage", v)}
            />
            <SelectField
              id="nc-dm"
              label="Decision Maker?"
              value={form.decisionMaker}
              values={["Yes", "No"]}
              onChange={(v) => set("decisionMaker", v)}
            />
            <Field
              id="nc-fu"
              label="Next Follow-Up Date"
              type="date"
              value={form.nextFollowUpAt}
              onChange={(v) => set("nextFollowUpAt", v)}
            />
            <SelectField
              id="nc-cpref"
              label="Preferred Contact"
              value={form.preferredContact}
              values={options.preferredContact}
              onChange={(v) => set("preferredContact", v)}
            />
            <LongField
              id="nc-notes"
              label="Notes"
              value={form.notes}
              onChange={(v) => set("notes", v)}
              className="sm:col-span-2"
            />
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button
            disabled={
              form.fullName.trim().length < 2 || form.phone.trim().length < 7 || create.isPending
            }
            onClick={() => create.mutate()}
          >
            Enregistrer le client
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function NewOwnerDialog() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", notes: "" });
  const create = useMutation({
    mutationFn: () =>
      createAgencyContact({
        type: "OWNER",
        fullName: form.fullName.trim(),
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined,
        notes: form.notes.trim() || undefined,
      }),
    onSuccess: async () => {
      setForm({ fullName: "", phone: "", email: "", notes: "" });
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["agency", "contacts"] });
      toast.success("Propriétaire ajouté au CRM");
    },
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Nouveau propriétaire
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nouveau propriétaire</DialogTitle>
          <DialogDescription>
            Ajoutez un propriétaire sans créer de compte utilisateur.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field
            id="owner-name"
            label="Nom complet *"
            value={form.fullName}
            onChange={(fullName) => setForm({ ...form, fullName })}
          />
          <Field
            id="owner-phone"
            label="Téléphone"
            value={form.phone}
            onChange={(phone) => setForm({ ...form, phone })}
          />
          <Field
            id="owner-email"
            label="Email"
            type="email"
            value={form.email}
            onChange={(email) => setForm({ ...form, email })}
          />
          <LongField
            id="owner-notes"
            label="Notes"
            value={form.notes}
            onChange={(notes) => setForm({ ...form, notes })}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button
            disabled={form.fullName.trim().length < 2 || create.isPending}
            onClick={() => create.mutate()}
          >
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        min={type === "number" ? 0 : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
function LongField({
  id,
  label,
  value,
  onChange,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={`grid gap-1.5 ${className ?? ""}`}>
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function SelectField({
  id,
  label,
  value,
  values,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  values: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id}>
          <SelectValue placeholder="Select" />
        </SelectTrigger>
        <SelectContent>
          {values.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
