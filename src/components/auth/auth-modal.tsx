import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "motion/react";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useApp, type AuthMode } from "@/context/app-context";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  resendEmailVerification,
  verifyEmail,
  ApiError,
} from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

const loginSchema = z.object({
  email: z.string().trim().min(1, "L'email est requis").email("Adresse email invalide").max(255),
  password: z.string().min(8, "8 caractères minimum").max(72),
  remember: z.boolean().optional(),
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Indiquez votre nom complet").max(80),
    email: z.string().trim().min(1, "L'email est requis").email("Adresse email invalide").max(255),
    password: z
      .string()
      .min(8, "8 caractères minimum")
      .max(72)
      .regex(/[A-Z]/, "Ajoutez au moins une majuscule")
      .regex(/[0-9]/, "Ajoutez au moins un chiffre"),
    confirm: z.string(),
    terms: z.literal(true, { errorMap: () => ({ message: "Vous devez accepter les conditions" }) }),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Les mots de passe ne correspondent pas",
  });

const forgotSchema = z.object({
  email: z.string().trim().min(1, "L'email est requis").email("Adresse email invalide").max(255),
});

const verificationSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Saisissez le code à 6 chiffres"),
});

const COPY: Record<AuthMode, { title: string; subtitle: string }> = {
  login: {
    title: "Content de vous revoir",
    subtitle: "Connectez-vous pour retrouver vos favoris, vos alertes et vos visites.",
  },
  register: {
    title: "Créez votre compte",
    subtitle: "Enregistrez des biens, contactez les agences et suivez le marché en temps réel.",
  },
  forgot: {
    title: "Mot de passe oublié",
    subtitle: "Saisissez votre email, nous vous envoyons un lien de réinitialisation.",
  },
};

function initialsFrom(value: string) {
  const parts = value.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "MC";
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function FieldError({ message }: { message?: string | undefined }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-primary">
      {message}
    </p>
  );
}

