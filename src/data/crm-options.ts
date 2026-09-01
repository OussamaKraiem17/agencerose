export const CRM_CLIENT_TYPES = [
  "Particulier",
  "Corporate",
  "Ambassade",
  "ONG",
  "Investisseur",
  "Famille",
  "Promoteur",
  "Autre",
] as const;

export const CRM_TRANSACTION_TYPES = [
  "Location",
  "Achat",
  "Bail",
  "Courte durée",
  "Logement d'entreprise",
  "Investissement",
] as const;

export const CRM_PROPERTY_TYPES = [
  "Appartement",
  "Maison",
  "Villa",
  "Studio",
  "Terrain",
  "Bureau",
  "Local commercial",
  "Immeuble",
  "Parking",
  "Autre",
] as const;

export const CRM_URGENCIES = ["Immédiat", "Cette semaine", "Ce mois", "Flexible"] as const;

export const CRM_PREFERENCES = ["Oui", "Non", "Indifférent"] as const;

export const CRM_LEAD_SOURCES = [
  "Site",
  "WhatsApp",
  "Appel téléphonique",
  "Email",
  "Passage en agence",
  "Recommandation",
  "Facebook",
  "Instagram",
  "Portail immobilier",
  "Partenaire",
  "Prospection",
  "Autre",
] as const;

export const CRM_PRIORITIES = ["Chaud", "Tiède", "Froid"] as const;

export const CRM_SALES_STAGES = [
  "Nouveau",
  "Contacté",
  "Besoin d'options",
  "Options envoyées",
  "Visite planifiée",
  "Visite faite",
  "Négociation",
  "Accord envoyé",
  "Paiement en attente",
  "Conclu gagné",
  "Conclu perdu",
  "En pause",
] as const;

export const CRM_CONTACT_METHODS = ["Appel", "WhatsApp", "Email"] as const;
