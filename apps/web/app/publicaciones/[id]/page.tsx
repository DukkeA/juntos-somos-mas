import type { Metadata } from "next";
import { PublicationDetail } from "@/components/publication-detail";

export const metadata: Metadata = { title: "Detalle de publicación" };
export default async function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PublicationDetail id={id} />;
}
