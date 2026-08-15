import { useState } from "react";
import { Apple, ArrowRight, BellRing, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || value.length > 255) {
      setError("Entrez une adresse e-mail valide.");
      return;
    }
    setError(null);
    setEmail("");
    toast.success("Alerte créée : vous recevrez les nouveaux biens chaque matin.");
  };

  return (
    <section id="contact" className="bg-background pb-20">
      <div className="section-shell">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="relative isolate overflow-hidden rounded-3xl bg-ink p-8 text-ink-foreground sm:p-12">
            <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/25 blur-3xl" />
            <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <BellRing className="size-5" />
            </span>
            <h2 className="mt-6 max-w-md text-3xl font-extrabold leading-tight">
              Ne manquez plus jamais le bon bien
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-foreground/65">
              Recevez chaque matin les nouvelles annonces correspondant à vos critères, avant leur
              diffusion publique.
            </p>
            <form
              onSubmit={submit}
              noValidate
              className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <div className="min-w-0 flex-1">
                <label htmlFor="newsletter-email" className="sr-only">
                  Adresse e-mail
                </label>
                <Input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  maxLength={255}
                  placeholder="vous@exemple.cd"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error}
                  aria-describedby={error ? "newsletter-error" : undefined}
                  className="h-12 rounded-full border-ink-foreground/20 bg-ink-foreground/10 text-ink-foreground placeholder:text-ink-foreground/45"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Créer l'alerte <ArrowRight />
              </Button>
            </form>
            {error ? (
              <p id="newsletter-error" className="mt-2 text-xs font-semibold text-destructive">
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col justify-center rounded-3xl border border-border bg-surface p-8 shadow-[var(--shadow-soft)] sm:p-12">
            <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-primary">
              <Smartphone className="size-5" />
            </span>
            <h2 className="mt-6 text-2xl font-extrabold leading-tight">
              L'application mobile, partout avec vous
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Visites en réalité augmentée, notifications instantanées et messagerie directe avec
              les agences.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="ink" size="lg" onClick={() => toast("Bientôt disponible sur iOS")}>
                <Apple /> App Store
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => toast("Bientôt disponible sur Android")}
              >
                <Smartphone /> Google Play
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
