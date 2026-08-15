import { useState } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { SectionCard } from "@/components/listing/SectionCard";
import { InputCard } from "@/components/listing/InputCard";
import { cn } from "@/lib/utils";

const METHODS = [
  { id: "phone", label: "Téléphone", icon: Phone },
  { id: "email", label: "E-mail", icon: Mail },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
];

export function StepContact() {
  const [method, setMethod] = useState("phone");

  return (
    <div>
      <SectionCard title="Moyen de contact préféré">
        <div className="grid gap-4 sm:grid-cols-3">
          {METHODS.map((m) => {
            const selected = method === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border bg-card px-4 py-4 shadow-sm transition-all hover:-translate-y-0.5",
                  selected
                    ? "border-primary bg-primary text-primary-foreground shadow-lg"
                    : "border-border hover:border-primary/40 hover:shadow-md",
                )}
              >
                <m.icon className={cn("h-5 w-5", !selected && "text-primary")} />
                <span className="text-sm font-medium">{m.label}</span>
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Horaires de contact">
        <div className="grid gap-5 sm:grid-cols-2">
          <InputCard label="Du lundi au vendredi" defaultValue="08:00 — 18:00" />
          <InputCard label="Samedi" defaultValue="09:00 — 13:00" />
        </div>
      </SectionCard>
    </div>
  );
}
