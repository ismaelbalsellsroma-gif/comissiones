import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
} from '@/lib/auth/session';

const bodySchema = z.object({
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export async function POST(req: Request) {
  const appPassword = process.env.APP_PASSWORD;
  if (!appPassword) {
    return NextResponse.json(
      { ok: false, error: 'APP_PASSWORD no está configurada en el servidor' },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'JSON inválido' }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Petición inválida' },
      { status: 400 },
    );
  }

  if (parsed.data.password !== appPassword) {
    return NextResponse.json(
      { ok: false, error: 'Contraseña incorrecta' },
      { status: 401 },
    );
  }

  const token = await createSessionToken();
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
