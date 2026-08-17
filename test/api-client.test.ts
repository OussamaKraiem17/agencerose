import { delay, http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import {
  apiUrl,
  clearAuthSession,
  createAgencyContact,
  createAppointment,
  createProperty,
  getAccessToken,
  getCurrentUser,
  logoutUser,
  setAuthSession,
  submitPropertyForVerification,
  togglePropertyFavorite,
} from "@/lib/api";
import { server } from "./support/msw/server";

describe("API authentication client", () => {
  beforeEach(() => clearAuthSession());

  it("adds the bearer token to authenticated requests", async () => {
    setAuthSession({ accessToken: "access-token" });
    server.use(
      http.get(`${apiUrl}/users/me`, ({ request }) => {
        expect(request.headers.get("authorization")).toBe("Bearer access-token");
        return HttpResponse.json({ id: "user-1", firstName: "Rose", lastName: "Agent" });
      }),
    );

    await expect(getCurrentUser()).resolves.toMatchObject({ id: "user-1" });
  });

  it("shares one refresh between concurrent expired requests and replays both", async () => {
    let refreshCalls = 0;
    setAuthSession({ accessToken: "expired-token" });
    server.use(
      http.get(`${apiUrl}/users/me`, ({ request }) => {
        if (request.headers.get("authorization") === "Bearer refreshed-token") {
          return HttpResponse.json({ id: "user-1", firstName: "Rose", lastName: "Agent" });
        }
        return HttpResponse.json({ message: "expired" }, { status: 401 });
      }),
      http.post(`${apiUrl}/auth/refresh`, async () => {
        refreshCalls += 1;
        await delay(25);
        return HttpResponse.json({ accessToken: "refreshed-token" });
      }),
    );

    const users = await Promise.all([getCurrentUser(), getCurrentUser()]);

    expect(users).toHaveLength(2);
    expect(refreshCalls).toBe(1);
    expect(getAccessToken()).toBe("refreshed-token");
  });

  it("clears an expired session only when refresh is definitively rejected", async () => {
    setAuthSession({ accessToken: "expired-token" });
    server.use(
      http.get(`${apiUrl}/users/me`, () => HttpResponse.json({}, { status: 401 })),
      http.post(`${apiUrl}/auth/refresh`, () =>
        HttpResponse.json({ message: "Refresh token expired" }, { status: 401 }),
      ),
    );

    await expect(getCurrentUser()).rejects.toThrow("Refresh token expired");
    expect(getAccessToken()).toBeNull();
  });

  it("revokes the server session and clears the in-memory token on logout", async () => {
    let logoutCalls = 0;
    setAuthSession({ accessToken: "access-token" });
    server.use(
      http.post(`${apiUrl}/auth/logout`, () => {
        logoutCalls += 1;
        return new HttpResponse(null, { status: 200 });
      }),
    );

    await logoutUser();

    expect(logoutCalls).toBe(1);
    expect(getAccessToken()).toBeNull();
  });
});

describe("protected API actions", () => {
  beforeEach(() => {
    clearAuthSession();
    setAuthSession({ accessToken: "protected-token" });
  });

  it("sends favorites, contact, appointment and publication actions with authentication", async () => {
    const calls: Array<{ path: string; authorization: string | null }> = [];
    const record = (request: Request) => {
      const url = new URL(request.url);
      calls.push({ path: url.pathname, authorization: request.headers.get("authorization") });
    };

    server.use(
      http.post(`${apiUrl}/properties/property-1/favorite`, ({ request }) => {
        record(request);
        return HttpResponse.json({ added: true });
      }),
      http.post(`${apiUrl}/crm/contacts`, async ({ request }) => {
        record(request);
        expect(await request.json()).toMatchObject({ type: "BUYER", fullName: "Client Test" });
        return HttpResponse.json({ id: "contact-1", type: "BUYER", fullName: "Client Test" });
      }),
      http.post(`${apiUrl}/appointments`, async ({ request }) => {
        record(request);
        expect(await request.json()).toMatchObject({ propertyId: "property-1" });
        return HttpResponse.json({
          id: "appointment-1",
          propertyId: "property-1",
          requestedSlot: "2026-09-01T10:00:00.000Z",
          status: "REQUESTED",
          property: { id: "property-1" },
        });
      }),
      http.post(`${apiUrl}/properties/property-1/submit-verification`, ({ request }) => {
        record(request);
        return HttpResponse.json({ id: "property-1", status: "PENDING_VERIFICATION" });
      }),
      http.post(`${apiUrl}/properties`, async ({ request }) => {
        record(request);
        expect(await request.json()).toMatchObject({ reference: "REF-1", title: "Villa test" });
        return HttpResponse.json({ id: "property-2", status: "DRAFT" });
      }),
    );

    await togglePropertyFavorite("property-1");
    await createAgencyContact({ type: "BUYER", fullName: "Client Test" });
    await createAppointment({
      propertyId: "property-1",
      requestedSlot: "2026-09-01T10:00:00.000Z",
    });
    await submitPropertyForVerification("property-1");
    await createProperty({
      reference: "REF-1",
      title: "Villa test",
      type: "VILLA",
      transactionType: "SALE",
      price: 250000,
    });

    expect(calls).toHaveLength(5);
    expect(calls.every((call) => call.authorization === "Bearer protected-token")).toBe(true);
  });
});
