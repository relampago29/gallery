import { FieldValue, type Firestore } from "firebase-admin/firestore";

/**
 * Eliminação de conta (RGPD art. 17.º) — o que se apaga e o que fica.
 *
 * APAGA:
 *   - a conta no Firebase Auth (email, nome, hash da password) — feito na route;
 *   - pedidos que nunca foram pagos (pending / rejected / cancelled);
 *   - a ligação da pessoa às sessões privadas (ownerUid, ownerEmail,
 *     allowedUids, allowedUsers.<uid>).
 *
 * ANONIMIZA (não apaga) os pedidos pagos/entregues (paid / fulfilled):
 *   ficam só os campos que provam a transação (data, valor, n.º de fotos,
 *   evento/sessão, estado) sem nada que identifique a pessoa. Base legal:
 *   art. 17.º, n.º 3, al. b) RGPD + art. 123.º CIRC (conservação de registos e
 *   documentos de suporte durante 10 anos). Cada registo leva `retainUntil`
 *   para poder ser apagado quando o prazo terminar.
 *
 * NÃO guardamos nada "por precaução" para eventuais investigações: a Lei
 * 32/2008 só se aplica a operadores de comunicações eletrónicas, e um pedido
 * de preservação das autoridades (Lei 109/2009, art. 12.º) só obriga a
 * preservar o que ainda existir quando o pedido chega.
 */

export const PAID_STATUSES = new Set(["paid", "fulfilled"]);

/** Fim do 10.º ano civil seguinte ao da transação (art. 123.º CIRC). */
export function fiscalRetainUntil(transactionMs: number): number {
  const year = new Date(transactionMs).getUTCFullYear();
  return Date.UTC(year + 10, 11, 31, 23, 59, 59);
}

function toMs(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value && typeof (value as any).toMillis === "function") {
    try {
      return (value as any).toMillis();
    } catch {
      /* ignore */
    }
  }
  return fallback;
}

export type DeletionSummary = {
  sessionsUnlinked: number;
  guestAccessRemoved: number;
  ordersDeleted: number;
  ordersAnonymized: number;
};

/**
 * Apaga/anonimiza os dados do utilizador no Firestore. Não toca no Firebase
 * Auth (a route apaga a conta no fim, para o processo poder ser repetido se
 * algo falhar a meio).
 */
export async function purgeUserData(
  db: Firestore,
  uid: string,
  now: number = Date.now(),
): Promise<DeletionSummary> {
  const summary: DeletionSummary = {
    sessionsUnlinked: 0,
    guestAccessRemoved: 0,
    ordersDeleted: 0,
    ordersAnonymized: 0,
  };

  // ── Sessões privadas onde é dono ──────────────────────────────────────
  const owned = await db
    .collection("client_sessions")
    .where("ownerUid", "==", uid)
    .get();
  for (const doc of owned.docs) {
    await doc.ref.update({
      ownerUid: FieldValue.delete(),
      ownerEmail: FieldValue.delete(),
      ownerFreeAccess: FieldValue.delete(),
      ownerAccountDeletedAt: now,
      updatedAt: FieldValue.serverTimestamp(),
    });
    summary.sessionsUnlinked++;
  }

  // ── Sessões privadas onde é convidado ─────────────────────────────────
  const guest = await db
    .collection("client_sessions")
    .where("allowedUids", "array-contains", uid)
    .get();
  for (const doc of guest.docs) {
    await doc.ref.update({
      allowedUids: FieldValue.arrayRemove(uid),
      [`allowedUsers.${uid}`]: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    summary.guestAccessRemoved++;
  }

  // ── Pedidos (sessões e eventos) ───────────────────────────────────────
  for (const collection of ["session_orders", "event_orders"] as const) {
    const orders = await db
      .collection(collection)
      .where("userId", "==", uid)
      .get();
    for (const doc of orders.docs) {
      const data = doc.data() || {};
      const status = String(data.status || "");
      if (!PAID_STATUSES.has(status)) {
        await doc.ref.delete();
        summary.ordersDeleted++;
        continue;
      }

      const paidAt = toMs(
        data.paymentConfirmedAtMs ?? data.paymentConfirmedAt,
        toMs(data.createdAt, now),
      );
      await doc.ref.update({
        userId: null,
        userEmail: FieldValue.delete(),
        userName: FieldValue.delete(),
        publicToken: FieldValue.delete(),
        // O nome da sessão costuma ter o nome do cliente ("Casamento Ana…").
        sessionName: FieldValue.delete(),
        // Listas de fotos podem identificar a pessoa (aparece nas fotos);
        // para efeitos fiscais basta a contagem e o valor.
        selectedPhotos: FieldValue.delete(),
        items: FieldValue.delete(),
        anonymized: true,
        anonymizedAt: now,
        retentionReason: "fiscal",
        retainUntil: fiscalRetainUntil(paidAt),
        updatedAt: FieldValue.serverTimestamp(),
      });
      summary.ordersAnonymized++;
    }
  }

  return summary;
}
