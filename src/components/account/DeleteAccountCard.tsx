"use client";

import { useState } from "react";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  type User,
} from "firebase/auth";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { auth } from "@/lib/firebase/client";
import { authFetch } from "@/lib/auth/authFetch";
import { clearAuthExpiry } from "@/lib/firebase/sessionExpiry";

const CONFIRM_WORD: Record<string, string> = { pt: "ELIMINAR", en: "DELETE" };

export default function DeleteAccountCard({ user }: { user: User }) {
  const t = useTranslations("dashboard.deleteAccount");
  const locale = useLocale();
  const router = useRouter();
  const confirmWord = CONFIRM_WORD[locale] ?? CONFIRM_WORD.pt;

  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = !!password && typed.trim().toUpperCase() === confirmWord && !busy;

  async function onDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || !user.email) return;
    setBusy(true);
    setError(null);
    try {
      // Confirma a identidade: o servidor exige login recente (< 5 min).
      await reauthenticateWithCredential(
        user,
        EmailAuthProvider.credential(user.email, password),
      );
      await user.getIdToken(true);

      const res = await authFetch("/api/account/delete", { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || t("genericError"));
      }

      clearAuthExpiry();
      await auth.signOut().catch(() => {});
      router.replace(`/${locale}?accountDeleted=1`);
    } catch (err: any) {
      const code = err?.code || "";
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setError(t("wrongPassword"));
      } else if (code === "auth/too-many-requests") {
        setError(t("tooManyRequests"));
      } else {
        setError(err?.message || t("genericError"));
      }
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-red-500/20 bg-red-500/5 p-6 backdrop-blur-sm lg:col-span-2 lg:p-8">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
          <Trash2 size={18} className="text-red-300" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-white">{t("title")}</h2>
          <p className="text-xs text-white/50">{t("subtitle")}</p>
        </div>
      </div>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-xl border border-red-400/40 px-5 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/10"
        >
          {t("open")}
        </button>
      ) : (
        <form onSubmit={onDelete} className="space-y-4">
          <div className="space-y-2 text-sm text-white/70">
            <p>{t("whatHappens")}</p>
            <ul className="list-disc space-y-1 pl-5 text-white/60">
              <li>{t("deleted")}</li>
              <li>{t("unpaidDeleted")}</li>
              <li>{t("sessionsUnlinked")}</li>
              <li>{t("paidKept")}</li>
            </ul>
            <p className="text-white/50">
              {t("irreversible")}{" "}
              <Link href={`/${locale}/privacidade`} className="underline hover:text-white">
                {t("privacyLink")}
              </Link>
            </p>
          </div>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0a0a0a] px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
            placeholder={t("passwordPlaceholder")}
            autoComplete="current-password"
          />
          <label className="block space-y-1.5">
            <span className="text-xs text-white/60">
              {t("typeToConfirm", { word: confirmWord })}
            </span>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0a0a0a] px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
              autoComplete="off"
            />
          </label>

          {error && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setPassword("");
                setTyped("");
                setError(null);
              }}
              className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/70 transition hover:bg-white/10"
              disabled={busy}
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? t("deleting") : t("confirm")}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
