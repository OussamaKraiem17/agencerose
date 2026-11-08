import {
  Building2,
  Home,
  Hotel,
  LandPlot,
  Store,
  Briefcase,
  Building,
  CarFront,
  BedDouble,
  type LucideIcon,
} from "lucide-react";

export type StepId =
  | "type"
  | "adresse"
  | "caracteristiques"
  | "energie"
  | "photos"
  | "description"
  | "prix"
  | "contact"
  | "autorisation";

export type SubmissionPartnerRole =
  "REALTOR" | "COMMISSIONNAIRE" | "AGENCY" | "OWNER_REPRESENTATIVE" | "OTHER";

export type MarketingChannel =
  | "WEBSITE"
  | "SOCIAL_MEDIA"
  | "DIGITAL_ADVERTISING"
  | "PROPERTY_PORTALS"
  | "WHATSAPP"
  | "CLIENT_BROCHURES";

export type AddressVisibility = "FULL_ADDRESS" | "NEIGHBORHOOD_ONLY" | "CONFIDENTIAL";

export const AUTHORIZATION_DECLARATION = [
  "Que je suis autorisé(e) par le propriétaire du bien ou son représentant dûment habilité à proposer ce bien à la vente ou à la location.",
  "Que j’ai obtenu les autorisations nécessaires pour transmettre à Agence Rose les informations, photographies et/ou vidéos relatives au bien.",
  "Que j’autorise Agence Rose à utiliser et diffuser ces éléments exclusivement dans le cadre de la commercialisation du bien, selon les canaux de diffusion que j’ai sélectionnés dans ce formulaire.",
  "Que je dispose des droits ou autorisations nécessaires concernant les photographies, vidéos et autres contenus transmis et que leur utilisation par Agence Rose à des fins de commercialisation ne porte pas, à ma connaissance, atteinte aux droits d’un tiers.",
  "Que les informations communiquées concernant le bien sont, à ma connaissance, exactes et à jour.",
  "Je m’engage à informer Agence Rose sans délai si le bien n’est plus disponible, si les conditions de commercialisation changent ou si l’autorisation du propriétaire est retirée.",
  "Je comprends qu’Agence Rose peut demander, si nécessaire, une confirmation ou un justificatif supplémentaire de mon autorisation à commercialiser le bien.",
];

export interface PropertySubmissionAuthorization {
  fullName: string;
  agencyName: string;
  phone: string;
  email: string;
  role: SubmissionPartnerRole;
  marketingChannels: MarketingChannel[];
  publicBuildingNameAllowed: boolean;
  addressVisibility: AddressVisibility;
  declarationAccepted: boolean;
}

export interface ListingMedia {
  id?: string;
  url: string;
  type: "PHOTO" | "VIDEO";
}

export interface StepDefinition {
  id: StepId;
  label: string;
  title: string;
  description: string;
}

export const STEPS: StepDefinition[] = [
  {
    id: "type",
    label: "Type de bien",
    title: "Quel bien souhaitez-vous publier ?",
    description: "Choisissez le type de transaction puis la catégorie du bien.",
  },
  {
    id: "adresse",
    label: "Adresse",
    title: "Où se situe votre bien ?",
    description: "L'adresse exacte reste privée, seul le quartier est affiché.",
  },
  {
    id: "caracteristiques",
    label: "Caractéristiques",
    title: "Les caractéristiques du bien",
    description: "Surface, pièces et équipements disponibles.",
  },
  {
    id: "energie",
    label: "Bilan \u00e9nerg\u00e9tique",
    title: "Bilan \u00e9nerg\u00e9tique",
    description:
      "Indiquez la classe \u00e9nergie et les \u00e9missions de gaz \u00e0 effet de serre.",
  },
  {
    id: "photos",
    label: "Photos",
    title: "Ajoutez des photos",
    description: "Les annonces avec 8 photos reçoivent 3× plus de contacts.",
  },
  {
    id: "description",
    label: "Description",
    title: "Décrivez votre bien",
    description: "Un titre accrocheur et une description détaillée font la différence.",
  },
  {
    id: "prix",
    label: "Prix de vente",
    title: "Prix et conditions",
    description: "Définissez le prix et les options de visite.",
  },
  {
    id: "contact",
    label: "Contact",
    title: "Vos coordonnées",
    description: "Comment les acheteurs peuvent-ils vous joindre ?",
  },
  {
    id: "autorisation",
    label: "Autorisation marketing",
    title: "Autorisation de commercialisation",
    description:
      "Vérifiez les informations du bien, choisissez les canaux de diffusion et confirmez votre autorisation.",
  },
];

