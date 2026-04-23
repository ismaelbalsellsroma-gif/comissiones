// Placeholder del formulario de entrada — se construye en la fase 4.
type Params = Promise<{ localId: string }>;

export default async function DatosPage({ params }: { params: Params }) {
  const { localId } = await params;
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Datos del mes</h1>
      <p className="text-sm text-[var(--color-muted-foreground)]">
        Local id: <code>{localId}</code>. Formulario pendiente de la fase 4.
      </p>
    </section>
  );
}
