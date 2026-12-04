import { describe, it, expect, vi } from "vitest";
import { fiscalRetainUntil, purgeUserData } from "./deleteAccount";

type Doc = { id: string; data: Record<string, any> };

/** Firestore em memória, só com o que o purgeUserData usa. */
function fakeDb(seed: Record<string, Doc[]>) {
  const updates: Record<string, Record<string, any>> = {};
  const deleted: string[] = [];
  const db = {
    collection: (name: string) => ({
      where: (field: string, op: string, value: unknown) => ({
        get: async () => ({
          docs: (seed[name] || [])
            .filter((d) =>
              op === "array-contains"
                ? Array.isArray(d.data[field]) && d.data[field].includes(value)
                : d.data[field] === value,
            )
            .map((d) => ({
              id: d.id,
              data: () => d.data,
              ref: {
                update: vi.fn(async (patch: Record<string, any>) => {
                  updates[`${name}/${d.id}`] = patch;
                }),
                delete: vi.fn(async () => {
                  deleted.push(`${name}/${d.id}`);
                }),
              },
            })),
        }),
      }),
    }),
  };
  return { db: db as any, updates, deleted };
}

const isDeleteSentinel = (v: unknown) =>
  !!v && typeof v === "object" && (v as any).constructor?.name?.includes("Delete");

describe("fiscalRetainUntil", () => {
  it("guarda até ao fim do 10.º ano seguinte", () => {
    const until = new Date(fiscalRetainUntil(Date.UTC(2026, 5, 15)));
    expect(until.getUTCFullYear()).toBe(2036);
    expect(until.getUTCMonth()).toBe(11);
    expect(until.getUTCDate()).toBe(31);
  });
});

describe("purgeUserData", () => {
  const uid = "u1";
  const now = Date.UTC(2026, 11, 4);

  function setup() {
    return fakeDb({
      client_sessions: [
        { id: "s-own", data: { ownerUid: uid, ownerEmail: "a@b.pt", allowedUids: [] } },
        { id: "s-guest", data: { ownerUid: "other", allowedUids: [uid, "x"] } },
        { id: "s-other", data: { ownerUid: "other", allowedUids: ["x"] } },
      ],
      session_orders: [
        { id: "so-pending", data: { userId: uid, status: "pending" } },
        {
          id: "so-paid",
          data: {
            userId: uid,
            userEmail: "a@b.pt",
            status: "paid",
            sessionName: "Casamento Ana",
            selectedPhotos: [{ id: "p" }],
            createdAt: Date.UTC(2025, 2, 1),
          },
        },
      ],
      event_orders: [
        { id: "eo-rejected", data: { userId: uid, status: "rejected" } },
        {
          id: "eo-fulfilled",
          data: {
            userId: uid,
            status: "fulfilled",
            totalPrice: 12,
            items: [{ photoId: "p" }],
            createdAt: Date.UTC(2026, 0, 2),
          },
        },
        { id: "eo-other", data: { userId: "someone", status: "pending" } },
      ],
    });
  }

  it("apaga pedidos não pagos e anonimiza os pagos", async () => {
    const { db, updates, deleted } = setup();
    const summary = await purgeUserData(db, uid, now);

    expect(deleted.sort()).toEqual(["event_orders/eo-rejected", "session_orders/so-pending"]);
    expect(summary.ordersDeleted).toBe(2);
    expect(summary.ordersAnonymized).toBe(2);

    const paid = updates["session_orders/so-paid"];
    expect(paid.userId).toBeNull();
    expect(isDeleteSentinel(paid.userEmail)).toBe(true);
    expect(isDeleteSentinel(paid.sessionName)).toBe(true);
    expect(isDeleteSentinel(paid.selectedPhotos)).toBe(true);
    expect(paid.anonymized).toBe(true);
    expect(new Date(paid.retainUntil).getUTCFullYear()).toBe(2035);

    const ev = updates["event_orders/eo-fulfilled"];
    expect(isDeleteSentinel(ev.items)).toBe(true);
    expect(ev.totalPrice).toBeUndefined(); // valor fica intacto (não é tocado)
    expect(new Date(ev.retainUntil).getUTCFullYear()).toBe(2036);

    expect(updates["event_orders/eo-other"]).toBeUndefined();
  });

  it("desliga a pessoa das sessões privadas", async () => {
    const { db, updates } = setup();
    const summary = await purgeUserData(db, uid, now);

    expect(summary.sessionsUnlinked).toBe(1);
    expect(summary.guestAccessRemoved).toBe(1);
    expect(isDeleteSentinel(updates["client_sessions/s-own"].ownerUid)).toBe(true);
    expect(isDeleteSentinel(updates["client_sessions/s-own"].ownerEmail)).toBe(true);
    expect(isDeleteSentinel(updates["client_sessions/s-guest"][`allowedUsers.${uid}`])).toBe(true);
    expect(updates["client_sessions/s-other"]).toBeUndefined();
  });
});