export interface PropertyType {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const TRANSACTIONS = [
  { id: "vente", label: "Vente", hint: "Mettre un bien en vente" },
  { id: "location", label: "Location", hint: "Louer un bien meublé ou vide" },
];

export const PROPERTY_TYPES: PropertyType[] = [
  { id: "appartement", label: "Appartement", icon: Building2 },
  { id: "maison", label: "Maison", icon: Home },
  { id: "villa", label: "Villa", icon: Hotel },
  { id: "studio", label: "Studio", icon: BedDouble },
  { id: "terrain", label: "Terrain", icon: LandPlot },
  { id: "local", label: "Local commercial", icon: Store },
  { id: "bureau", label: "Bureau", icon: Briefcase },
  { id: "immeuble", label: "Immeuble", icon: Building },
  { id: "parking", label: "Parking", icon: CarFront },
];

export const ENERGY_CLASSES = ["A", "B", "C", "D", "E", "F", "G"] as const;
export type EnergyClass = (typeof ENERGY_CLASSES)[number];

export interface ListingDocument {
  id?: string;
  name: string;
  url: string;
}

export interface ListingDraft {
  transaction: "vente" | "location";
  propertyType: string;
  buildingName: string;
  province: string;
  city: string;
  commune: string;
  neighborhood: string;
  avenue: string;
  latitude?: number | undefined;
  longitude?: number | undefined;
  surfaceArea?: number | undefined;
  bedrooms?: number | undefined;
  bathrooms?: number | undefined;
  yearBuilt?: number | undefined;
  amenities: string[];
  energy: EnergyClass;
  ges: EnergyClass;
  title: string;
  description: string;
  highlights: string;
  features: Record<string, boolean | undefined>;
  price?: number | undefined;
  priceType?: "FIXED" | "RANGE";
  priceMin?: number | undefined;
  priceMax?: number | undefined;
  negotiable?: boolean;
  virtualTour?: boolean;
  availableImmediately?: boolean;
  hidePrice?: boolean;
  contactPhone: string;
  contactWhatsapp: string;
  contactEmail: string;
  photoUrls: string[];
  videoUrls: string[];
  documents: ListingDocument[];
  submissionAuthorization: PropertySubmissionAuthorization;
}

export const DEFAULT_SUBMISSION_AUTHORIZATION: PropertySubmissionAuthorization = {
  fullName: "",
  agencyName: "",
  phone: "",
  email: "",
  role: "REALTOR",
  marketingChannels: [],
  publicBuildingNameAllowed: false,
  addressVisibility: "NEIGHBORHOOD_ONLY",
  declarationAccepted: false,
};

export const DEFAULT_LISTING_DRAFT: ListingDraft = {
  priceType: "FIXED",
  hidePrice: false,
  transaction: "vente",
  propertyType: "appartement",
  buildingName: "",
  province: "Kinshasa",
  city: "Kinshasa",
  commune: "",
  neighborhood: "",
  avenue: "",
  amenities: [],
  energy: "D",
  ges: "D",
  title: "",
  description: "",
  highlights: "",
  features: {},
  contactPhone: "",
  contactWhatsapp: "",
  contactEmail: "",
  photoUrls: [],
  videoUrls: [],
  documents: [],
  submissionAuthorization: DEFAULT_SUBMISSION_AUTHORIZATION,
};

export interface ListingValidationIssue {
  stepId: StepId;
  message: string;
}

export function getListingPricePayload(
  draft: Pick<ListingDraft, "price" | "priceType" | "priceMin" | "priceMax">,
) {
  const priceType = draft.priceType ?? "FIXED";
  return {
    priceType,
    price: priceType === "RANGE" ? (draft.priceMin ?? 1) : (draft.price ?? 1),
    priceMin: priceType === "RANGE" ? (draft.priceMin ?? null) : null,
    priceMax: priceType === "RANGE" ? (draft.priceMax ?? null) : null,
  };
}

export function getListingValidationIssues(
  draft: ListingDraft,
  options: { requireContact?: boolean; requireAuthorization?: boolean } = {},
): ListingValidationIssue[] {
  const description = [draft.description.trim(), draft.highlights.trim()]
    .filter(Boolean)
    .join("\n\n");
  const issues: ListingValidationIssue[] = [];
  if (!draft.city.trim()) issues.push({ stepId: "adresse", message: "Indiquez la ville." });
  if (!draft.commune.trim()) issues.push({ stepId: "adresse", message: "Indiquez la commune." });
  if (!draft.neighborhood.trim())
    issues.push({ stepId: "adresse", message: "Indiquez le quartier." });
  if (!draft.surfaceArea || draft.surfaceArea <= 0)
    issues.push({ stepId: "caracteristiques", message: "Indiquez une surface valide." });
  if (draft.photoUrls.length === 0)
    issues.push({ stepId: "photos", message: "Ajoutez au moins une photo." });
  if (draft.title.trim().length < 5)
    issues.push({
      stepId: "description",
      message: "Le titre doit contenir au moins 5 caracteres.",
    });
  if (description.length < 20)
    issues.push({
      stepId: "description",
      message: "La description doit contenir au moins 20 caracteres.",
    });
  if (draft.priceType === "RANGE") {
    if (!Number.isFinite(draft.priceMin) || !draft.priceMin || draft.priceMin <= 1 ||
        !Number.isFinite(draft.priceMax) || !draft.priceMax || draft.priceMax <= 1) {
      issues.push({ stepId: "prix", message: "Indiquez un prix minimum et un prix maximum valides." });
    } else if (draft.priceMax < draft.priceMin) {
      issues.push({ stepId: "prix", message: "Le prix maximum doit être supérieur ou égal au prix minimum." });
    }
  } else if (!Number.isFinite(draft.price) || !draft.price || draft.price <= 1) {
    issues.push({ stepId: "prix", message: "Indiquez un prix valide." });
  }
  if (options.requireContact) {
    if (!draft.contactPhone.trim())
      issues.push({ stepId: "contact", message: "Indiquez votre numéro de téléphone." });
    if (!draft.contactWhatsapp.trim())
      issues.push({ stepId: "contact", message: "Indiquez votre numéro WhatsApp." });
    if (!draft.contactEmail.trim())
      issues.push({ stepId: "contact", message: "Indiquez votre adresse e-mail." });
  }
  if (options.requireAuthorization) {
    const authorization = draft.submissionAuthorization;
    if (authorization.fullName.trim().length < 2) {
      issues.push({
        stepId: "autorisation",
        message: "Indiquez le nom complet du partenaire.",
      });
    }
    if (authorization.phone.trim().length < 7) {
      issues.push({
        stepId: "autorisation",
        message: "Indiquez un numéro de téléphone ou WhatsApp valide.",
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorization.email.trim())) {
      issues.push({
        stepId: "autorisation",
        message: "Indiquez une adresse e-mail valide.",
      });
    }
    if (authorization.marketingChannels.length === 0) {
      issues.push({
        stepId: "autorisation",
        message: "Choisissez au moins un canal de diffusion.",
      });
    }
    if (!authorization.declarationAccepted) {
      issues.push({
        stepId: "autorisation",
        message: "Acceptez la déclaration et l'autorisation pour continuer.",
      });
    }
  }
  return issues;
}

export const ENERGY_COLORS: Record<EnergyClass, string> = {
  A: "#2f9e44",
  B: "#66a80f",
  C: "#a9c520",
  D: "#f2c31c",
  E: "#f08c00",
  F: "#e8590c",
  G: "#e30613",
};

export const AMENITIES = [
  "Garage",
  "Parking",
  "Jardin",
  "Terrasse",
  "Balcon",
  "Piscine",
  "Ascenseur",
  "Climatisation",
  "Chauffage",
];

export type CharacteristicField = "surfaceArea" | "bedrooms" | "bathrooms" | "yearBuilt";

export interface PropertyCharacteristics {
  fields: CharacteristicField[];
  labels?: Partial<Record<CharacteristicField, string>>;
  amenities: string[];
  hasEnergyReport: boolean;
}

const RESIDENTIAL_AMENITIES = [
  "Garage",
  "Parking",
  "Jardin",
  "Terrasse",
  "Balcon",
  "Piscine",
  "Ascenseur",
  "Climatisation",
  "Chauffage",
];

export const PROPERTY_CHARACTERISTICS: Record<string, PropertyCharacteristics> = {
  appartement: {
    fields: ["surfaceArea", "bedrooms", "bathrooms", "yearBuilt"],
    amenities: [
      "Garage",
      "Parking",
      "Terrasse",
      "Balcon",
      "Ascenseur",
      "Climatisation",
      "Chauffage",
    ],
    hasEnergyReport: true,
  },
  maison: {
    fields: ["surfaceArea", "bedrooms", "bathrooms", "yearBuilt"],
    amenities: RESIDENTIAL_AMENITIES.filter((amenity) => amenity !== "Ascenseur"),
    hasEnergyReport: true,
  },
  villa: {
    fields: ["surfaceArea", "bedrooms", "bathrooms", "yearBuilt"],
    amenities: RESIDENTIAL_AMENITIES.filter((amenity) => amenity !== "Ascenseur"),
    hasEnergyReport: true,
  },
  studio: {
    fields: ["surfaceArea", "bathrooms", "yearBuilt"],
    amenities: ["Parking", "Terrasse", "Balcon", "Ascenseur", "Climatisation", "Chauffage"],
    hasEnergyReport: true,
  },
  terrain: {
    fields: ["surfaceArea"],
    labels: { surfaceArea: "Surface du terrain" },
    amenities: ["Acces routier", "Eau", "Electricite", "Cloture"],
    hasEnergyReport: false,
  },
  local: {
    fields: ["surfaceArea", "bathrooms", "yearBuilt"],
    labels: { surfaceArea: "Surface commerciale", bathrooms: "Sanitaires" },
    amenities: ["Parking", "Vitrine", "Reserve", "Acces livraison", "Climatisation", "Securite"],
    hasEnergyReport: true,
  },
  bureau: {
    fields: ["surfaceArea", "bathrooms", "yearBuilt"],
    labels: { surfaceArea: "Surface de bureaux", bathrooms: "Sanitaires" },
    amenities: [
      "Parking",
      "Ascenseur",
      "Climatisation",
      "Chauffage",
      "Fibre optique",
      "Salle de reunion",
      "Securite",
    ],
    hasEnergyReport: true,
  },
  immeuble: {
    fields: ["surfaceArea", "yearBuilt"],
    labels: { surfaceArea: "Surface totale" },
    amenities: [
      "Garage",
      "Parking",
      "Ascenseur",
      "Climatisation",
      "Chauffage",
      "Groupe electrogene",
      "Securite",
    ],
    hasEnergyReport: true,
  },
  parking: {
    fields: ["surfaceArea"],
    labels: { surfaceArea: "Surface du parking" },
    amenities: ["Couvert", "Securise", "Acces 24h/24", "Videosurveillance"],
    hasEnergyReport: false,
  },
};

export function getPropertyCharacteristics(propertyType: string): PropertyCharacteristics {
  return PROPERTY_CHARACTERISTICS[propertyType] ?? PROPERTY_CHARACTERISTICS["appartement"]!;
}

export function sanitizePropertyCharacteristics(draft: ListingDraft) {
  const configuration = getPropertyCharacteristics(draft.propertyType);
  const hasField = (field: CharacteristicField) => configuration.fields.includes(field);

  return {
    surfaceArea: hasField("surfaceArea") ? draft.surfaceArea : undefined,
    bedrooms: hasField("bedrooms") ? draft.bedrooms : undefined,
    bathrooms: hasField("bathrooms") ? draft.bathrooms : undefined,
    yearBuilt: hasField("yearBuilt") ? draft.yearBuilt : undefined,
    amenities: draft.amenities.filter((amenity) => configuration.amenities.includes(amenity)),
  };
}
