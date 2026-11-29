const encoder = new TextEncoder();
const name = '__Host-smogshift';
const lifetime = 86_400_000;

export async function keyedHash(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value))))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function session(request: Request, secret: string, now: number) {
  const raw = request.headers
    .get('Cookie')
    ?.split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${name}=`))
    ?.slice(name.length + 1);
  if (raw) {
    const parts = raw.split('.');
    if (
      parts.length !== 3 ||
      !/^[a-f0-9]{32}$/.test(parts[0]) ||
      !/^\d{13}$/.test(parts[1]) ||
      !/^[a-f0-9]{64}$/.test(parts[2])
    )
      return null;
    const expires = Number(parts[1]);
    if (expires <= now || expires > now + lifetime) return null;
    const expected = await keyedHash(secret, `${parts[0]}.${parts[1]}`);
    let difference = 0;
    for (let index = 0; index < expected.length; index++)
      difference |= expected.charCodeAt(index) ^ parts[2].charCodeAt(index);
    if (difference) return null;
    return {
      id: parts[0],
      existing: true,
      cookie: `${name}=${raw}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.floor((expires - now) / 1000)}`,
    };
  }
  const id = crypto.randomUUID().replaceAll('-', '');
  const value = `${id}.${now + lifetime}`;
  return {
    id,
    existing: false,
    cookie: `${name}=${value}.${await keyedHash(secret, value)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`,
  };
}

export function sameOrigin(request: Request) {
  return (
    request.headers.get('Origin') === new URL(request.url).origin &&
    !['cross-site', 'none'].includes(request.headers.get('Sec-Fetch-Site') ?? '')
  );
}
