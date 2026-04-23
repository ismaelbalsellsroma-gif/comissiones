import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'gb_session';
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

// Rutas y prefijos a los que permitimos el paso sin sesión.
const PUBLIC_PATHS = ['/login', '/api/auth'];
const PUBLIC_PREFIXES = ['/_next', '/favicon.ico', '/public'];

async function verifyToken(token: string | undefined, secret: string): Promise<boolean> {
  if (!token) return false;
  const [issuedAt, signature] = token.split('.');
  if (!issuedAt || !signature) return false;
  const age = Date.now() - Number(issuedAt);
  if (!Number.isFinite(age) || age < 0 || age > SESSION_MAX_AGE_MS) return false;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(issuedAt));
  const expected = Buffer.from(new Uint8Array(sig)).toString('hex');

  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return diff === 0;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const secret = process.env.APP_PASSWORD;
  if (!secret) {
    // Sin contraseña configurada no dejamos pasar a rutas privadas.
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('reason', 'no-config');
    return NextResponse.redirect(url);
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const ok = await verifyToken(token, secret);
  if (!ok) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    if (pathname !== '/') url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// TODO: cuando se añada NextAuth, sustituir esta comprobación por su middleware.
export const config = {
  // Evita interceptar estáticos y tipos de Next.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
