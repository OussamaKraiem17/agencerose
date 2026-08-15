import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/crm/blocks";
import { SettingsPage } from "@/routes/_admin/admin/parametrage";

export const Route = createFileRoute("/_crm/crm/parametres")({
  head: () => ({ meta: [{ title: "Paramètres - Agence Rose CRM" }] }),
  component: CrmSettingsPage,
});

function CrmSettingsPage() {
  return (
    <Page>
      <SettingsPage />
    </Page>
  );
}
