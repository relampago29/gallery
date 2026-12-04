/**
 * Apaga pedidos anonimizados cujo prazo de conservação fiscal terminou
 * (`retainUntil` no passado). Ver src/lib/account/deleteAccount.ts.
 *
 * Correr uma vez por ano (ex.: em janeiro):
 *   node scripts/purge-expired-records.js          # só mostra
 *   node scripts/purge-expired-records.js --apply  # apaga
 */
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.applicationDefault() });
}

const db = admin.firestore();
const apply = process.argv.includes("--apply");

async function main() {
  const now = Date.now();
  let total = 0;
  for (const name of ["session_orders", "event_orders"]) {
    const snap = await db
      .collection(name)
      .where("anonymized", "==", true)
      .where("retainUntil", "<", now)
      .get();
    console.log(`${name}: ${snap.size} registo(s) expirado(s)`);
    total += snap.size;
    if (apply) {
      for (const doc of snap.docs) await doc.ref.delete();
    }
  }
  console.log(apply ? `Apagados: ${total}` : "Modo de teste. Usa --apply para apagar.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
