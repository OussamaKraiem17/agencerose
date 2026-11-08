import placeholderImage from "@/assets/hero.jpg";
import type { PropertyPricing } from "@/lib/format";
import {
  AuthSessionState,
  isDefinitiveAuthFailure,
  isRefreshRotationConflict,
  resolveApiUrl,
  takeLegacyRefreshToken,
} from "@/lib/auth-session";

export const apiUrl = resolveApiUrl(
  import.meta.env["VITE_API_URL"],
  typeof window === "undefined" ? undefined : window.location,
);

export type SiteLanguage = "fr" | "en";
const SITE_LANGUAGE_KEY = "agence-rose:language";

export function getSiteLanguage(): SiteLanguage {
  if (typeof window === "undefined") return "fr";
  return window.localStorage.getItem(SITE_LANGUAGE_KEY) === "en" ? "en" : "fr";
}

export function setSiteLanguage(language: SiteLanguage) {
  if (typeof window !== "undefined") window.localStorage.setItem(SITE_LANGUAGE_KEY, language);
}

export type PropertyType =
  | "Appartement"
  | "Maison"
  | "Villa"
  | "Studio"
  | "Terrain"
  | "Bureau"
  | "Local commercial"
  | "Autre";

export type Transaction = "vente" | "location" | "Neuf" | "Commercial";

export interface Property extends PropertyPricing {
  id: string;
  reference: string;
  title: string;
  transaction: Transaction;
  type: PropertyType;
  price: number | null;
  surface: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  city: string;
  district: string;
  postalCode: string;
  address: string;
  lat: number;
  lng: number;
  energy: "A" | "B" | "C" | "D" | "E" | "F" | "G";
  images: string[];
  amenities: string[];
  agencyId: string;
  verified: boolean;
  isNew: boolean;
  publishedAt: string;
  description: string;
  currency: "USD" | "CDF";
  propertyTypeValue?: SearchPropertiesParams["type"];
  transactionTypeValue?: SearchPropertiesParams["transactionType"];
  pricePeriod?: string | null;
  negotiable?: boolean | null;
  virtualTour?: boolean | null;
  availableImmediately?: boolean | null;
  hidePrice?: boolean | null;
  gesClass?: Property["energy"] | null;
  landArea?: number | null;
  province?: string | null;
  commune?: string | null;
  neighborhood?: string | null;
  avenue?: string | null;
  landmark?: string | null;
  exactLocationConsent?: boolean | null;
  agentId?: string | null;
  lotId?: string | null;
  qualityScore?: number | null;
  duplicateOfId?: string | null;
  withdrawnAt?: string | null;
  withdrawalReason?: string | null;
  status?: string | null;
  yearBuilt?: number | null;
  condition?: string | null;
  agency?: {
    id: string;
    name: string;
    address?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    publicPhone?: string | null;
    publicEmail?: string | null;
    websiteUrl?: string | null;
    verificationStatus?: string;
    partnershipStatus?: string;
    listingsCount?: number;
  } | null;
  agent?: {
    id: string;
    userId?: string;
    photoUrl?: string | null;
    verificationStatus?: string;
    name: string;
    phone?: string | null;
    email?: string | null;
  } | null;
}

export interface SearchPropertiesParams {
  language?: "fr" | "en";
  page?: number;
  limit?: number;
  query?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minSurfaceArea?: number;
  maxSurfaceArea?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  isVerified?: boolean;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  boundsNorth?: number;
  boundsSouth?: number;
  boundsEast?: number;
  boundsWest?: number;
  sortBy?: "price" | "createdAt" | "surfaceArea";
  sortOrder?: "asc" | "desc";
  transactionType?:
    "SALE" | "RENTAL_LONG" | "RENTAL_SHORT" | "NEW_DEVELOPMENT" | "COMMERCIAL" | "INVESTMENT";
  type?: "APARTMENT" | "HOUSE" | "VILLA" | "LAND" | "OFFICE" | "COMMERCIAL" | "LOT" | "OTHER";
  transactionTypes?: Array<NonNullable<SearchPropertiesParams["transactionType"]>>;
  types?: Array<NonNullable<SearchPropertiesParams["type"]>>;
}

export interface SearchPropertiesResult {
  items: Property[];
  total: number;
  page: number;
  limit: number;
  clustered: boolean;
}

const transactionMap: Record<string, Transaction> = {
  SALE: "vente",
  RENTAL_LONG: "location",
  RENTAL_SHORT: "location",
  NEW_DEVELOPMENT: "Neuf",
  COMMERCIAL: "vente",
  INVESTMENT: "vente",
};

const typeMap: Record<string, PropertyType> = {
  APARTMENT: "Appartement",
  HOUSE: "Maison",
  VILLA: "Villa",
  LAND: "Terrain",
  OFFICE: "Bureau",
  COMMERCIAL: "Local commercial",
  LOT: "Terrain",
  OTHER: "Autre",
};

type RawProperty = PropertyPricing & {
  id: string;
  reference?: string;
  title?: string;
  transactionType?: string;
  type?: string;
  price?: number | string | null;
  surfaceArea?: number | string | null;
  landArea?: number | string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  address?: string;
  avenue?: string;
  landmark?: string;
  commune?: string;
  neighborhood?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  energy?: Property["energy"];
  energyClass?: Property["energy"] | null;
  media?: Array<{ type?: string; url?: string }>;
  amenities?: string[];
  agencyId?: string;
  isVerified?: boolean;
  publishedAt?: string | null;
  createdAt?: string;
  description?: string;
  buildingName?: string | null;
  currency?: string;
  pricePeriod?: string | null;
  negotiable?: boolean | null;
  virtualTour?: boolean | null;
  availableImmediately?: boolean | null;
  hidePrice?: boolean | null;
  gesClass?: Property["energy"] | null;
  exactLocationConsent?: boolean | null;
  agentId?: string | null;
  lotId?: string | null;
  qualityScore?: number | null;
  duplicateOfId?: string | null;
  withdrawnAt?: string | null;
  withdrawalReason?: string | null;
  status?: string | null;
  yearBuilt?: number | null;
  condition?: string | null;
  agency?: {
    id: string;
    name: string;
    address?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    publicPhone?: string | null;
    publicEmail?: string | null;
    websiteUrl?: string | null;
    verificationStatus?: string;
    partnershipStatus?: string;
    _count?: { properties?: number };
  } | null;
  agent?: {
    id: string;
    photoUrl?: string | null;
    verificationStatus?: string;
    user?: {
      id?: string;
      firstName?: string;
      lastName?: string;
      phone?: string | null;
      email?: string | null;
    };
  } | null;
};

function normalizeAddress(raw: RawProperty) {
  const parts = [
    raw.address,
    raw.avenue,
    raw.landmark,
    raw.commune,
    raw.neighborhood,
    raw.city,
    raw.province,
  ].filter(Boolean);
  return parts.join(" • ") || "Adresse indisponible";
}

export function normalizeProperty(raw: RawProperty): Property {
  const price = raw.hidePrice || raw.price == null ? null : Number(raw.price);
  const surface =
    raw.surfaceArea != null
      ? Number(raw.surfaceArea)
      : raw.landArea != null
        ? Number(raw.landArea)
        : 0;
  const bedrooms = raw.bedrooms ?? 0;
  const bathrooms = raw.bathrooms ?? 0;
  const rooms = bedrooms || bathrooms || 1;
  const images = Array.isArray(raw.media)
    ? raw.media.filter((item) => item.type === "PHOTO" && item.url).map((item) => item.url!)
    : [];
  const agency = raw.agency
    ? {
        id: raw.agency.id,
        name: raw.agency.name,
        address: raw.agency.address,
        description: raw.agency.description,
        logoUrl: raw.agency.logoUrl,
        publicPhone: raw.agency.publicPhone,
        publicEmail: raw.agency.publicEmail,
        websiteUrl: raw.agency.websiteUrl,
        verificationStatus: raw.agency.verificationStatus,
        partnershipStatus: raw.agency.partnershipStatus,
        listingsCount: Number(raw.agency._count?.properties ?? 0),
      }
    : null;
  const agent = raw.agent
    ? {
        id: raw.agent.id,
        userId: raw.agent.user?.id,
        photoUrl: raw.agent.photoUrl,
        verificationStatus: raw.agent.verificationStatus,
        name: [raw.agent.user?.firstName, raw.agent.user?.lastName].filter(Boolean).join(" "),
        phone: raw.agent.user?.phone,
        email: raw.agent.user?.email,
      }
    : null;

  return {
    id: raw.id,
    reference: raw.reference ?? raw.id,
    title: raw.title ?? "Bien immobilier",
    transaction: raw.transactionType ? (transactionMap[raw.transactionType] ?? "vente") : "vente",
    type: raw.type ? (typeMap[raw.type] ?? "Autre") : "Autre",
    price,
    priceType: raw.priceType ?? "FIXED",
    priceMin: raw.hidePrice || raw.priceMin == null ? null : Number(raw.priceMin),
    priceMax: raw.hidePrice || raw.priceMax == null ? null : Number(raw.priceMax),
    surface,
    rooms,
    bedrooms,
    bathrooms,
    city: raw.city ?? raw.province ?? "Ville inconnue",
    district: raw.commune || raw.neighborhood || raw.province || raw.city || "Quartier inconnu",
    postalCode: raw.postalCode ?? "",
    address: normalizeAddress(raw),
    lat: raw.latitude != null ? Number(raw.latitude) : 0,
    lng: raw.longitude != null ? Number(raw.longitude) : 0,
    energy: raw.energyClass ?? raw.energy ?? "D",
    images: images.length > 0 ? images : [placeholderImage],
    amenities: Array.isArray(raw.amenities) ? raw.amenities : [],
    agencyId: raw.agencyId ?? "unknown",
    verified: Boolean(raw.isVerified),
    isNew: Boolean(
      raw.publishedAt &&
      new Date(raw.publishedAt) > new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    ),
    publishedAt: raw.publishedAt ?? raw.createdAt ?? new Date().toISOString(),
    description: raw.description ?? "Description indisponible",
    currency: raw.currency === "CDF" ? "CDF" : "USD",
    propertyTypeValue: raw.type as SearchPropertiesParams["type"] | undefined,
    transactionTypeValue: raw.transactionType as
      SearchPropertiesParams["transactionType"] | undefined,
    pricePeriod: raw.pricePeriod,
    negotiable: raw.negotiable,
    virtualTour: raw.virtualTour,
    availableImmediately: raw.availableImmediately,
    hidePrice: raw.hidePrice,
    gesClass: raw.gesClass,
    landArea: raw.landArea != null ? Number(raw.landArea) : null,
    province: raw.province,
    commune: raw.commune,
    neighborhood: raw.neighborhood,
    avenue: raw.avenue,
    landmark: raw.landmark,
    exactLocationConsent: raw.exactLocationConsent,
    agentId: raw.agent?.id ?? raw.agentId,
    lotId: raw.lotId,
    qualityScore: raw.qualityScore,
    duplicateOfId: raw.duplicateOfId,
    withdrawnAt: raw.withdrawnAt,
    withdrawalReason: raw.withdrawalReason,
    status: raw.status,
    yearBuilt: raw.yearBuilt,
    condition: raw.condition,
    agency,
    agent,
  };
}

