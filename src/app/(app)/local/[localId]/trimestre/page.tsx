// Placeholder de la vista trimestral — se construye en la fase 4.
type Params = Promise<{ localId: string }>;

export default async function TrimestrePage({ params }: { params: Params }) {
  const { localId } = await params;
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Trimestre</h1>
      <p className="text-sm text-[var(--color-muted-foreground)]">
        Local id: <code>{localId}</code>. Vista pendiente de la fase 4.
      </p>
    </section>
  );
}
