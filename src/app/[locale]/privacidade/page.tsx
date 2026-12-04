import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Política de Privacidade — Momentos" };

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as any);
  return <LegalPage doc="privacy" locale={locale} />;
}
