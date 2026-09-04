import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Featured } from "@/components/sections/featured";
import { Listings } from "@/components/sections/listings";
import { Articles } from "@/components/sections/articles";
import { Profiles } from "@/components/sections/profiles";
import { Services } from "@/components/sections/services";
import { Newsletter } from "@/components/sections/newsletter";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";
import { LazyPropertyDrawer } from "@/components/property/lazy-property-drawer";
import type { SearchPropertiesParams } from "@/lib/api";

const TITLE = "AgenceRose — Acheter, louer et vendre en RDC";
const DESCRIPTION =
  "Plus de 50 000 annonces vérifiées à Kinshasa, Lubumbashi, Goma, Matadi et Bukavu. Carte interactive, agences certifiées et visites organisées en 48 heures.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [searchParams, setSearchParams] = useState<SearchPropertiesParams>({
    page: 1,
    limit: 100,
  });

  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main>
        <Hero onSearch={setSearchParams} />
        <Featured />
        <Listings searchParams={searchParams} />
        <Articles />
        <Profiles />
        <Services />
        <Newsletter />
      </main>
      <Footer />
      <LazyAuthModal />
      <LazyPropertyDrawer />
    </div>
  );
}
