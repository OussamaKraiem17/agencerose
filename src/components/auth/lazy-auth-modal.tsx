import { lazy, Suspense } from "react";
import { useApp } from "@/context/app-context";

const AuthModal = lazy(() =>
  import("@/components/auth/auth-modal").then((module) => ({ default: module.AuthModal })),
);

export function LazyAuthModal() {
  const { authOpen } = useApp();
  if (!authOpen) return null;
  return (
    <Suspense fallback={null}>
      <AuthModal />
    </Suspense>
  );
}
