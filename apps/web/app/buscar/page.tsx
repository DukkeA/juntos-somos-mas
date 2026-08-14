import type { Metadata } from "next";
import { SearchExplorer } from "@/components/search-explorer";

export const metadata: Metadata = { title: "Buscar información" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const first = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-9">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
          Red comunitaria
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Buscar información
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
          Busca por nombre, tipo y ubicación. Confirma los datos directamente con el contacto antes
          de movilizarte.
        </p>
      </div>
      <SearchExplorer
        initial={{
          q: first("q"),
          kind: first("kind"),
          subjectType: first("subjectType"),
          caseType: first("caseType"),
          aidDirection: first("aidDirection"),
          departmentCode: first("departmentCode"),
        }}
      />
    </section>
  );
}
