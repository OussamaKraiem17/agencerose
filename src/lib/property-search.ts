import type { SearchPropertiesParams } from "@/lib/api";

const transactionTypes = new Set<NonNullable<SearchPropertiesParams["transactionType"]>>([
  "SALE",
  "RENTAL_LONG",
  "RENTAL_SHORT",
  "NEW_DEVELOPMENT",
  "COMMERCIAL",
  "INVESTMENT",
]);
const propertyTypes = new Set<NonNullable<SearchPropertiesParams["type"]>>([
  "APARTMENT",
  "HOUSE",
  "VILLA",
  "LAND",
  "OFFICE",
  "COMMERCIAL",
  "LOT",
  "OTHER",
]);

function positiveNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

function positiveInteger(value: unknown) {
  const number = positiveNumber(value);
  return number === undefined ? undefined : Math.floor(number);
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function enumValues<T extends string>(value: unknown, allowed: Set<T>) {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  const parsed = values.filter(
    (item): item is T => typeof item === "string" && allowed.has(item as T),
  );
  return parsed.length ? parsed : undefined;
}

export function parsePropertySearch(search: Record<string, unknown>): SearchPropertiesParams {
  const transactionType = stringValue(search["transactionType"]);
  const type = stringValue(search["type"]);
  const transactionTypeValues = enumValues(search["transactionTypes"], transactionTypes);
  const propertyTypeValues = enumValues(search["types"], propertyTypes);
  const amenities = Array.isArray(search["amenities"])
    ? search["amenities"].filter((value): value is string => typeof value === "string")
    : stringValue(search["amenities"])
      ? [stringValue(search["amenities"])!]
      : undefined;

  const parsed: SearchPropertiesParams = {
    page: positiveInteger(search["page"]) || 1,
    limit: positiveInteger(search["limit"]) || 100,
    query: stringValue(search["query"]),
    minPrice: positiveNumber(search["minPrice"]),
    maxPrice: positiveNumber(search["maxPrice"]),
    minSurfaceArea: positiveNumber(search["minSurfaceArea"]),
    maxSurfaceArea: positiveNumber(search["maxSurfaceArea"]),
    bedrooms: positiveInteger(search["bedrooms"]),
    bathrooms: positiveInteger(search["bathrooms"]),
    amenities: amenities?.length ? amenities : undefined,
    transactionType:
      transactionType && transactionTypes.has(transactionType as never)
        ? (transactionType as SearchPropertiesParams["transactionType"])
        : undefined,
    type:
      type && propertyTypes.has(type as never)
        ? (type as SearchPropertiesParams["type"])
        : undefined,
  };

  if (transactionTypeValues) parsed.transactionTypes = transactionTypeValues;
  if (propertyTypeValues) parsed.types = propertyTypeValues;

  return parsed;
}

export function serializePropertySearch(params: SearchPropertiesParams) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null),
  ) as Record<string, string | number | boolean | string[]>;
}
