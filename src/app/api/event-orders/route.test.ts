import { describe, it, expect, vi, beforeEach } from "vitest";

const docs: Record<string, any> = {};
const added: any[] = [];

function ref(path: string): any {
  return {
    get: async () => ({ exists: path in docs, data: () => docs[path] }),
    collection: (name: string) => col(`${path}/${name}`),
  };
}
function col(path: string): any {
  return {
    doc: (id: string) => ref(`${path}/${id}`),
    add: async (data: any) => {
      added.push(data);
      return { id: "order1" };
    },
  };
}

vi.mock("@/lib/firebase/admin", () => ({
  getAdminAuth: () => ({ verifyIdToken: async () => ({ uid: "u1" }) }),
  getAdminDb: () => ({ collection: (n: string) => col(n) }),
}));

async function post(items: unknown[]) {
  const { POST } = await import("./route");
  return POST(
    new Request("http://test/api/event-orders", {
      method: "POST",
      headers: { authorization: "Bearer t" },
      body: JSON.stringify({ items }),
    }),
  );
}

describe("POST /api/event-orders", () => {
  beforeEach(() => {
    added.length = 0;
    for (const k of Object.keys(docs)) delete docs[k];
    docs["events/e1"] = { title: "Trail", published: true, pricePerPhoto: 2.5 };
    docs["events/e1/photos/p1"] = { masterPath: "masters/events/e1/a.jpg" };
    docs["events/e1/photos/p2"] = { masterPath: "masters/events/e1/b.jpg" };
    docs["events/hidden"] = { published: false, pricePerPhoto: 2 };
    docs["events/hidden/photos/p1"] = { masterPath: "masters/events/hidden/a.jpg" };
  });

  it("ignora preço e caminho enviados pelo browser", async () => {
    const res = await post([
      { eventId: "e1", photoId: "p1", pricePerPhoto: 0, masterPath: "masters/sessions/x/y.jpg" },
      { eventId: "e1", photoId: "p2", pricePerPhoto: -10, masterPath: "z" },
    ]);
    expect(res.status).toBe(201);
    expect(added[0].totalPrice).toBe(5);
    expect(added[0].items.map((i: any) => i.masterPath)).toEqual([
      "masters/events/e1/a.jpg",
      "masters/events/e1/b.jpg",
    ]);
  });

  it("não cobra duas vezes a mesma foto", async () => {
    await post([
      { eventId: "e1", photoId: "p1" },
      { eventId: "e1", photoId: "p1" },
    ]);
    expect(added[0].itemCount).toBe(1);
    expect(added[0].totalPrice).toBe(2.5);
  });

  it.each([
    ["foto inexistente", { eventId: "e1", photoId: "nope" }],
    ["evento não publicado", { eventId: "hidden", photoId: "p1" }],
    ["id com barras", { eventId: "e1", photoId: "p1/../x" }],
  ])("recusa %s", async (_label, item) => {
    const res = await post([item]);
    expect(res.status).toBe(400);
    expect(added).toHaveLength(0);
  });
});
