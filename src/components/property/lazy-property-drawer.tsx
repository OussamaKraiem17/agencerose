import { lazy, Suspense } from "react";
import { useApp } from "@/context/app-context";

const PropertyDrawer = lazy(() =>
  import("@/components/property/property-drawer").then((module) => ({
    default: module.PropertyDrawer,
  })),
);

export function LazyPropertyDrawer() {
  const { previewProperty } = useApp();
  if (!previewProperty) return null;
  return (
    <Suspense fallback={null}>
      <PropertyDrawer />
    </Suspense>
  );
}