export async function searchProperties(
  params: SearchPropertiesParams = {},
): Promise<SearchPropertiesResult> {
  const url = new URL(`${apiUrl}/properties`);

  const queryParams = { language: getSiteLanguage(), ...params };
  Object.entries(queryParams).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, String(item)));
      return;
    }

    url.searchParams.set(key, String(value));
  });

  const response = await apiFetch(url.toString(), {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  const json = await response.json();

  return {
    ...json,
    items: Array.isArray(json.items) ? json.items.map(normalizeProperty) : [],
  };
}

/** Fetch the public detail payload in the requested language. */
export async function getPublicPropertyById(
  propertyId: string,
  language: SiteLanguage = getSiteLanguage(),
): Promise<Property> {
  const url = new URL(`${apiUrl}/properties/${encodeURIComponent(propertyId)}`);
  url.searchParams.set("language", language);
  const response = await apiFetch(url.toString(), {
    headers: { Accept: "application/json" },
  });
  return normalizeProperty(await parseApiResponse<RawProperty>(response));
}

export type EstimationRequestDetails = {
  propertyType: string;
  transactionType: string;
  address: string;
  city: string;
  commune?: string;
  neighborhood?: string;
  surfaceArea: number;
  landArea?: number;
  bedrooms?: number;
  bathrooms?: number;
  rooms?: number;
  yearBuilt?: number;
  condition: string;
  occupancy: string;
  amenities: string[];
  description?: string;
  desiredPrice?: number;
  currency: "USD" | "CDF";
};

export function submitEstimationRequest(payload: {
  fullName: string;
  email: string;
  phone: string;
  details: EstimationRequestDetails;
  images?: File[];
}) {
  const form = new FormData();
  form.append("fullName", payload.fullName);
  form.append("email", payload.email);
  form.append("phone", payload.phone);
  form.append("details", JSON.stringify(payload.details));
  for (const image of (payload.images ?? []).slice(0, 5)) form.append("images", image);
  return apiFetch(`${apiUrl}/estimation-requests`, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: form,
  }).then((response) => parseApiResponse<{ id: string; status: string }>(response));
}

const LEGACY_ACCESS_TOKEN_KEY = "immo-rose:accessToken";
const LEGACY_REFRESH_TOKEN_KEY = "immo-rose:refreshToken";
const authSession = new AuthSessionState();

export type AuthTokens = {
  accessToken: string;
};

function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  return fetch(input, { ...init, credentials: "include" });
}

function migrateLegacyRefreshToken() {
  if (typeof window === "undefined") return null;
  return takeLegacyRefreshToken(
    window.localStorage,
    LEGACY_ACCESS_TOKEN_KEY,
    LEGACY_REFRESH_TOKEN_KEY,
  );
}

export function getAccessToken() {
  return typeof window === "undefined" ? null : authSession.getAccessToken();
}

export function setAuthSession(tokens: AuthTokens) {
  if (typeof window === "undefined") return;
  authSession.setAccessToken(tokens.accessToken);
  window.localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  authSession.clear();
  window.localStorage.removeItem(LEGACY_ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_REFRESH_TOKEN_KEY);
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  if (
    !response ||
    typeof response !== "object" ||
    !response.headers ||
    typeof response.headers.get !== "function" ||
    typeof response.text !== "function"
  ) {
    throw new Error("API returned an invalid response");
  }
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();

  let payload: unknown;
  if (contentType.includes("application/json")) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  } else {
    payload = text;
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? payload.message
        : payload || response.statusText;
    throw new ApiError(String(message), response.status, payload);
  }

  return payload as T;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function refreshAuthSession() {
  return authSession.runRefresh(async () => {
    const legacyRefreshToken = migrateLegacyRefreshToken();
    const refreshRequest = () =>
      apiFetch(`${apiUrl}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(legacyRefreshToken ? { refreshToken: legacyRefreshToken } : {}),
      });

    let response = await refreshRequest();
    if (response.status === 401) {
      const payload = await response
        .clone()
        .json()
        .catch(() => null);

      if (isRefreshRotationConflict(response.status, payload)) {
        await new Promise((resolve) => window.setTimeout(resolve, 300));
        response = await refreshRequest();
      }
    }

    try {
      const tokens = await parseApiResponse<AuthTokens>(response);
      setAuthSession(tokens);
      return tokens.accessToken;
    } catch (error) {
      if (isDefinitiveAuthFailure(error)) {
        clearAuthSession();
      }
      throw error;
    }
  });
}

/*
 * All authenticated requests share the in-memory access token. A single
 * refresh promise prevents a burst of 401 responses from rotating the cookie
 * more than once within the same browser context.
 */
export async function authFetch<T>(
  input: RequestInfo,
  init: RequestInit = {},
  allowRefresh = true,
) {
  const currentAccessToken = getAccessToken();
  const headers = new Headers(init.headers ?? {});

  if (currentAccessToken) {
    headers.set("Authorization", `Bearer ${currentAccessToken}`);
  }

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const response = await apiFetch(input, { ...init, headers });
  if (response.status === 401 && allowRefresh) {
    await refreshAuthSession();
    return authFetch<T>(input, init, false);
  }

  if (response.status === 401) clearAuthSession();
  return parseApiResponse<T>(response);
}

export async function loginUser(dto: { email: string; password: string }) {
  const response = await apiFetch(`${apiUrl}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(dto),
  });

  const data = await parseApiResponse<AuthTokens>(response);
  setAuthSession(data);
  return data;
}

export async function registerUser(dto: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) {
  const response = await apiFetch(`${apiUrl}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(dto),
  });

  return parseApiResponse<{
    id: string;
    email: string;
    status: "PENDING_VERIFICATION" | "ACTIVE";
    verificationRequired: boolean;
    verificationExpiresAt: string | null;
  }>(response);
}

export async function verifyEmail(dto: { email: string; code: string }) {
  const response = await apiFetch(`${apiUrl}/auth/verify-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(dto),
  });

  return parseApiResponse<{ verified: true; emailVerifiedAt: string }>(response);
}

export async function resendEmailVerification(email: string) {
  const response = await apiFetch(`${apiUrl}/auth/resend-verification`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ email }),
  });

  return parseApiResponse<{ sent: true; verificationExpiresAt: string }>(response);
}

export type CurrentUser = {
  id: string;
  email?: string | null;
  phone?: string | null;
  birthday?: string | null;
  whatsapp?: string | null;
  firstName: string;
  lastName: string;
  status?: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION" | "DELETED";
  preferredLanguage: string;
  preferredCurrency: "USD" | "CDF";
  consentMarketing: boolean;
  consentWhatsapp: boolean;
  roles: string[];
  isInternal?: boolean;
  internalRole?: "MANAGER" | "MODERATOR" | "FINANCE" | "ADMIN" | "SUPER_ADMIN" | null;
  agentProfile?: {
    id: string;
    agencyId?: string | null;
    photoUrl?: string | null;
    verificationStatus: string;
    agency?: { id: string; name: string; partnershipStatus: string } | null;
  } | null;
  ownerProfile?: {
    id: string;
    verificationStatus: string;
    properties?: Array<{ id: string }>;
  } | null;
};

export async function getCurrentUser() {
  return authFetch<CurrentUser>(`${apiUrl}/users/me`);
}

export type PromoterRequestPayload = {
  companyName: string;
  legalRepresentative: string;
  registrationNumber: string;
  taxNumber?: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  website?: string;
  activityDescription: string;
};

export async function submitPromoterRequest(payload: PromoterRequestPayload) {
  return authFetch<{
    id: string;
    verificationStatus: "PENDING" | "VERIFIED" | "REJECTED" | "UNVERIFIED";
    companyName: string;
  }>(`${apiUrl}/users/me/promoter-request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type CommissionnaireRequestPayload = {
  organizationName?: string;
  phone: string;
  email: string;
  city: string;
  zones: string;
  experience: string;
  website?: string;
  motivation: string;
  termsAccepted: boolean;
};

export async function submitCommissionnaireRequest(payload: CommissionnaireRequestPayload) {
  return authFetch<{ id: string; verificationStatus: string }>(
    `${apiUrl}/users/me/commissionnaire-request`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
}

export type AdminCommissionnaireRequest = {
  id: string;
  userId: string;
  organizationName?: string | null;
  phone: string;
  email: string;
  city: string;
  zones: string;
  experience: string;
  website?: string | null;
  motivation: string;
  termsAccepted: boolean;
  verificationStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
  };
};

export function getAdminCommissionnaireRequests(status = "PENDING") {
  const url = new URL(`${apiUrl}/admin/commissionnaire-requests`);
  if (status && status !== "Tous") url.searchParams.set("status", status);
  return authFetch<AdminCommissionnaireRequest[]>(url.toString());
}

export function approveAdminCommissionnaireRequest(userId: string) {
  return authFetch(`${apiUrl}/admin/commissionnaire-requests/${userId}/approve`, {
    method: "POST",
  });
}

export function rejectAdminCommissionnaireRequest(userId: string) {
  return authFetch(`${apiUrl}/admin/commissionnaire-requests/${userId}/reject`, {
    method: "POST",
  });
}

export type AgencyRequestPayload = {
  name: string;
  rccm: string;
  address: string;
  publicPhone: string;
  publicEmail: string;
  description: string;
  zones: string[];
  websiteUrl?: string;
};

export function submitAgencyRequest(payload: AgencyRequestPayload) {
  return authFetch<{ id: string; name: string; partnershipStatus: "PENDING" }>(
    `${apiUrl}/agencies/partnership-requests`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
}

export type AgencyContext = {
  agency: {
    id: string;
    name: string;
    slug: string;
    rccm?: string | null;
    address?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    publicPhone?: string | null;
    publicEmail?: string | null;
    websiteUrl?: string | null;
    zones: string[];
    verificationStatus: string;
    partnershipStatus: string;
  };
  member: {
    id: string;
    userId: string;
    name: string;
    email?: string | null;
    phone?: string | null;
    role: string;
    verificationStatus: string;
  };
  permissions: string[];
  subscription: {
    id: string;
    plan: string;
    status: string;
    startDate: string;
    endDate?: string | null;
    renewalDate?: string | null;
  } | null;
  quotas: {
    listings: { used: number; limit: number };
    members: { used: number; limit: number };
    monthlyLeads: { used: number; limit: number };
  };
};

export function getAgencyContext() {
  return authFetch<AgencyContext>(`${apiUrl}/agencies/me/context`);
}

export function getMyAgency() {
  return authFetch<AgencyContext["agency"]>(`${apiUrl}/agencies/me`);
}

export function updateMyAgency(payload: Partial<AgencyContext["agency"]>) {
  return authFetch<AgencyContext["agency"]>(`${apiUrl}/agencies/me`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type AgencyLocation = {
  id: string;
  agencyId: string;
  label: string;
  address: string;
  phone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  exactLocationConsent?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AgencyLocationPayload = Pick<AgencyLocation, "label" | "address"> & {
  phone?: string;
  latitude?: number;
  longitude?: number;
};

export function getAgencyLocations() {
  return authFetch<AgencyLocation[]>(`${apiUrl}/agencies/me/locations`);
}

export function createAgencyLocation(payload: AgencyLocationPayload) {
  return authFetch<AgencyLocation>(`${apiUrl}/agencies/me/locations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateAgencyLocation(id: string, payload: AgencyLocationPayload) {
  return authFetch<AgencyLocation>(`${apiUrl}/agencies/me/locations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteAgencyLocation(id: string) {
  return authFetch<{ success: boolean }>(`${apiUrl}/agencies/me/locations/${id}`, {
    method: "DELETE",
  });
}

export function updateAgencyLogo(logoUrl: string) {
  return authFetch<AgencyContext["agency"]>(`${apiUrl}/agencies/me/logo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ logoUrl }),
  });
}

