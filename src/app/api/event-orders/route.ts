export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, getAdminAuth } from "@/lib/firebase/admin";
import { randomUUID } from "crypto";

const MAX_ITEMS = 200;

type OrderItem = {
  photoId: string;
  eventId: string;
  masterPath: string;
  title: string | null;
  pricePerPhoto: number;
  createdAt: number | null;
};

/** IDs de documentos Firestore: sem "/" para não saltar de coleção. */
function cleanId(raw: unknown): string {
  const id = typeof raw === "string" ? raw.trim() : "";
  return /^[A-Za-z0-9_-]{1,128}$/.test(id) ? id : "";
}

async function requireUser(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization") || "";
  if (!header.startsWith("Bearer ")) return null;
  try {
    const decoded = await getAdminAuth().verifyIdToken(header.slice(7));
    return decoded.uid || null;
  } catch {
    return null;
  }
}

/** POST /api/event-orders — cria um pedido de fotos de eventos */
export async function POST(req: Request) {
  try {
    const uid = await requireUser(req);
    if (!uid) {
      return NextResponse.json(
        { error: "Tens de iniciar sessão para comprar fotos." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawItems: Partial<OrderItem>[] = Array.isArray(body.items) ? body.items : [];

    if (!rawItems.length) {
      return NextResponse.json(
        { error: "Seleciona pelo menos uma foto." },
        { status: 400 }
      );
    }

    // Do browser só aceitamos QUAIS as fotos (eventId + photoId). Preço,
    // ficheiro e título vêm sempre da base de dados.
    const wanted = new Map<string, { eventId: string; photoId: string }>();
    for (const raw of rawItems) {
      const eventId = cleanId(raw?.eventId);
      const photoId = cleanId(raw?.photoId);
      if (!eventId || !photoId) continue;
      wanted.set(`${eventId}/${photoId}`, { eventId, photoId });
      if (wanted.size >= MAX_ITEMS) break;
    }

    if (!wanted.size) {
      return NextResponse.json(
        { error: "Nenhuma foto válida." },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const eventIds = [...new Set([...wanted.values()].map((w) => w.eventId))];
    const eventNames: Record<string, string> = {};
    const prices: Record<string, number> = {};

    await Promise.all(
      eventIds.map(async (id) => {
        const snap = await db.collection("events").doc(id).get();
        const data = snap.exists ? snap.data() : undefined;
        if (!data || data.published !== true) return;
        eventNames[id] = (data.title as string) || id;
        const price = Number(data.pricePerPhoto);
        prices[id] = Number.isFinite(price) && price > 0 ? price : 0;
      })
    );

    const resolved = await Promise.all(
      [...wanted.values()].map(
        async ({ eventId, photoId }): Promise<OrderItem | null> => {
          if (!(eventId in prices)) return null;
          const snap = await db
            .collection("events")
            .doc(eventId)
            .collection("photos")
            .doc(photoId)
            .get();
          const data = snap.exists ? snap.data() : undefined;
          const masterPath = data?.masterPath;
          if (
            typeof masterPath !== "string" ||
            !masterPath.startsWith(`masters/events/${eventId}/`)
          ) {
            return null;
          }
          return {
            photoId,
            eventId,
            masterPath,
            title: typeof data?.title === "string" ? data.title : null,
            pricePerPhoto: prices[eventId],
            createdAt:
              typeof data?.createdAt === "number" ? data.createdAt : null,
          };
        }
      )
    );

    const items = resolved.filter((i): i is OrderItem => i !== null);
    // Se alguma foto já não existe, não criamos um pedido diferente do carrinho.
    if (items.length !== wanted.size) {
      return NextResponse.json(
        {
          error:
            "Algumas fotos do carrinho já não estão disponíveis. Remove-as e tenta de novo.",
        },
        { status: 400 }
      );
    }

    const totalPrice =
      Math.round(items.reduce((sum, i) => sum + i.pricePerPhoto, 0) * 100) / 100;

    const publicToken = randomUUID().replace(/-/g, "");
    const now = Date.now();

    const orderPayload = {
      userId: uid,
      items,
      itemCount: items.length,
      totalPrice,
      eventIds,
      eventNames,
      status: "pending" as const,
      createdAt: now,
      updatedAt: FieldValue.serverTimestamp(),
      createdAtServer: FieldValue.serverTimestamp(),
      paymentConfirmedAt: null,
      fulfilledAt: null,
      publicToken,
    };

    const docRef = await db.collection("event_orders").add(orderPayload);

    return NextResponse.json(
      { orderId: docRef.id, token: publicToken },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "server error" },
      { status: 500 }
    );
  }
}

/** GET /api/event-orders — lista pedidos do utilizador autenticado */
export async function GET(req: Request) {
  try {
    const uid = await requireUser(req);
    if (!uid) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const db = getAdminDb();

    let snapshot;
    try {
      // Requires composite index (userId ASC, createdAt DESC)
      snapshot = await db
        .collection("event_orders")
        .where("userId", "==", uid)
        .orderBy("createdAt", "desc")
        .limit(50)
        .get();
    } catch (indexErr: any) {
      // Fallback if composite index not yet deployed
      console.warn(
        "[event-orders] index error, using fallback:",
        indexErr?.message
      );
      snapshot = await db
        .collection("event_orders")
        .where("userId", "==", uid)
        .limit(50)
        .get();
    }

    const orders = snapshot.docs.map((doc) => {
      const d = doc.data() || {};
      return {
        id: doc.id,
        status: d.status,
        itemCount: d.itemCount || (Array.isArray(d.items) ? d.items.length : 0),
        totalPrice: d.totalPrice || 0,
        eventNames: d.eventNames || {},
        createdAt: d.createdAt || null,
        paymentConfirmedAt:
          d.paymentConfirmedAtMs || d.paymentConfirmedAt || null,
        fulfilledAt: d.fulfilledAtMs || d.fulfilledAt || null,
        publicToken: d.publicToken,
      };
    });

    return NextResponse.json({ orders });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "server error" },
      { status: 500 }
    );
  }
}
