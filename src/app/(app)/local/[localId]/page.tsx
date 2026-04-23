// Placeholder del dashboard de un local — se construye en la fase 4.
type Params = Promise<{ localId: string }>;

export default async function DashboardLocalPage({ params }: { params: Params }) {
  const { localId } = await params;
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Dashboard del local</h1>
      <p className="text-sm text-[var(--color-muted-foreground)]">
        Local id: <code>{localId}</code>. Se construye en la fase 4.
      </p>
    </section>
  );
}
