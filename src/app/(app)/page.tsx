import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function HomePage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Locales</h1>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Selecciona un local para ver sus KPIs y bonus del mes.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pendiente de conectar con la base de datos</CardTitle>
          <CardDescription>
            En la fase 3 verás aquí las tarjetas de los 4 locales con los puntos
            acumulados del mes en curso.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-[var(--color-muted-foreground)]">
          Fase 1 completada: setup, auth simple y estructura.
        </CardContent>
      </Card>
    </section>
  );
}