export async function uploadAgencyLogo(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return authFetch<AgencyContext["agency"]>(`${apiUrl}/agencies/me/logo/upload`, {
    method: "POST",
    body: formData,
  });
}

export function deleteAgencyLogo() {
  return authFetch<AgencyContext["agency"]>(`${apiUrl}/agencies/me/logo`, { method: "DELETE" });
}

export async function uploadAgentPhoto(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return authFetch<{ id: string; photoUrl: string }>(`${apiUrl}/users/me/photo`, {
    method: "POST",
    body: formData,
  });
}

export function deleteAgentPhoto() {
  return authFetch<{ id: string; photoUrl: string | null }>(`${apiUrl}/users/me/photo`, {
    method: "DELETE",
  });
}

export type AgencyDashboard = {
  period: string;
  kpis: {
    activeListings: number;
    leads: number;
    conversionRate: number;
    quotas: AgencyContext["quotas"];
  };
  recentLeads: Array<{
    id: string;
    fullName?: string | null;
    email?: string | null;
    phone?: string | null;
    createdAt: string;
    property?: { id: string; reference: string; title: string } | null;
    agent?: { user: { firstName: string; lastName: string } } | null;
  }>;
  todayAppointments: Array<{
    id: string;
    requestedSlot: string;
    confirmedSlot?: string | null;
    status: string;
    notes?: string | null;
    property: { id: string; reference: string; title: string };
    agent?: { user: { firstName: string; lastName: string } } | null;
    client: { firstName: string; lastName: string };
  }>;
  lowQualityProperties: AgencyProperty[];
};

export type AgencyMember = {
  id: string;
  role: "ADMIN" | "MANAGER" | "AGENT";
  status: "ACTIVE" | "SUSPENDED";
  joinedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
    status: string;
  };
};

export type AgencyInvitation = {
  id: string;
  email: string;
  role: AgencyMember["role"];
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  expiresAt: string;
  createdAt: string;
};

export type AgencyInvitationDetails = {
  email: string;
  role: AgencyMember["role"];
  expiresAt: string;
  agency: { id: string; name: string; logoUrl?: string | null };
};

export type AgencyProperty = PropertyPricing & {
  id: string;
  reference: string;
  title: string;
  status: string;
  price: number | string;
  currency: "USD" | "CDF";
  commune?: string | null;
  city?: string | null;
  qualityScore?: number | null;
  duplicateOfId?: string | null;
  updatedAt: string;
  media?: Array<{ id: string; type: string; url: string; order: number }>;
  agent?: { user: { firstName: string; lastName: string } } | null;
  _count?: { favorites?: number; leads?: number };
};

export type AgencyModerationEntry = {
  id: string;
  fromStatus?: string | null;
  toStatus: string;
  reason?: string | null;
  changedAt: string;
  property: { id: string; reference: string; title: string };
};

export function getAgencyDashboard(period = "30d") {
  return authFetch<AgencyDashboard>(
    `${apiUrl}/agencies/me/dashboard?period=${encodeURIComponent(period)}`,
  );
}

export type AgencyLead = {
  id: string;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  source: string;
  status: "NEW" | "CONTACTED" | "FOLLOW_UP" | "CONVERTED" | "LOST";
  score?: number | null;
  createdAt: string;
  property?: {
    id: string;
    reference: string;
    title: string;
    price?: number | string;
    currency?: string;
  } | null;
  agent?: {
    id: string;
    user: { firstName: string; lastName: string; email?: string | null; phone?: string | null };
  } | null;
};

export type AgencyContact = {
  id: string;
  type: "CLIENT" | "OWNER";
  fullName: string;
  email?: string | null;
  phone?: string | null;
  notes?: string | null;
  archivedAt?: string | null;
  company?: string | null;
  role?: string | null;
  nationality?: string | null;
  language?: string | null;
  budgetMin?: number | string | null;
  budgetMax?: number | string | null;
  currency?: "USD" | "CDF" | null;
  interest?: string | null;
  preferredCommunes?: string[];
  relationshipStrength?: string | null;
  privateNotes?: string | null;
  externalId?: string | null;
  clientType?: string | null;
  familySize?: number | null;
  importantThings?: string | null;
  requirementTransactionType?: string | null;
  propertyTypeNeeded?: string | null;
  urgency?: string | null;
  preferredLocation?: string | null;
  bedroomsNeeded?: string | null;
  bathroomsNeeded?: string | null;
  furnishedPreference?: string | null;
  generatorPreference?: string | null;
  parkingPreference?: string | null;
  otherRequirements?: string | null;
  leadSource?: string | null;
  priority?: string | null;
  salesStage?: string | null;
  decisionMaker?: boolean | null;
  nextFollowUpAt?: string | null;
  preferredContact?: string | null;
  createdAt: string;
  updatedAt: string;
};

export function getAgencyLeads(
  params: { status?: string; agentId?: string; page?: number; limit?: number } = {},
) {
  const url = new URL(`${apiUrl}/crm/leads`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });
  return authFetch<{ items: AgencyLead[]; total: number; page: number; limit: number }>(
    url.toString(),
  );
}