function SocialButtons() {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => toast.info("Connexion Google bientôt disponible")}
      >
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z"
          />
        </svg>
        Google
      </Button>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => toast.info("Connexion Facebook bientôt disponible")}
      >
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
          <path
            fill="#1877F2"
            d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7v-3.5h3.1V9.4c0-3 1.8-4.7 4.6-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z"
          />
        </svg>
        Facebook
      </Button>
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-border" />
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        ou
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function PasswordInput({
  id,
  placeholder,
  register,
}: {
  id: string;
  placeholder: string;
  register: Record<string, unknown>;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        className="h-11 rounded-xl pl-10 pr-11"
        {...register}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function AuthModal() {
  const { authOpen, authMode, closeAuth, openAuth, signIn } = useApp();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [verificationAccount, setVerificationAccount] = useState<{
    email: string;
    password: string;
  } | null>(null);

  const login = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });
  const register = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirm: "", terms: true },
  });
  const forgot = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });
  const verification = useForm<z.infer<typeof verificationSchema>>({
    resolver: zodResolver(verificationSchema),
    defaultValues: { code: "" },
  });

  const simulate = async () => {
    setPending(true);
    await new Promise((r) => setTimeout(r, 700));
    setPending(false);
  };

  const copy = verificationAccount
    ? {
        title: "Vérifiez votre email",
        subtitle: `Nous avons envoyé un code à 6 chiffres à ${verificationAccount.email}.`,
      }
    : COPY[authMode];

  const finishRegistration = async () => {
    if (!verificationAccount) return;
    await loginUser(verificationAccount);
    const user = await getCurrentUser();
    const fullName =
      `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || verificationAccount.email;
    signIn({
      name: fullName,
      email: user.email ?? verificationAccount.email,
      isAgencyMember: Boolean(user.agentProfile?.agencyId),
      isInternal: Boolean(user.isInternal),
      internalRole: user.internalRole ?? null,
      initials: initialsFrom(fullName),
    });
    toast.success(`Bienvenue ${user.firstName || fullName} !`);
    closeAuth();
  };

  return (
    <Dialog open={authOpen} onOpenChange={(o) => (o ? null : closeAuth())}>
      <DialogContent className="max-w-md overflow-hidden rounded-3xl border-border p-0 sm:max-w-md">
        <DialogTitle className="sr-only">{copy.title}</DialogTitle>
        <div className="relative border-b border-border bg-primary-soft px-7 pb-6 pt-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary shadow-[var(--shadow-soft)]">
            <ShieldCheck className="size-3.5" /> Espace sécurisé
          </span>
          <h2 className="mt-4 text-2xl font-extrabold">{copy.title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>

        <div className="px-7 pb-8 pt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${authMode}-${verificationAccount ? "verification" : "form"}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {authMode === "login" ? (
                <form
                  className="space-y-4"
                  onSubmit={login.handleSubmit(async (values) => {
                    setPending(true);
                    try {
                      await loginUser({ email: values.email, password: values.password });
                      const user = await getCurrentUser();
                      const hasAgency = Boolean(user.agentProfile?.agencyId);
                      const fullName =
                        `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || values.email;
                      signIn({
                        name: fullName,
                        email: user.email ?? values.email,
                        isAgencyMember: hasAgency,
                        isInternal: Boolean(user.isInternal),
                        internalRole: user.internalRole ?? null,
                        initials: initialsFrom(fullName),
                      });
                      toast.success("Connexion réussie");
                      closeAuth();
                      if (user.internalRole === "ADMIN" || user.internalRole === "SUPER_ADMIN") {
                        await navigate({ to: "/admin", replace: true });
                      } else if (user.isInternal) {
                        await navigate({ to: "/crm", replace: true });
                      } else if (hasAgency) {
                        await navigate({ to: "/agence", replace: true });
                      }
                    } catch (error: unknown) {
                      if (
                        error instanceof ApiError &&
                        typeof error.payload === "object" &&
                        error.payload !== null &&
                        "code" in error.payload &&
                        error.payload.code === "EMAIL_NOT_VERIFIED"
                      ) {
                        setVerificationAccount({
                          email: values.email.trim().toLowerCase(),
                          password: values.password,
                        });
                        return;
                      }
                      toast.error(errorMessage(error, "Impossible de se connecter"));
                    } finally {
                      setPending(false);
                    }
                  })}
                >
                  <SocialButtons />
                  <Divider />
                  <div>
                    <Label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold">
                      Adresse email
                    </Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        placeholder="vous@exemple.cd"
                        className="h-11 rounded-xl pl-10"
                        {...login.register("email")}
                      />
                    </div>
                    <FieldError message={login.formState.errors.email?.message} />
                  </div>
                  <div>
                    <Label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold">
                      Mot de passe
                    </Label>
                    <PasswordInput
                      id="login-password"
                      placeholder="••••••••"
                      register={login.register("password")}
                    />
                    <FieldError message={login.formState.errors.password?.message} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Checkbox
                        checked={login.watch("remember") ?? false}
                        onCheckedChange={(v) => login.setValue("remember", Boolean(v))}
                      />
                      Se souvenir de moi
                    </label>
                    <button
                      type="button"
                      onClick={() => openAuth("forgot")}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                  <Button type="submit" size="lg" className="w-full" disabled={pending}>
                    {pending ? <Loader2 className="animate-spin" /> : null}
                    Se connecter
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Pas encore de compte ?{" "}
                    <button
                      type="button"
                      onClick={() => openAuth("register")}
                      className="font-semibold text-primary hover:underline"
                    >
                      Créer un compte
                    </button>
                  </p>
                </form>
              ) : null}

              {(authMode === "register" || authMode === "login") && verificationAccount ? (
                <form
                  className="space-y-5"
                  onSubmit={verification.handleSubmit(async ({ code }) => {
                    setPending(true);
                    try {
                      await verifyEmail({ email: verificationAccount.email, code });
                      await finishRegistration();
                    } catch (error: unknown) {
                      toast.error(errorMessage(error, "Code de vérification invalide"));
                    } finally {
                      setPending(false);
                    }
                  })}
                >
                  <div className="rounded-2xl border border-border bg-muted/40 p-4 text-center">
                    <Mail className="mx-auto mb-2 size-6 text-primary" />
                    <p className="text-sm font-semibold">Consultez votre boîte de réception</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Le code expire dans 10 minutes. Pensez à vérifier vos courriers indésirables.
                    </p>
                  </div>
                  <div>
                    <Label className="mb-2 block text-center text-xs font-semibold">
                      Code de vérification
                    </Label>
                    <InputOTP
                      maxLength={6}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={verification.watch("code")}
                      onChange={(code) =>
                        verification.setValue("code", code, { shouldValidate: true })
                      }
                      containerClassName="justify-center"
                      aria-label="Code de vérification"
                    >
                      <InputOTPGroup>
                        {[0, 1, 2, 3, 4, 5].map((index) => (
                          <InputOTPSlot key={index} index={index} className="h-12 w-11 text-lg" />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                    <FieldError message={verification.formState.errors.code?.message} />
                  </div>
                  <Button type="submit" size="lg" className="w-full" disabled={pending}>
                    {pending ? <Loader2 className="animate-spin" /> : null}
                    Vérifier mon email
                  </Button>
                  <div className="text-center text-xs">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={async () => {
                        setPending(true);
                        try {
                          await resendEmailVerification(verificationAccount.email);
                          verification.reset();
                          toast.success("Un nouveau code vous a été envoyé");
                        } catch (error: unknown) {
                          toast.error(errorMessage(error, "Impossible de renvoyer le code"));
                        } finally {
                          setPending(false);
                        }
                      }}
                      className="font-semibold text-primary hover:underline disabled:opacity-50"
                    >
                      Renvoyer le code
                    </button>
                  </div>
                </form>
              ) : null}

              {authMode === "register" && !verificationAccount ? (
                <form
                  className="space-y-4"
                  onSubmit={register.handleSubmit(async (values) => {
                    setPending(true);
                    try {
                      const [firstNamePart, ...rest] = values.name.trim().split(/\s+/);
                      const firstName = firstNamePart ?? values.name.trim();
                      const lastName = rest.join(" ") || firstName;
                      await registerUser({
                        firstName,
                        lastName,
                        email: values.email,
                        password: values.password,
                      });
                      setVerificationAccount({
                        email: values.email.trim().toLowerCase(),
                        password: values.password,
                      });
                      toast.success("Code de vérification envoyé");
                    } catch (error: unknown) {
                      toast.error(errorMessage(error, "Impossible de créer votre compte"));
                    } finally {
                      setPending(false);
                    }
                  })}
                >
                  <SocialButtons />
                  <Divider />
                  <div>
                    <Label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold">
                      Nom complet
                    </Label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="reg-name"
                        placeholder="Sarah Mbala"
                        autoComplete="name"
                        className="h-11 rounded-xl pl-10"
                        {...register.register("name")}
                      />
                    </div>
                    <FieldError message={register.formState.errors.name?.message} />
                  </div>
                  <div>
                    <Label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold">
                      Adresse email
                    </Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="reg-email"
                        type="email"
                        autoComplete="email"
                        placeholder="vous@exemple.cd"
                        className="h-11 rounded-xl pl-10"
                        {...register.register("email")}
                      />
                    </div>
                    <FieldError message={register.formState.errors.email?.message} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold">
                        Mot de passe
                      </Label>
                      <PasswordInput
                        id="reg-password"
                        placeholder="••••••••"
                        register={register.register("password")}
                      />
                      <FieldError message={register.formState.errors.password?.message} />
                    </div>
                    <div>
                      <Label htmlFor="reg-confirm" className="mb-1.5 block text-xs font-semibold">
                        Confirmation
                      </Label>
                      <PasswordInput
                        id="reg-confirm"
                        placeholder="••••••••"
                        register={register.register("confirm")}
                      />
                      <FieldError message={register.formState.errors.confirm?.message} />
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-muted-foreground">
                    <Checkbox
                      className="mt-0.5"
                      checked={register.watch("terms")}
                      onCheckedChange={(v) => register.setValue("terms", Boolean(v) as true)}
                    />
                    <span>
                      J'accepte les conditions générales et la politique de confidentialité
                      d'AgenceRose.
                    </span>
                  </label>
                  <FieldError message={register.formState.errors.terms?.message} />
                  <Button type="submit" size="lg" className="w-full" disabled={pending}>
                    {pending ? <Loader2 className="animate-spin" /> : null}
                    Créer mon compte
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Déjà inscrit ?{" "}
                    <button
                      type="button"
                      onClick={() => openAuth("login")}
                      className="font-semibold text-primary hover:underline"
                    >
                      Se connecter
                    </button>
                  </p>
                </form>
              ) : null}

              {authMode === "forgot" ? (
                <form
                  className="space-y-4"
                  onSubmit={forgot.handleSubmit(async (values) => {
                    await simulate();
                    toast.success(`Lien envoyé à ${values.email}`);
                    openAuth("login");
                  })}
                >
                  <div>
                    <Label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold">
                      Adresse email
                    </Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        placeholder="vous@exemple.cd"
                        className="h-11 rounded-xl pl-10"
                        {...forgot.register("email")}
                      />
                    </div>
                    <FieldError message={forgot.formState.errors.email?.message} />
                  </div>
                  <Button type="submit" size="lg" className="w-full" disabled={pending}>
                    {pending ? <Loader2 className="animate-spin" /> : null}
                    Envoyer le lien
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => openAuth("login")}
                      className="font-semibold text-primary hover:underline"
                    >
                      Retour à la connexion
                    </button>
                  </p>
                </form>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
