// Sesión ligera basada en cookie httpOnly.
// Fase 1: contraseña única definida en APP_PASSWORD.
// TODO: sustituir por NextAuth cuando haya usuarios/gerentes.

import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'gb_session';
const SESSION_MAX_AGE_DAYS = 30;
const SESSION_MAX_AGE_SECONDS = SESSION_MAX_AGE_DAYS * 24 * 60 * 60;

function getSessionSecret(): string {
  // Usamos APP_PASSWORD como "secret" suficiente en fase 1. Si cambia la
  // contraseña, las sesiones anteriores quedan invalidadas automáticamente.
  const pwd = process.env.APP_PASSWORD;
  if (!pwd) {
    throw new Error('APP_PASSWORD no está configurada');
  }
  return pwd;
}

async function sign(value: string): Promise<string> {
  const enc = new TextEncoder();
  const keyData = enc.encode(getSessionSecret());
  const data = enc.encode(value);
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, data);
  return Buffer.from(new Uint8Array(sig)).toString('hex');
}

export async function createSessionToken(): Promise<string> {
  const issuedAt = Date.now().toString();
  const signature = await sign(issuedAt);
  return `${issuedAt}.${signature}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [issuedAt, signature] = token.split('.');
  if (!issuedAt || !signature) return false;
  const age = Date.now() - Number(issuedAt);
  if (!Number.isFinite(age) || age < 0 || age > SESSION_MAX_AGE_SECONDS * 1000) {
    return false;
  }
  const expected = await sign(issuedAt);
  return timingSafeEqualHex(expected, signature);
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}