export function getAgencyContacts(
  params: { type?: AgencyContact["type"]; query?: string; page?: number; limit?: number } = {},
) {
  const url = new URL(`${apiUrl}/crm/contacts`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return authFetch<{ items: AgencyContact[]; total: number; page: number; limit: number }>(
    url.toString(),
  );
}

export function createAgencyContact(
  payload: Record<string, unknown> & {
    type: AgencyContact["type"];
    fullName: string;
  },
) {
  return authFetch<AgencyContact>(`${apiUrl}/crm/contacts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type InternalCrmClient = {
  id: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  birthday?: string | null;
  nationality?: string | null;
  company?: string | null;
  role?: string | null;
  clientType?: string | null;
  familySize?: number | null;
  importantThings?: string | null;
  requirementTransactionType?: string | null;
  propertyTypeNeeded?: string | null;
  urgency?: string | null;
  preferredLocation?: string | null;
  preferredLatitude?: number | null;
  preferredLongitude?: number | null;
  preferredRadiusKm?: number | null;
  budgetMin?: number | string | null;
  budgetMax?: number | string | null;
  currency: "USD" | "CDF";
  bedroomsNeeded?: number | null;
  bathroomsNeeded?: number | null;
  furnishedPreference?: string | null;
  generatorPreference?: string | null;
  parkingPreference?: string | null;
  leadSource?: string | null;
  priority?: string | null;
  salesStage?: string | null;
  decisionMaker: boolean;
  nextFollowUpAt?: string | null;
  preferredContact?: string | null;
  notes?: string | null;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateInternalCrmClientPayload = Omit<
  InternalCrmClient,
  "id" | "createdAt" | "updatedAt" | "decisionMaker"
> & { fullName: string; decisionMaker?: boolean };

export function getInternalCrmClients(
  params: { query?: string; page?: number; limit?: number } = {},
) {
  const url = new URL(`${apiUrl}/crm/internal/clients`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return authFetch<{ items: InternalCrmClient[]; total: number; page: number; limit: number }>(
    url.toString(),
  );
}

export type AdminCrmClient = InternalCrmClient & {
  createdById: string;
  createdBy?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    internalRole?: string | null;
  } | null;
};

export function getAdminCrmClients(
  params: {
    q?: string;
    status?: "ALL" | "ACTIVE" | "ARCHIVED";
    page?: number;
    limit?: number;
  } = {},
) {
  const url = new URL(`${apiUrl}/admin/crm-clients`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return authFetch<{
    items: AdminCrmClient[];
    total: number;
    page: number;
    limit: number;
    counts: { all: number; active: number; archived: number };
  }>(url.toString());
}

export function createInternalCrmClient(payload: CreateInternalCrmClientPayload) {
  return authFetch<InternalCrmClient>(`${apiUrl}/crm/internal/clients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateInternalCrmClient(
  id: string,
  payload: Partial<CreateInternalCrmClientPayload>,
) {
  return authFetch<InternalCrmClient>(`${apiUrl}/crm/internal/clients/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function archiveInternalCrmClient(id: string) {
  return authFetch<{ id: string; archived: boolean }>(
    `${apiUrl}/crm/internal/clients/${id}/archive`,
    { method: "POST" },
  );
}

export function getArchivedInternalCrmClients(query?: string) {
  const url = new URL(`${apiUrl}/crm/internal/clients-archived`);
  if (query?.trim()) url.searchParams.set("query", query.trim());
  return authFetch<{ items: InternalCrmClient[]; total: number }>(url.toString());
}

export function restoreInternalCrmClient(id: string) {
  return authFetch<InternalCrmClient>(`${apiUrl}/crm/internal/clients/${id}/restore`, {
    method: "POST",
  });
}

export function deleteInternalCrmClient(id: string) {
  return authFetch<{ id: string; deleted: boolean }>(`${apiUrl}/crm/internal/clients/${id}`, {
    method: "DELETE",
  });
}

export type ArchivedCrmProperty = PropertyPricing & {
  id: string;
  reference: string;
  title: string;
  type: string;
  transactionType: string;
  status: "ARCHIVED";
  price: number | string;
  currency: "USD" | "CDF";
  city?: string | null;
  commune?: string | null;
  province?: string | null;
  withdrawnAt?: string | null;
  withdrawalReason?: string | null;
  updatedAt: string;
  media: Array<{ id: string; url: string }>;
  owner?: {
    user: { firstName: string; lastName: string; email?: string | null; phone?: string | null };
  } | null;
  agency?: { id: string; name: string } | null;
  agent?: { user: { firstName: string; lastName: string } } | null;
  statusHistory: Array<{
    id: string;
    fromStatus?: string | null;
    reason?: string | null;
    changedAt: string;
  }>;
};

export function getArchivedCrmProperties() {
  return authFetch<{ items: ArchivedCrmProperty[]; total: number }>(
    `${apiUrl}/crm/internal/properties-archived`,
  );
}

export function restoreArchivedCrmProperty(id: string) {
  return authFetch<{ id: string; status: string }>(
    `${apiUrl}/crm/internal/properties/${id}/restore`,
    { method: "POST" },
  );
}

export type InternalCrmOwnerProperty = PropertyPricing & {
  id: string;
  reference: string;
  title: string;
  type: string;
  transactionType: string;
  status: string;
  price: number | string;
  currency: "USD" | "CDF";
  city?: string | null;
  commune?: string | null;
  province?: string | null;
  media: Array<{ id: string; url: string }>;
};

export type InternalCrmOwner = {
  id: string;
  userId: string;
  verificationStatus: string;
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
    status: string;
    createdAt: string;
  };
  properties: InternalCrmOwnerProperty[];
};

export type CreateInternalCrmOwnerPayload = {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  password: string;
  propertyIds: string[];
};

export type InternalCrmAvailableProperty = Omit<InternalCrmOwnerProperty, never>;

export function getInternalCrmOwners() {
  return authFetch<{ items: InternalCrmOwner[]; total: number }>(`${apiUrl}/crm/internal/owners`);
}

export function getAvailableOwnerProperties() {
  return authFetch<{ items: InternalCrmAvailableProperty[]; total: number }>(
    `${apiUrl}/crm/internal/owners/available-properties`,
  );
}

export function createInternalCrmOwner(payload: CreateInternalCrmOwnerPayload) {
  return authFetch<InternalCrmOwner>(`${apiUrl}/crm/internal/owners`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type MatchingProperty = PropertyPricing & {
  id: string;
  reference: string;
  title: string;
  type: string;
  transactionType: string;
  status: string;
  price: number | string;
  currency: "USD" | "CDF";
  surfaceArea?: number | string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  amenities: string[];
  province?: string | null;
  city?: string | null;
  commune?: string | null;
  neighborhood?: string | null;
  qualityScore?: number | null;
  coverUrl?: string | null;
};

export type MatchingClient = Pick<
  InternalCrmClient,
  | "id"
  | "fullName"
  | "priority"
  | "urgency"
  | "salesStage"
  | "preferredLocation"
  | "propertyTypeNeeded"
  | "requirementTransactionType"
  | "budgetMin"
  | "budgetMax"
  | "currency"
  | "bedroomsNeeded"
  | "bathroomsNeeded"
>;

export type MatchFactor = {
  key: string;
  label: string;
  clientValue: string | number | null;
  propertyValue: string | number | null;
  clientToProperty: { score: number; weight: number } | null;
  propertyToClient: { score: number; weight: number } | null;
  status: "MATCH" | "PARTIAL" | "MISMATCH" | "UNKNOWN";
  explanation: string;
  blocking?: boolean;
};

export type PropertyClientMatch = {
  client: MatchingClient;
  property: MatchingProperty;
  eligible: boolean;
  scores: {
    clientToProperty: number;
    propertyToClient: number;
    global: number;
    confidence: number;
  };
  strengths: string[];
  warnings: string[];
  blockers: string[];
  missingData: string[];
  factors: MatchFactor[];
};

export function getMatchingOptions() {
  return authFetch<{ clients: MatchingClient[]; properties: MatchingProperty[] }>(
    `${apiUrl}/crm/internal/matching/options`,
  );
}

export function getPropertiesForClient(
  clientId: string,
  params: { limit?: number; minScore?: number } = {},
) {
  const url = new URL(`${apiUrl}/crm/internal/matching/clients/${clientId}/properties`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });
  return authFetch<{
    direction: "CLIENT_TO_PROPERTY";
    client: MatchingClient;
    matches: PropertyClientMatch[];
    totalCandidates: number;
  }>(url.toString());
}

export function getClientsForProperty(
  propertyId: string,
  params: { limit?: number; minScore?: number } = {},
) {
  const url = new URL(`${apiUrl}/crm/internal/matching/properties/${propertyId}/clients`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });
  return authFetch<{
    direction: "PROPERTY_TO_CLIENT";
    property: MatchingProperty;
    matches: PropertyClientMatch[];
    totalCandidates: number;
  }>(url.toString());
}

export function getClientPropertyMatch(clientId: string, propertyId: string) {
  return authFetch<PropertyClientMatch>(
    `${apiUrl}/crm/internal/matching/clients/${clientId}/properties/${propertyId}`,
  );
}

export type InternalCrmNoteType =
  "NOTE" | "OUTBOUND_CALL" | "INBOUND_CALL" | "WHATSAPP" | "MEETING" | "VISIT" | "EMAIL";

export type InternalCrmNoteResult =
  "ANSWERED" | "NO_ANSWER" | "CALL_BACK" | "INVALID_NUMBER" | "COMPLETED" | "OTHER";

export type InternalCrmNote = {
  id: string;
  clientId: string;
  propertyId?: string | null;
  createdById: string;
  type: InternalCrmNoteType;
  result?: InternalCrmNoteResult | null;
  summary: string;
  nextAction?: string | null;
  importantReminder?: string | null;
  followUpAt?: string | null;
  updatedStatus?: string | null;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
  client: Pick<
    InternalCrmClient,
    "id" | "fullName" | "phone" | "email" | "priority" | "salesStage"
  >;
  property?: Pick<MatchingProperty, "id" | "reference" | "title" | "commune" | "city"> | null;
};

export type InternalCrmNotePayload = {
  clientId: string;
  propertyId?: string | null;
  type: InternalCrmNoteType;
  result?: InternalCrmNoteResult | null;
  summary: string;
  nextAction?: string | null;
  importantReminder?: string | null;
  followUpAt?: string | null;
  updatedStatus?: string | null;
  occurredAt?: string;
};

export function getInternalCrmNotes(
  params: {
    clientId?: string;
    propertyId?: string;
    type?: InternalCrmNoteType;
    result?: InternalCrmNoteResult;
    page?: number;
    limit?: number;
  } = {},
) {
  const url = new URL(`${apiUrl}/crm/internal/notes`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return authFetch<{ items: InternalCrmNote[]; total: number; page: number; limit: number }>(
    url.toString(),
  );
}

export function createInternalCrmNote(payload: InternalCrmNotePayload) {
  return authFetch<InternalCrmNote>(`${apiUrl}/crm/internal/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateInternalCrmNote(id: string, payload: Partial<InternalCrmNotePayload>) {
  return authFetch<InternalCrmNote>(`${apiUrl}/crm/internal/notes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteInternalCrmNote(id: string) {
  return authFetch<{ id: string; deleted: boolean }>(`${apiUrl}/crm/internal/notes/${id}`, {
    method: "DELETE",
  });
}

export type InternalCrmFollowUpType =
  | "CALL"
  | "WHATSAPP"
  | "MEETING"
  | "VISIT"
  | "OWNER_CONFIRMATION"
  | "PAYMENT_FOLLOW_UP"
  | "GENERAL_REMINDER";

export type InternalCrmFollowUpStatus = "PENDING" | "COMPLETED" | "POSTPONED" | "CANCELLED";

export type InternalCrmFollowUp = {
  id: string;
  clientId: string;
  propertyId?: string | null;
  createdById: string;
  type: InternalCrmFollowUpType;
  status: InternalCrmFollowUpStatus;
  reason: string;
  result?: string | null;
  dueAt: string;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  client: Pick<
    InternalCrmClient,
    "id" | "fullName" | "phone" | "priority" | "urgency" | "salesStage"
  >;
  property?: Pick<MatchingProperty, "id" | "reference" | "title" | "commune" | "city"> | null;
};

export type InternalCrmFollowUpPayload = {
  clientId: string;
  propertyId?: string | null;
  type: InternalCrmFollowUpType;
  status?: InternalCrmFollowUpStatus;
  reason: string;
  result?: string | null;
  dueAt: string;
};

export function getInternalCrmFollowUps(
  params: {
    clientId?: string;
    type?: InternalCrmFollowUpType;
    status?: InternalCrmFollowUpStatus;
    page?: number;
    limit?: number;
  } = {},
) {
  const url = new URL(`${apiUrl}/crm/internal/follow-ups`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return authFetch<{ items: InternalCrmFollowUp[]; total: number; page: number; limit: number }>(
    url.toString(),
  );
}

export type AdminCrmFollowUp = InternalCrmFollowUp & {
  assignee?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    internalRole?: string | null;
  } | null;
};

export function getAdminCrmFollowUps(
  params: {
    q?: string;
    assigneeId?: string;
    status?: InternalCrmFollowUpStatus;
    type?: InternalCrmFollowUpType;
    page?: number;
    limit?: number;
  } = {},
) {
  const url = new URL(`${apiUrl}/admin/crm-follow-ups`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return authFetch<{
    items: AdminCrmFollowUp[];
    total: number;
    page: number;
    limit: number;
    counts: { all: number; pending: number; overdue: number; completed: number; postponed: number };
  }>(url.toString());
}

export type AdminCrmFollowUpOptions = {
  members: Array<{
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    internalRole?: string | null;
  }>;
  clients: Array<{ id: string; fullName: string; phone?: string | null; createdById: string }>;
  properties: Array<{ id: string; reference: string; title: string }>;
};

export function getAdminCrmFollowUpOptions() {
  return authFetch<AdminCrmFollowUpOptions>(`${apiUrl}/admin/crm-follow-ups/options`);
}

export type CreateAdminCrmFollowUpPayload = {
  assigneeId: string;
  clientId: string;
  propertyId?: string | null;
  type: InternalCrmFollowUpType;
  reason: string;
  dueAt: string;
};

export function createAdminCrmFollowUp(payload: CreateAdminCrmFollowUpPayload) {
  return authFetch<AdminCrmFollowUp>(`${apiUrl}/admin/crm-follow-ups`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function createInternalCrmFollowUp(payload: InternalCrmFollowUpPayload) {
  return authFetch<InternalCrmFollowUp>(`${apiUrl}/crm/internal/follow-ups`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateInternalCrmFollowUp(
  id: string,
  payload: Partial<InternalCrmFollowUpPayload>,
) {
  return authFetch<InternalCrmFollowUp>(`${apiUrl}/crm/internal/follow-ups/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteInternalCrmFollowUp(id: string) {
  return authFetch<{ id: string; deleted: boolean }>(`${apiUrl}/crm/internal/follow-ups/${id}`, {
    method: "DELETE",
  });
}

export type InternalCrmDashboardAction = {
  id: string;
  source: "FOLLOW_UP" | "MODERATION";
  type: InternalCrmFollowUpType | "PROPERTY_REVIEW";
  title: string;
  dueAt: string;
  overdue: boolean;
  score: number;
  client?: Pick<
    InternalCrmClient,
    "id" | "fullName" | "phone" | "email" | "whatsapp" | "priority" | "urgency" | "salesStage"
  > | null;
  property?: Pick<MatchingProperty, "id" | "reference" | "title" | "commune" | "city"> | null;
};

export type InternalCrmDashboard = {
  scope: "mine" | "team";
  kpis: {
    activeClients: number;
    hotLeads: number;
    overdue: number;
    dueToday: number;
    visitsToday: number;
    moderationPending: number;
    publishedProperties: number;
    notesToday: number;
  };
  pipeline: Array<{ stage: string; count: number }>;
  actions: InternalCrmDashboardAction[];
  recentActivity: InternalCrmNote[];
  alerts: { clientsWithoutFollowUp: number; unassignedModeration: number };
};

export function getInternalCrmDashboard(scope: "mine" | "team" = "mine") {
  return authFetch<InternalCrmDashboard>(`${apiUrl}/crm/internal/dashboard?scope=${scope}`);
}

export function deleteAgencyContact(id: string) {
  return authFetch<{ deleted: boolean }>(`${apiUrl}/crm/contacts/${id}`, {
    method: "DELETE",
  });
}

export function updateAgencyLead(
  id: string,
  payload: { status?: AgencyLead["status"]; agentId?: string },
) {
  return authFetch<AgencyLead>(`${apiUrl}/crm/leads/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function createPublicLead(payload: {
  propertyId: string;
  source: string;
  fullName?: string;
  email?: string;
  phone?: string;
  message?: string;
}) {
  return apiFetch(`${apiUrl}/crm/leads/public`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).then((response) => parseApiResponse<AgencyLead>(response));
}

type CrmPage<T> = { items: T[]; total: number; page: number; limit: number };
export type AgencyDeal = {
  id: string;
  title?: string | null;
  stage: string;
  amount?: number | string | null;
  currency?: string | null;
  transactionType?: string | null;
  depositPaid?: number | string | null;
  balanceDue?: number | string | null;
  expectedCloseAt?: string | null;
  priority?: string | null;
  notes?: string | null;
  property: { id: string; reference: string; title: string };
  contact?: AgencyContact | null;
};
export type AgencyViewing = {
  id: string;
  requestedSlot: string;
  confirmedSlot?: string | null;
  status: string;
  notes?: string | null;
  feedback?: string | null;
  followUpAt?: string | null;
  property: { id: string; reference: string; title: string };
  clientContact?: AgencyContact | null;
  client?: { firstName: string; lastName: string; email?: string | null } | null;
};
export type AgencyTask = {
  id: string;
  title: string;
  description?: string | null;
  priority: string;
  status: string;
  dueAt?: string | null;
  outcome?: string | null;
  contact?: AgencyContact | null;
  deal?: { id: string; title?: string | null } | null;
};
export type AgencyCommission = {
  id: string;
  dealId: string;
  amount: number | string;
  currency: string;
  agencyShare?: number | string | null;
  agentShare?: number | string | null;
  status: string;
  dueDate?: string | null;
  deal: {
    title?: string | null;
    property: { reference: string; title: string };
    contact?: AgencyContact | null;
  };
  payments: Array<{ id: string; amount: number | string; method: string; paidAt?: string | null }>;
};
export type AgencyAttendance = {
  id: string;
  agentId: string;
  date: string;
  clockIn?: string | null;
  clockOut?: string | null;
  status: string;
  leftOffice: boolean;
  destination?: string | null;
  tasksDone: number;
  notes?: string | null;
  agent: { user: { firstName: string; lastName: string; email: string } };
};

const crmList = <T>(path: string) => authFetch<CrmPage<T>>(`${apiUrl}/crm/${path}?limit=100`);
const crmPost = <T>(path: string, payload: unknown, method = "POST") =>
  authFetch<T>(`${apiUrl}/crm/${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

export const getAgencyDeals = () => crmList<AgencyDeal>("deals");
export const createAgencyDeal = (payload: unknown) => crmPost<AgencyDeal>("deals", payload);
export const updateAgencyDeal = (id: string, payload: unknown) =>
  crmPost<AgencyDeal>(`deals/${id}`, payload, "PATCH");
export const getAgencyViewings = () => crmList<AgencyViewing>("viewings");
export const createAgencyViewing = (payload: unknown) =>
  crmPost<AgencyViewing>("viewings", payload);
export const updateAgencyViewing = (id: string, payload: unknown) =>
  crmPost<AgencyViewing>(`viewings/${id}`, payload, "PATCH");
export const getAgencyTasks = () => crmList<AgencyTask>("tasks");
export const createAgencyTask = (payload: unknown) => crmPost<AgencyTask>("tasks", payload);
export const updateAgencyTask = (id: string, payload: unknown) =>
  crmPost<AgencyTask>(`tasks/${id}`, payload, "PATCH");
export const getAgencyCommissions = () => crmList<AgencyCommission>("commissions");
export const saveAgencyCommission = (dealId: string, payload: unknown) =>
  crmPost<AgencyCommission>(`deals/${dealId}/commission`, payload);
export const addAgencyCommissionPayment = (id: string, payload: unknown) =>
  crmPost(`commissions/${id}/payments`, payload);
export const getAgencyAttendance = () => crmList<AgencyAttendance>("attendance");
export const saveAgencyAttendance = (payload: unknown) =>
  crmPost<AgencyAttendance>("attendance", payload);

export function getAgencyMembers() {
  return authFetch<AgencyMember[]>(`${apiUrl}/agencies/me/members`);
}

export function getAgencyInvitations() {
  return authFetch<AgencyInvitation[]>(`${apiUrl}/agencies/me/invitations`);
}

export function inviteAgencyMember(payload: { email: string; role: AgencyMember["role"] }) {
  return authFetch<AgencyInvitation>(`${apiUrl}/agencies/me/invitations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function getAgencyInvitation(token: string) {
  return apiFetch(`${apiUrl}/agencies/invitations/${encodeURIComponent(token)}`, {
    headers: { Accept: "application/json" },
  }).then((response) => parseApiResponse<AgencyInvitationDetails>(response));
}

export function acceptAgencyInvitation(token: string) {
  return authFetch<{
    membership: AgencyMember;
    agency: { id: string; name: string };
  }>(`${apiUrl}/agencies/invitations/${encodeURIComponent(token)}/accept`, {
    method: "POST",
  });
}

export function resendAgencyInvitation(id: string) {
  return authFetch<AgencyInvitation>(`${apiUrl}/agencies/me/invitations/${id}/resend`, {
    method: "POST",
  });
}

export function revokeAgencyInvitation(id: string) {
  return authFetch<{ success: boolean }>(`${apiUrl}/agencies/me/invitations/${id}`, {
    method: "DELETE",
  });
}

export function updateAgencyMemberRole(id: string, role: AgencyMember["role"]) {
  return authFetch<AgencyMember>(`${apiUrl}/agencies/me/members/${id}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
}

export function updateAgencyMemberStatus(id: string, status: AgencyMember["status"]) {
  return authFetch<AgencyMember>(`${apiUrl}/agencies/me/members/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}

export function removeAgencyMember(id: string) {
  return authFetch<{ success: boolean }>(`${apiUrl}/agencies/me/members/${id}`, {
    method: "DELETE",
  });
}

export function getAgencyProperties(
  params: {
    status?: string;
    agentId?: string;
    duplicate?: boolean;
    page?: number;
    limit?: number;
  } = {},
) {
  const url = new URL(`${apiUrl}/agencies/me/properties`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });
  return authFetch<{ items: AgencyProperty[]; total: number; page: number; limit: number }>(
    url.toString(),
  );
}

export function getAgencyModerationHistory() {
  return authFetch<AgencyModerationEntry[]>(`${apiUrl}/agencies/me/moderation-history`);
}

export function getAgencyPropertyDuplicates() {
  return authFetch<AgencyProperty[]>(`${apiUrl}/agencies/me/property-duplicates`);
}

export function duplicateAgencyProperty(id: string) {
  return authFetch<AgencyProperty>(`${apiUrl}/properties/${id}/duplicate`, { method: "POST" });
}

export function archiveAgencyProperty(id: string, reason?: string) {
  return authFetch<AgencyProperty>(`${apiUrl}/properties/${id}/archive`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason }),
  });
}

export function deleteAgencyProperty(id: string) {
  return authFetch<{ deleted: boolean; id: string }>(`${apiUrl}/properties/${id}`, {
    method: "DELETE",
  });
}

export function scheduleAgencyProperty(id: string, publishAt: string) {
  return authFetch<AgencyProperty>(`${apiUrl}/properties/${id}/schedule-publication`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publishAt }),
  });
}

export async function updateCurrentUser(
  payload: Partial<
    Pick<
      CurrentUser,
      | "firstName"
      | "lastName"
      | "phone"
      | "preferredLanguage"
      | "preferredCurrency"
      | "consentMarketing"
      | "consentWhatsapp"
    >
  >,
) {
  return authFetch<CurrentUser>(`${apiUrl}/users/me`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function logoutUser() {
  try {
    const response = await apiFetch(`${apiUrl}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    await parseApiResponse<void>(response);
  } finally {
    clearAuthSession();
  }
}

export type PropertyDraftPayload = PropertyPricing & {
  reference: string;
  title: string;
  description?: string;
  buildingName?: string | null;
  type: SearchPropertiesParams["type"];
  transactionType: SearchPropertiesParams["transactionType"];
  price: number;
  pricePeriod?: string;
  negotiable?: boolean;
  virtualTour?: boolean;
  availableImmediately?: boolean;
  hidePrice?: boolean;
  energyClass?: "A" | "B" | "C" | "D" | "E" | "F" | "G" | null;
  gesClass?: "A" | "B" | "C" | "D" | "E" | "F" | "G" | null;
  currency?: "USD" | "CDF";
  surfaceArea?: number;
  landArea?: number;
  bedrooms?: number;
  bathrooms?: number;
  yearBuilt?: number;
  condition?: string;
  amenities?: string[];
  province?: string;
  city?: string;
  commune?: string;
  neighborhood?: string;
  avenue?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  exactLocationConsent?: boolean;
  agencyId?: string;
  agentId?: string;
  lotId?: string;
  qualityScore?: number;
  duplicateOfId?: string;
  publishedAt?: string;
  withdrawnAt?: string;
  withdrawalReason?: string;
};

export type PropertyDraftDetails = PropertyDraftPayload & {
  id: string;
  status?: MyPropertyStatus;
  amenities?: string[];
  contactPhone?: string | null;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
  media?: Array<{ id?: string; type?: string; url?: string; order?: number }>;
  submissionAuthorization?: PropertySubmissionAuthorizationPayload | null;
  documents?: Array<{
    id?: string;
    type?: string;
    name?: string | null;
    url?: string;
    storageKey?: string | null;
    isPrivate?: boolean;
  }>;
  statusHistory?: Array<{
    id?: string;
    toStatus?: MyPropertyStatus;
    reason?: string | null;
    changedAt?: string;
  }>;
  agency?: {
    name?: string;
    logoUrl?: string;
    publicPhone?: string;
    publicEmail?: string;
    verificationStatus?: string;
  };
  agent?: { user?: { firstName?: string; lastName?: string; phone?: string; email?: string } };
};

export async function ensureOwnerProfile() {
  return authFetch<Record<string, unknown>>(`${apiUrl}/users/me/owner-profile`, { method: "POST" });
}

export async function createProperty(payload: PropertyDraftPayload) {
  return authFetch<PropertyDraftDetails>(`${apiUrl}/properties`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function createCrmPublishedProperty(
  payload: PropertyDraftPayload & { reference: string },
) {
  return authFetch<PropertyDraftDetails>(`${apiUrl}/crm/internal/properties`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function getCrmProperties(params: { page?: number; limit?: number } = {}) {
  const url = new URL(`${apiUrl}/crm/internal/properties`);
  if (params.page != null) url.searchParams.set("page", String(params.page));
  if (params.limit != null) url.searchParams.set("limit", String(params.limit));
  const result = await authFetch<{
    items: RawProperty[];
    total: number;
    page: number;
    limit: number;
  }>(url.toString());
  return {
    ...result,
    items: result.items.map((raw): Property => ({
      ...normalizeProperty(raw),
      // Restore amounts only for this authenticated internal response.
      price: raw.price == null ? null : Number(raw.price),
      priceMin: raw.priceMin == null ? null : Number(raw.priceMin),
      priceMax: raw.priceMax == null ? null : Number(raw.priceMax),
    })),
  };
}

export function updateCrmProperty(propertyId: string, payload: Record<string, unknown>) {
  const id = requirePropertyId(propertyId);
  return authFetch<PropertyDraftDetails>(`${apiUrl}/crm/internal/properties/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function archiveCrmProperty(propertyId: string, reason?: string) {
  const id = requirePropertyId(propertyId);
  return authFetch<{ id: string; status: string }>(
    `${apiUrl}/crm/internal/properties/${id}/archive`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    },
  );
}

export function deleteCrmProperty(propertyId: string) {
  const id = requirePropertyId(propertyId);
  return authFetch<{ deleted: boolean; id: string }>(`${apiUrl}/crm/internal/properties/${id}`, {
    method: "DELETE",
  });
}

function requirePropertyId(propertyId: string) {
  const id = String(propertyId ?? "").trim();
  if (!id) throw new Error("Identifiant du bien introuvable");
  return encodeURIComponent(id);
}

export async function getMyPropertyDrafts() {
  return authFetch<PropertyDraftDetails[]>(`${apiUrl}/properties/me/drafts`);
}

export type MyPropertyStatus =
  | "DRAFT"
  | "PENDING_VERIFICATION"
  | "PENDING_DOCUMENTS"
  | "PENDING_MANDATE"
  | "UNDER_REVIEW"
  | "CORRECTION_REQUESTED"
  | "REJECTED"
  | "APPROVED"
  | "PUBLISHED"
  | "OPTIONED"
  | "SOLD_RENTED"
  | "SUSPENDED"
  | "ARCHIVED";

export type MyPropertyListing = PropertyPricing & {
  id: string;
  reference: string;
  title: string;
  type: SearchPropertiesParams["type"];
  transactionType: SearchPropertiesParams["transactionType"];
  status: MyPropertyStatus;
  price: number | string;
  currency: "USD" | "CDF";
  province?: string | null;
  city?: string | null;
  commune?: string | null;
  neighborhood?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  media: Array<{ id: string; type: string; url: string; order: number }>;
  documents: Array<{
    id: string;
    type: string;
    name?: string | null;
    url: string;
    storageKey?: string | null;
    isPrivate: boolean;
    uploadedAt?: string;
  }>;
  statusHistory: Array<{
    id: string;
    fromStatus?: MyPropertyStatus | null;
    toStatus: MyPropertyStatus;
    reason?: string | null;
    changedAt: string;
  }>;
};

export async function getMyPropertyListings() {
  return authFetch<MyPropertyListing[]>(`${apiUrl}/properties/me/listings`);
}

export async function getPropertyById(propertyId: string, language?: "fr" | "en") {
  const url = new URL(`${apiUrl}/properties/${propertyId}`);
  url.searchParams.set("language", language ?? getSiteLanguage());
  return authFetch<PropertyDraftDetails>(url.toString());
}

export async function updateProperty(propertyId: string, payload: Partial<PropertyDraftPayload>) {
  return authFetch<PropertyDraftDetails>(`${apiUrl}/properties/${propertyId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type PropertySubmissionAuthorizationPayload = {
  fullName: string;
  agencyName?: string | null;
  phone: string;
  email: string;
  role: "REALTOR" | "COMMISSIONNAIRE" | "AGENCY" | "OWNER_REPRESENTATIVE" | "OTHER";
  marketingChannels: Array<
    | "WEBSITE"
    | "SOCIAL_MEDIA"
    | "DIGITAL_ADVERTISING"
    | "PROPERTY_PORTALS"
    | "WHATSAPP"
    | "CLIENT_BROCHURES"
  >;
  publicBuildingNameAllowed: boolean;
  addressVisibility: "FULL_ADDRESS" | "NEIGHBORHOOD_ONLY" | "CONFIDENTIAL";
  declarationAccepted: boolean;
  declarationVersion?: string;
  acceptedAt?: string;
};

export async function getPropertySubmissionAuthorization(propertyId: string) {
  return authFetch<PropertySubmissionAuthorizationPayload | null>(
    `${apiUrl}/properties/${encodeURIComponent(propertyId)}/submission-authorization`,
  );
}

export async function savePropertySubmissionAuthorization(
  propertyId: string,
  payload: PropertySubmissionAuthorizationPayload,
) {
  return authFetch<PropertySubmissionAuthorizationPayload>(
    `${apiUrl}/properties/${encodeURIComponent(propertyId)}/submission-authorization`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
}

export async function submitPropertyForVerification(propertyId: string) {
  return authFetch<PropertyDraftDetails>(`${apiUrl}/properties/${propertyId}/submit-verification`, {
    method: "POST",
  });
}

export async function addPropertyMedia(
  propertyId: string,
  url: string,
  type: "PHOTO" | "VIDEO" = "PHOTO",
) {
  return authFetch<{ id: string; url: string }>(`${apiUrl}/properties/${propertyId}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, url }),
  });
}

export async function uploadPropertyPhotos(propertyId: string, files: File[]) {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  return authFetch<Array<{ id: string; url: string; type: "PHOTO" | "VIDEO" }>>(
    `${apiUrl}/properties/${propertyId}/media/upload`,
    { method: "POST", body: formData },
  );
}

export async function removePropertyMediaByUrl(propertyId: string, url: string) {
  return authFetch<{ success: boolean }>(`${apiUrl}/properties/${propertyId}/media`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
}

export async function addPropertyDocument(propertyId: string, url: string) {
  return authFetch<{ id: string; url: string }>(`${apiUrl}/properties/${propertyId}/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "OTHER", url }),
  });
}

export async function uploadPropertyDocument(propertyId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return authFetch<{ id: string; name?: string | null; url: string; storageKey?: string | null }>(
    `${apiUrl}/properties/${propertyId}/documents/upload`,
    { method: "POST", body: formData },
  );
}

export function getPropertyDocumentDownloadUrl(propertyId: string, documentId: string) {
  return authFetch<{ url: string }>(
    `${apiUrl}/properties/${propertyId}/documents/${documentId}/download`,
  );
}

export function removePropertyDocument(propertyId: string, documentId: string) {
  return authFetch<{ success: boolean }>(
    `${apiUrl}/properties/${propertyId}/documents/${documentId}`,
    { method: "DELETE" },
  );
}

export async function getFavoritePropertyIds() {
  const favorites = await authFetch<Array<{ propertyId: string }>>(
    `${apiUrl}/properties/favorites/me`,
  );
  return favorites.map((favorite) => favorite.propertyId);
}

export type FavoriteRecord = {
  id: string;
  propertyId: string;
  createdAt: string;
  property: Property;
};

export async function getMyFavorites(): Promise<FavoriteRecord[]> {
  const favorites = await authFetch<
    Array<{
      id: string;
      propertyId: string;
      createdAt: string;
      property: Parameters<typeof normalizeProperty>[0];
    }>
  >(`${apiUrl}/properties/favorites/me`);
  return favorites.map((favorite) => ({
    id: favorite["id"],
    propertyId: favorite["propertyId"],
    createdAt: favorite["createdAt"],
    property: normalizeProperty(favorite["property"]),
  }));
}

export type AppointmentStatus =
  "REQUESTED" | "CONFIRMED" | "REFUSED" | "RESCHEDULED" | "CANCELLED" | "COMPLETED";

export type Appointment = {
  id: string;
  propertyId: string;
  requestedSlot: string;
  confirmedSlot?: string | null;
  status: AppointmentStatus;
  notes?: string | null;
  property: Property;
};

export async function getMyAppointments() {
  const appointments = await authFetch<Array<Record<string, unknown>>>(`${apiUrl}/appointments/me`);
  return appointments.map((appointment) => ({
    ...appointment,
    property: normalizeProperty(appointment["property"]),
  })) as Appointment[];
}

export async function createAppointment(payload: {
  propertyId: string;
  requestedSlot: string;
  notes?: string;
}) {
  const appointment = await authFetch<Record<string, unknown>>(`${apiUrl}/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { ...appointment, property: normalizeProperty(appointment["property"]) } as Appointment;
}

export async function cancelAppointment(appointmentId: string) {
  return authFetch<Appointment>(`${apiUrl}/appointments/${appointmentId}/cancel`, {
    method: "PATCH",
  });
}

export type AdminAppointment = {
  id: string;
  propertyId: string;
  requestedSlot: string;
  confirmedSlot?: string | null;
  status: AppointmentStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  client?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
  } | null;
  assignedInternalUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    internalRole?: string | null;
  } | null;
  property: {
    id: string;
    reference: string;
    title: string;
    city?: string | null;
    commune?: string | null;
    agency?: { id: string; name: string } | null;
    media: Array<{ id: string; url: string }>;
  };
};

export function getAdminAppointments(status?: AppointmentStatus) {
  const url = new URL(`${apiUrl}/appointments/admin/all`);
  if (status) url.searchParams.set("status", status);
  return authFetch<{ items: AdminAppointment[]; total: number; requested: number }>(url.toString());
}

export function updateAdminAppointment(
  appointmentId: string,
  payload: {
    status: AppointmentStatus;
    confirmedSlot?: string;
    notes?: string;
    assignedInternalUserId?: string | null;
  },
) {
  return authFetch<AdminAppointment>(`${apiUrl}/appointments/admin/${appointmentId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type AdminAppointmentAssignee = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  internalRole?: string | null;
};

export function getAdminAppointmentAssignees() {
  return authFetch<AdminAppointmentAssignee[]>(`${apiUrl}/appointments/admin/assignees`);
}

export function getMyCrmAppointments() {
  return authFetch<AdminAppointment[]>(`${apiUrl}/appointments/crm/mine`);
}

export function confirmCrmAppointment(appointmentId: string) {
  return authFetch<AdminAppointment>(`${apiUrl}/appointments/crm/${appointmentId}/confirm`, {
    method: "PATCH",
  });
}

export type ConversationUser = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
};

export type ConversationMessage = {
  id: string;
  senderId: string;
  content: string;
  attachmentUrl?: string | null;
  createdAt: string;
  readAt?: string | null;
  sender?: ConversationUser;
  isMine?: boolean;
};

export type ConversationSummary = {
  id: string;
  property: Property | null;
  participants: ConversationUser[];
  lastMessage: ConversationMessage | null;
  unreadCount: number;
  createdAt: string;
};

export type Conversation = ConversationSummary & { messages: ConversationMessage[] };

type RawConversation = Omit<Conversation, "property" | "messages"> & {
  property?: RawProperty | null;
  messages?: ConversationMessage[];
};

type RawConversationSummary = Omit<ConversationSummary, "property"> & {
  property?: RawProperty | null;
};

function normalizeConversation(conversation: RawConversation): Conversation {
  return {
    ...conversation,
    property: conversation.property ? normalizeProperty(conversation.property) : null,
    messages: Array.isArray(conversation.messages) ? conversation.messages : [],
  };
}

export async function getMyConversations() {
  const conversations = await authFetch<RawConversationSummary[]>(
    `${apiUrl}/messages/conversations`,
  );
  return conversations.map((conversation) => ({
    ...conversation,
    property: conversation.property ? normalizeProperty(conversation.property) : null,
  })) as ConversationSummary[];
}

export async function getConversation(conversationId: string) {
  return normalizeConversation(
    await authFetch<RawConversation>(`${apiUrl}/messages/conversations/${conversationId}`),
  );
}

export async function createConversation(payload: {
  participantId: string;
  propertyId?: string;
  message: string;
}) {
  return authFetch<Conversation>(`${apiUrl}/messages/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function sendMessage(conversationId: string, content: string) {
  return authFetch<ConversationMessage>(
    `${apiUrl}/messages/conversations/${conversationId}/messages`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    },
  );
}

export async function deleteConversation(conversationId: string) {
  return authFetch<{ deleted: boolean }>(`${apiUrl}/messages/conversations/${conversationId}`, {
    method: "DELETE",
  });
}

export type NotificationPreferences = {
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  newMessageEnabled: boolean;
  listingStatusEnabled: boolean;
  appointmentReminderEnabled: boolean;
};

export async function getNotificationPreferences() {
  return authFetch<NotificationPreferences>(`${apiUrl}/notifications/preferences`);
}

export async function updateNotificationPreferences(payload: Partial<NotificationPreferences>) {
  return authFetch<NotificationPreferences>(`${apiUrl}/notifications/preferences`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function changePassword(currentPassword: string, newPassword: string) {
  return authFetch<{ success: boolean }>(`${apiUrl}/users/me/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function exportPersonalData() {
  return authFetch<Record<string, unknown>>(`${apiUrl}/users/me/export`);
}

export async function deleteCurrentUser() {
  const result = await authFetch<{ success?: boolean }>(`${apiUrl}/users/me`, { method: "DELETE" });
  clearAuthSession();
  return result;
}

export async function togglePropertyFavorite(propertyId: string) {
  return authFetch<{ added?: boolean; removed?: boolean }>(
    `${apiUrl}/properties/${propertyId}/favorite`,
    { method: "POST" },
  );
}

export type AdminDashboard = {
  generatedAt: string;
  period: { days: number; from: string; to: string };
  properties: {
    total: number;
    active: number;
    pending: number;
    suspended: number;
    duplicates: number;
    publishedThisPeriod: number;
    averageValidationHours: number;
  };
  users: { total: number; active: number; newThisPeriod: number; internal: number };
  agencies: { total: number; active: number; pending: number; expiringSoon: number };
  crm: {
    leads: number;
    appointments: number;
    completedAppointments: number;
    wonDeals: number;
    conversionRate: number;
  };
  operations: {
    openReports: number;
    overdueTasks: number;
    openTickets: number;
    overdueTickets: number;
  };
  finance: { revenue: { USD: number; CDF: number }; pendingInvoices: number };
  weeklyPublications: Array<{ week: string; from: string; count: number }>;
  attention: {
    pendingProperties: Array<{
      id: string;
      reference: string;
      title: string;
      status: string;
      createdAt: string;
    }>;
    reports: Array<{
      id: string;
      reason: string;
      comment?: string | null;
      createdAt: string;
      property: { id: string; reference: string; title: string };
    }>;
    supportTickets: Array<{
      id: string;
      subject: string;
      category: string;
      status: string;
      slaDueAt?: string | null;
      createdAt: string;
    }>;
    partnershipRequests: Array<{
      id: string;
      name: string;
      partnershipStatus: string;
      createdAt: string;
    }>;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    createdAt: string;
    actor?: { id: string; firstName: string; lastName: string; email?: string | null } | null;
  }>;
};

export function getAdminDashboard(days = 30) {
  return authFetch<AdminDashboard>(`${apiUrl}/admin/dashboard?days=${days}`);
}

export type AdminUserRecord = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  status: string;
  isInternal: boolean;
  internalRole?: string | null;
  createdAt: string;
  roles: Array<{ role: string }>;
};

export function getAdminUsers(q?: string, role?: string) {
  const url = new URL(`${apiUrl}/admin/users`);
  if (q?.trim()) url.searchParams.set("q", q.trim());
  if (role?.trim() && role !== "Tous") url.searchParams.set("role", role);
  return authFetch<AdminUserRecord[]>(url.toString());
}

export type AdminPromoterRequest = {
  id: string;
  userId: string;
  companyName: string;
  legalRepresentative?: string | null;
  registrationNumber?: string | null;
  taxNumber?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  website?: string | null;
  activityDescription?: string | null;
  verificationStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
  createdAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
  };
};

export function getAdminPromoterRequests(status = "PENDING") {
  const url = new URL(`${apiUrl}/admin/promoter-requests`);
  if (status && status !== "Tous") url.searchParams.set("status", status);
  return authFetch<AdminPromoterRequest[]>(url.toString());
}

export function approveAdminPromoterRequest(userId: string) {
  return authFetch(`${apiUrl}/admin/promoter-requests/${userId}/approve`, { method: "POST" });
}

export function rejectAdminPromoterRequest(userId: string) {
  return authFetch(`${apiUrl}/admin/promoter-requests/${userId}/reject`, { method: "POST" });
}

export function sendAdminPromoterMessage(userId: string, content: string) {
  return authFetch(`${apiUrl}/admin/promoter-requests/${userId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
}

export type AdminAgencyRecord = {
  id: string;
  name: string;
  partnershipStatus: string;
  verificationStatus: string;
  createdAt: string;
  subscription?: { plan?: { name: string } | null; status?: string } | null;
  _count: { agents: number; properties: number; members: number };
};

export function getAdminAgencies() {
  return authFetch<AdminAgencyRecord[]>(`${apiUrl}/admin/agencies`);
}

export type EstimationRequestStatus = "NEW" | "IN_REVIEW" | "CONTACTED" | "COMPLETED" | "ARCHIVED";
export type AdminEstimationRequest = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  details: EstimationRequestDetails;
  images: Array<{
    key: string;
    url: string;
    originalName?: string;
    size?: number;
    mimeType?: string;
  }>;
  status: EstimationRequestStatus;
  adminNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: { id: string; firstName: string; lastName: string; email?: string | null } | null;
  assignedTo?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    internalRole?: string | null;
  } | null;
};

export function getAdminEstimationRequests(status?: EstimationRequestStatus) {
  const url = new URL(`${apiUrl}/estimation-requests/admin`);
  if (status) url.searchParams.set("status", status);
  return authFetch<{ items: AdminEstimationRequest[]; total: number; pending: number }>(
    url.toString(),
  );
}

export function getCrmEstimationRequests(status?: EstimationRequestStatus) {
  const url = new URL(`${apiUrl}/estimation-requests/crm`);
  if (status) url.searchParams.set("status", status);
  return authFetch<{ items: AdminEstimationRequest[]; total: number }>(url.toString());
}

export function updateCrmEstimationRequest(
  id: string,
  payload: { status?: EstimationRequestStatus; adminNotes?: string | null },
) {
  return authFetch<AdminEstimationRequest>(`${apiUrl}/estimation-requests/crm/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function getAdminEstimationAssignees() {
  return authFetch<
    Array<{
      id: string;
      firstName: string;
      lastName: string;
      email?: string | null;
      internalRole?: string | null;
    }>
  >(`${apiUrl}/estimation-requests/admin/assignees`);
}

export function updateAdminEstimationRequest(
  id: string,
  payload: {
    status?: EstimationRequestStatus;
    assignedToId?: string | null;
    adminNotes?: string | null;
  },
) {
  return authFetch<AdminEstimationRequest>(`${apiUrl}/estimation-requests/admin/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function sendAdminEstimationMessage(id: string, content: string) {
  return authFetch(`${apiUrl}/estimation-requests/admin/${id}/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
}

export type CreateAdminAgencyPayload = {
  agencyName: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  password: string;
  rccm?: string;
  address?: string;
  publicPhone?: string;
  publicEmail?: string;
};

export function createAdminAgency(payload: CreateAdminAgencyPayload) {
  return authFetch<AdminAgencyRecord>(`${apiUrl}/admin/agencies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type AdminAuditRecord = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  ipAddress?: string | null;
  createdAt: string;
  actor?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    internalRole?: string | null;
  } | null;
};

export function getAdminAudit(
  params: {
    q?: string;
    scope?: "ALL" | "CRM";
    category?: "ALL" | "CLIENT" | "NOTE" | "FOLLOW_UP" | "PROPERTY" | "OWNER";
    period?: "ALL" | "TODAY" | "7D" | "30D";
    page?: number;
    limit?: number;
  } = {},
) {
  const url = new URL(`${apiUrl}/admin/audit`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  return authFetch<{
    items: AdminAuditRecord[];
    total: number;
    page: number;
    limit: number;
  }>(url.toString());
}

export function getAdminSupport() {
  return authFetch<Array<Record<string, unknown>>>(`${apiUrl}/admin/support`);
}

export function getAdminReports() {
  return authFetch<Array<Record<string, unknown>>>(`${apiUrl}/admin/reports`);
}

export function getAdminContent() {
  return authFetch<Array<Record<string, unknown>>>(`${apiUrl}/admin/content`);
}

export type ArticleStatus = "DRAFT" | "PUBLISHED";
export type AdminArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  body: string;
  coverImageUrl?: string | null;
  category?: string | null;
  status: ArticleStatus;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  author?: { firstName?: string; lastName?: string; email?: string | null };
};
export type ArticlePayload = {
  title: string;
  excerpt?: string;
  body: string;
  coverImageUrl?: string;
  category?: string;
};
export type PublicArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  body: string;
  coverImageUrl?: string | null;
  category?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  author?: { firstName?: string; lastName?: string } | null;
};
export async function getArticles(category?: string, language: SiteLanguage = getSiteLanguage()) {
  const url = new URL(`${apiUrl}/content/articles`);
  if (category) url.searchParams.set("category", category);
  url.searchParams.set("language", language);
  const response = await apiFetch(url.toString());
  return parseApiResponse<PublicArticle[]>(response);
}
export async function getArticle(slug: string, language: SiteLanguage = getSiteLanguage()) {
  const url = new URL(`${apiUrl}/content/articles/${encodeURIComponent(slug)}`);
  url.searchParams.set("language", language);
  const response = await apiFetch(url.toString());
  return parseApiResponse<PublicArticle>(response);
}
export function getAdminArticles(status?: ArticleStatus) {
  const url = new URL(`${apiUrl}/content/admin/articles`);
  if (status) url.searchParams.set("status", status);
  return authFetch<AdminArticle[]>(url.toString());
}
export async function uploadArticleCover(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return authFetch<{ key: string; url: string }>(`${apiUrl}/content/admin/articles/cover/upload`, {
    method: "POST",
    body: formData,
  });
}
export function createArticle(payload: ArticlePayload, publish = false) {
  return authFetch<AdminArticle>(`${apiUrl}/content/admin/articles?publish=${publish}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
export function updateArticle(id: string, payload: Partial<ArticlePayload>, publish?: boolean) {
  const suffix = publish === undefined ? "" : `?publish=${publish}`;
  return authFetch<AdminArticle>(`${apiUrl}/content/admin/articles/${id}${suffix}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
export function deleteArticle(id: string) {
  return authFetch<AdminArticle>(`${apiUrl}/content/admin/articles/${id}`, { method: "DELETE" });
}

export function getAdminTasks() {
  return authFetch<Array<Record<string, unknown>>>(`${apiUrl}/admin/tasks`);
}

export function getAdminModerationHistory() {
  return authFetch<Array<Record<string, unknown>>>(`${apiUrl}/admin/moderation-history`);
}

export type InternalRole = "MANAGER" | "MODERATOR" | "FINANCE" | "ADMIN" | "SUPER_ADMIN";

export type InternalStaffMember = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  internalRole: InternalRole;
  status: "ACTIVE" | "SUSPENDED";
  lastLoginAt: string | null;
  createdAt: string;
};

export type InternalStaffInvitation = {
  id: string;
  email: string;
  role: InternalRole;
  status: "PENDING";
  expiresAt: string;
  createdAt: string;
};

export function getInternalStaff() {
  return authFetch<{
    members: InternalStaffMember[];
    invitations: InternalStaffInvitation[];
  }>(`${apiUrl}/admin/staff`);
}

export function inviteInternalStaff(email: string, role: InternalRole) {
  return authFetch<InternalStaffInvitation>(`${apiUrl}/admin/staff/invitations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, role }),
  });
}

export function resendInternalStaffInvitation(id: string) {
  return authFetch<InternalStaffInvitation>(`${apiUrl}/admin/staff/invitations/${id}/resend`, {
    method: "POST",
  });
}

export function revokeInternalStaffInvitation(id: string) {
  return authFetch<{ id: string; status: string }>(`${apiUrl}/admin/staff/invitations/${id}`, {
    method: "DELETE",
  });
}

export function updateInternalStaffRole(id: string, role: InternalRole) {
  return authFetch<InternalStaffMember>(`${apiUrl}/admin/staff/${id}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
}

export function updateInternalStaffStatus(id: string, status: "ACTIVE" | "SUSPENDED") {
  return authFetch<InternalStaffMember>(`${apiUrl}/admin/staff/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}

export function removeInternalStaff(id: string) {
  return authFetch<{ id: string; status: string }>(`${apiUrl}/admin/staff/${id}`, {
    method: "DELETE",
  });
}

export function getInternalStaffInvitation(token: string) {
  return apiFetch(`${apiUrl}/internal-invitations/${encodeURIComponent(token)}`, {
    headers: { Accept: "application/json" },
  }).then((response) =>
    parseApiResponse<{
      email: string;
      role: InternalRole;
      expiresAt: string;
    }>(response),
  );
}

export function acceptInternalStaffInvitation(
  token: string,
  payload: { firstName: string; lastName: string; password: string },
) {
  return apiFetch(`${apiUrl}/internal-invitations/${encodeURIComponent(token)}/accept`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then((response) => parseApiResponse<InternalStaffMember>(response));
}

export type AdminPropertySubmission = PropertyPricing & {
  id: string;
  reference: string;
  title: string;
  description?: string | null;
  buildingName?: string | null;
  type: string;
  transactionType: string;
  status: string;
  price: number | string;
  currency: "USD" | "CDF";
  pricePeriod?: string | null;
  negotiable?: boolean;
  virtualTour?: boolean;
  availableImmediately?: boolean;
  hidePrice?: boolean;
  energyClass?: string | null;
  gesClass?: string | null;
  surfaceArea?: number | string | null;
  landArea?: number | string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  yearBuilt?: number | null;
  condition?: string | null;
  city?: string | null;
  commune?: string | null;
  province?: string | null;
  neighborhood?: string | null;
  avenue?: string | null;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  amenities: string[];
  createdAt: string;
  media: Array<{ id: string; type: string; url: string; order: number }>;
  documents: Array<{
    id: string;
    type: string;
    name?: string | null;
    url: string;
    storageKey?: string | null;
    isPrivate: boolean;
    uploadedAt?: string;
  }>;
  submissionAuthorization?: {
    fullName: string;
    agencyName?: string | null;
    phone: string;
    email: string;
    role: "REALTOR" | "COMMISSIONNAIRE" | "AGENCY" | "OWNER_REPRESENTATIVE" | "OTHER";
    marketingChannels: Array<
      | "WEBSITE"
      | "SOCIAL_MEDIA"
      | "DIGITAL_ADVERTISING"
      | "PROPERTY_PORTALS"
      | "WHATSAPP"
      | "CLIENT_BROCHURES"
    >;
    publicBuildingNameAllowed: boolean;
    addressVisibility: "FULL_ADDRESS" | "NEIGHBORHOOD_ONLY" | "CONFIDENTIAL";
    declarationAccepted: boolean;
    declarationVersion: string;
    acceptedAt: string;
    submittedById?: string | null;
  } | null;
  owner?: {
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email?: string | null;
      phone?: string | null;
    };
  } | null;
  agency?: {
    id: string;
    name: string;
    partnershipStatus: string;
    verificationStatus: string;
  } | null;
  agent?: {
    user: { id: string; firstName: string; lastName: string; email?: string | null };
  } | null;
  statusHistory: Array<{
    id: string;
    fromStatus?: string | null;
    toStatus: string;
    reason?: string | null;
    changedAt: string;
  }>;
  moderationAssigneeId?: string | null;
  moderationAssignee?: ModerationAssignee | null;
};

export function getAdminPropertySubmissions(status = "PENDING_VERIFICATION") {
  return authFetch<{
    items: AdminPropertySubmission[];
    total: number;
    page: number;
    limit: number;
  }>(`${apiUrl}/admin/properties?status=${encodeURIComponent(status)}&limit=100`);
}

export function moderateAdminProperty(
  propertyId: string,
  payload: { status: "PUBLISHED" | "CORRECTION_REQUESTED" | "REJECTED"; reason?: string },
) {
  return authFetch<AdminPropertySubmission>(`${apiUrl}/admin/properties/${propertyId}/moderate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export type ModerationAssignee = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  internalRole?: string | null;
};

export function assignAdminPropertyModeration(propertyId: string, assigneeId: string | null) {
  return authFetch<{
    id: string;
    moderationAssigneeId: string | null;
    moderationAssignee?: ModerationAssignee | null;
  }>(`${apiUrl}/admin/properties/${propertyId}/assignment`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assigneeId }),
  });
}

export function getCrmModerationProperties(status = "PENDING_VERIFICATION") {
  const url = new URL(`${apiUrl}/crm/internal/moderation/properties`);
  if (status) url.searchParams.set("status", status);
  return authFetch<{ items: AdminPropertySubmission[]; total: number }>(url.toString());
}

export function moderateCrmProperty(
  propertyId: string,
  payload: { status: "PUBLISHED" | "CORRECTION_REQUESTED" | "REJECTED"; reason?: string },
) {
  return authFetch<AdminPropertySubmission>(
    `${apiUrl}/crm/internal/moderation/properties/${propertyId}/decision`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
}
