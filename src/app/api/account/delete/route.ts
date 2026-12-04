export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { purgeUserData } from "@/lib/account/deleteAccount";

/** O cliente tem de ter confirmado a password há menos de 5 minutos. */
const MAX_AUTH_AGE_SECONDS = 5 * 60;

/**
 * POST /api/account/delete
 * Elimina a conta do utilizador autenticado (RGPD art. 17.º).
 * Ver `src/lib/account/deleteAccount.ts` para o que é apagado vs anonimizado.
 */
export async function POST(req: Request) {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const adminAuth = getAdminAuth();
  let decoded: Awaited<ReturnType<typeof adminAuth.verifyIdToken>>;
  try {
    decoded = await adminAuth.verifyIdToken(token, true);
  } catch {
    return NextResponse.json({ error: "invalid token" }, { status: 401 });
  }

  const claims = decoded as Record<string, any>;
  if (claims.isAdmin === true || claims.claims?.isAdmin === true) {
    return NextResponse.json(
      { error: "Contas de administrador não podem ser eliminadas aqui." },
      { status: 403 },
    );
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!decoded.auth_time || nowSec - decoded.auth_time > MAX_AUTH_AGE_SECONDS) {
    return NextResponse.json({ error: "reauth-required" }, { status: 401 });
  }

  const uid = decoded.uid;
  const db = getAdminDb();
  const now = Date.now();

  try {
    const summary = await purgeUserData(db, uid, now);

    // Registo de responsabilização (art. 5.º, n.º 2): prova que o pedido foi
    // cumprido, sem guardar quem era a pessoa.
    await db.collection("deletion_log").add({
      completedAt: now,
      ...summary,
    });

    await adminAuth.revokeRefreshTokens(uid).catch(() => {});
    await adminAuth.deleteUser(uid);

    const res = NextResponse.json({ ok: true, summary });
    res.cookies.set("__session", "", { path: "/", maxAge: 0 });
    return res;
  } catch (err: any) {
    console.error("[account/delete] failed:", err?.message || err);
    return NextResponse.json(
      { error: "Não foi possível eliminar a conta. Tenta novamente." },
      { status: 500 },
    );
  }
}
