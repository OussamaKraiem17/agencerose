export type Disponibilite = "Disponible" | "À confirmer" | "Réservé" | "Pris" | "En négociation";

export interface Bien {
  id: string; nom: string; type: string; transaction: "Location" | "Vente"; commune: string;
  adresse: string; prix: number; chambres: number; sdb: number; surface: number;
  meuble: "Oui" | "Non"; parking: "Oui" | "Non"; groupeElectrogene: "Oui" | "Non";
  securite: "Oui" | "Non"; piscine: "Oui" | "Non"; ascenseur: "Oui" | "Non";
  disponibilite: Disponibilite; derniereConfirmation: string; commission: string; description: string;
  pointsFaibles: string; proprietaire: string; proprietaireTel: string; commissionnaire: string;
  instructionsVisite: string; mapsLink: string; medias: number;
  statutDocuments: "Complet" | "Incomplet" | "En attente" | "Manquant"; lienContrat: string;
}

export interface BienArchive {
  id: string; nom: string; commune: string; prix: number; archiveLe: string; raison: string;
}

export interface Immeuble {
  id: string; nom: string; proprietaire: string; localisation: string; etages: number;
  totalUnites: number; transaction: "Location" | "Vente"; repartition: string; equipements: string;
  statutDocuments: "Complet" | "Incomplet" | "En attente";
}

export interface Unite {
  id: string; immeubleId: string; numero: string; etage: number; type: string; chambres: number;
  sdb: number; surface: number; prix: number; meuble: "Oui" | "Non"; disponibilite: Disponibilite;
  clientAssigne: string; notes: string;
}

export interface Media {
  id: string; bien: string; typeFichier: "Photo" | "Vidéo" | "Visite virtuelle" | "Document";
  categorie: "Extérieur" | "Intérieur" | "Chambres" | "Cuisine" | "Balcon" | "Autre";
  lien: string; description: string;
}

export const biens: Bien[] = [];
export const biensArchives: BienArchive[] = [];
export const immeubles: Immeuble[] = [];
export const unites: Unite[] = [];
export const medias: Media[] = [];
