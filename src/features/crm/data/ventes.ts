export interface Proprietaire {
  id: string; nom: string; type: "Propriétaire" | "Commissionnaire" | "Promoteur" | "Bailleur" | "Agent" | "Gardien";
  telephone: string; whatsapp?: string; email?: string; fiabilite: "Haute" | "Moyenne" | "Faible";
  zone: string; conditionsCommission: string; notes: string;
  statutDocuments: "Complet" | "Incomplet" | "En attente" | "Manquant";
  statutContrat: "Pas de contrat" | "En rédaction" | "Envoyé" | "Signé" | "Expiré" | "À renouveler";
  liens: string; biens: number; derniereRelance: string;
}

export interface Deal {
  id: string; clientId: string; client: string; bien: string; type: "Location" | "Vente" | "Bail" | "Courte durée";
  valeur: number; commission: number; etape: string; clotureeLe: string; prochaineAction: string;
}

export interface DealPerdu {
  id: string; client: string; bien: string; valeur: number; raison: string; date: string;
}

export interface DealConclu {
  id: string; client: string; bien: string; type: "Location" | "Vente" | "Bail" | "Courte durée";
  montantConclu: number; commissionPct: number; commission: number; paiement: "Reçu" | "En attente";
  statut: "Clôturé" | "En cours de facturation"; mois: string;
}

export interface Match {
  id: string; client: string; bien: string; score: number; envoyeLe: string;
  reponse: "Intéressé" | "Pas intéressé" | "Sans réponse" | "Veut visiter";
  statut: "En attente" | "Visite planifiée" | "Rejeté" | "Converti"; prochainSuivi: string;
}

export interface Revenu {
  mois: string; libelle: string; dealsConclus: number; volume: number; commissions: number; encaisse: number;
}

export interface Cout {
  id: string; date: string;
  categorie: "Transport" | "Appels-Internet" | "Marketing" | "Impression" | "Visites terrain" | "Réunions client" | "Commissionnaire" | "Admin" | "Autre";
  description: string; montant: number; methode: "Espèces" | "Mobile Money" | "Virement";
}

export interface TableExportable {
  id: string; nom: string; lignes: number; description: string;
}

export const proprietaires: Proprietaire[] = [];
export const dealsActifs: Deal[] = [];
export const dealsPerdus: DealPerdu[] = [];
export const dealsConclus: DealConclu[] = [];
export const matchesEnvoyes: Match[] = [];
export const revenus: Revenu[] = [];
export const couts: Cout[] = [];
export const tablesExportables: TableExportable[] = [];
