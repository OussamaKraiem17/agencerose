export type Priorite = "Chaud" | "Tiède" | "Froid";
export type Urgence = "Immédiat" | "Cette semaine" | "Ce mois" | "Flexible";
export type Etape =
  | "Nouveau"
  | "Contacté"
  | "Besoin d'options"
  | "Options envoyées"
  | "Visite planifiée"
  | "Visite faite"
  | "Négociation"
  | "Accord envoyé"
  | "Paiement en attente"
  | "Conclu gagné"
  | "Conclu perdu"
  | "En pause";

export interface Client {
  id: string;
  nom: string;
  anniversaire?: string;
  telephone: string;
  whatsapp?: string;
  email?: string;
  nationalite: string;
  societe?: string;
  poste?: string;
  typeClient: "Particulier" | "Corporate" | "Ambassade" | "ONG" | "Investisseur" | "Famille" | "Promoteur" | "Autre";
  tailleFamille?: number;
  notesImportantes?: string;
  typeTransaction: "Location" | "Achat" | "Bail" | "Courte durée" | "Logement d'entreprise" | "Investissement";
  typeBien: string;
  urgence: Urgence;
  localisation: string;
  budgetMin: number;
  budgetMax: number;
  chambres: number;
  sdb: number;
  meuble: "Oui" | "Non" | "Indifférent";
  groupeElectrogene: "Oui" | "Non" | "Indifférent";
  parking: "Oui" | "Non" | "Indifférent";
  source: string;
  priorite: Priorite;
  etape: Etape;
  decideur: "Oui" | "Non";
  prochainSuivi: string;
  contactPrefere: "Appel" | "WhatsApp" | "Email";
  notes?: string;
  majLe: string;
  besoins: string;
}

export interface ClientArchive {
  id: string;
  nom: string;
  societe?: string;
  telephone: string;
  etape: string;
  archiveLe: string;
  raison: string;
}

export interface BesoinCorporateLigne {
  typeChambre: "Studio" | "1 chambre" | "2 chambres" | "3 chambres" | "4 chambres" | "5+ chambres";
  unites: number;
  budgetMin: number;
  budgetMax: number;
  statut: "À sourcer" | "Options envoyées" | "Visites en cours" | "Validé";
}

export interface Corporate {
  id: string;
  clientId: string;
  client: string;
  societe: string;
  contact: string;
  telephone: string;
  appartementsRequis: number;
  emmenagement: string;
  localisations: string;
  meuble: "Oui" | "Non" | "Indifférent";
  groupeElectrogene: "Oui" | "Non" | "Indifférent";
  parking: "Oui" | "Non" | "Indifférent";
  notes: string;
  lignes: BesoinCorporateLigne[];
}

export interface FollowUp {
  id: string;
  clientId: string;
  client: string;
  priorite: Priorite;
  date: string;
  heure: string;
  type: "Appel" | "WhatsApp" | "Réunion" | "Visite" | "Confirmation propriétaire" | "Suivi paiement" | "Rappel général";
  statut: "À faire" | "En retard" | "Fait" | "Reporté";
  raison: string;
  resultat: string;
}

export interface NoteAppel {
  id: string;
  date: string;
  heure: string;
  type: "Appel sortant" | "Appel entrant" | "WhatsApp" | "Réunion" | "Visite";
  resultat: "Répondu" | "Sans réponse" | "Rappeler" | "Numéro invalide" | "Conclu";
  resume: string;
  prochaineAction: string;
  rappelImportant?: string;
  client: string;
  bien?: string;
  prochainSuivi: string;
  majStatut: string;
}

export const clients: Client[] = [];
export const clientsArchives: ClientArchive[] = [];
export const corporates: Corporate[] = [];
export const followUps: FollowUp[] = [];
export const notesAppels: NoteAppel[] = [];
