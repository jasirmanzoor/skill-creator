import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NewHome from "@/components/v2/NewHome";

// A concept homepage, previewed beside the current one. Not indexed until it is approved.
export const metadata: Metadata = { title: "MSG Logistics", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en") notFound();
  return <NewHome />;
}
