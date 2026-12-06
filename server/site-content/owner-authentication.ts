import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

type AccessConfig = {
  teamDomain: string;
  audience: string;
  ownerEmail: string;
};

type OwnerAuthentication =
  | { authorized: true }
  | { authorized: false; status: 401 | 403 };

export function createOwnerAuthenticator(
  { teamDomain, audience, ownerEmail }: AccessConfig,
  keys?: JWTVerifyGetKey,
) {
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(teamDomain)) {
    throw new Error('Expected a Cloudflare Access team domain (HTTPS origin).');
  }
  if (!audience.trim() || !ownerEmail.trim()) {
    throw new Error('Cloudflare Access audience and owner email are required.');
  }

  const issuerKeys = keys ?? createRemoteJWKSet(new URL('/cdn-cgi/access/certs', teamDomain));
  const expectedEmail = ownerEmail.trim().toLowerCase();

  return async function authenticateOwner(request: Request): Promise<OwnerAuthentication> {
    const token = request.headers.get('Cf-Access-Jwt-Assertion');
    if (!token) return { authorized: false, status: 401 };

    let email: unknown;
    try {
      const result = await jwtVerify(token, issuerKeys, {
        algorithms: ['RS256'],
        issuer: teamDomain,
        audience,
        requiredClaims: ['exp'],
      });
      email = result.payload.email;
    } catch {
      return { authorized: false, status: 401 };
    }

    if (typeof email !== 'string' || email.toLowerCase() !== expectedEmail) {
      return { authorized: false, status: 403 };
    }
    return { authorized: true };
  };
}
