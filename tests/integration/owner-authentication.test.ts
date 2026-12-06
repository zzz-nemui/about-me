import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { createOwnerAuthenticator } from '../../server/site-content/owner-authentication.ts';

const config = {
  teamDomain: 'https://example-team.cloudflareaccess.com',
  audience: 'about-me-editor',
  ownerEmail: 'owner@example.org',
};

test('only a valid Access token for this application and owner is accepted', async () => {
  const trusted = await generateKeyPair('RS256');
  const untrusted = await generateKeyPair('RS256');
  const jwks = createLocalJWKSet({ keys: [{ ...await exportJWK(trusted.publicKey), kid: 'access-key' }] });
  const authenticate = createOwnerAuthenticator(config, jwks);

  function sign({
    email = config.ownerEmail,
    issuer = config.teamDomain,
    audience = config.audience,
    expiration = '5m',
    privateKey = trusted.privateKey,
  } = {}) {
    return new SignJWT({ email })
      .setProtectedHeader({ alg: 'RS256', kid: 'access-key' })
      .setIssuer(issuer)
      .setAudience(audience)
      .setExpirationTime(expiration)
      .sign(privateKey);
  }

  function request(token: string) {
    return new Request('https://example.org/api/editor/draft', {
      headers: { 'Cf-Access-Jwt-Assertion': token },
    });
  }

  const emailOnly = new Request('https://example.org/api/editor/draft', {
    headers: { 'Cf-Access-Authenticated-User-Email': config.ownerEmail },
  });
  assert.deepEqual(await authenticate(emailOnly), { authorized: false, status: 401 });
  assert.deepEqual(await authenticate(request('invalid-token')), { authorized: false, status: 401 });
  assert.deepEqual(await authenticate(request(await sign({ privateKey: untrusted.privateKey }))), { authorized: false, status: 401 });
  assert.deepEqual(await authenticate(request(await sign({ audience: 'other-app' }))), { authorized: false, status: 401 });
  assert.deepEqual(await authenticate(request(await sign({ issuer: 'https://another-team.cloudflareaccess.com' }))), { authorized: false, status: 401 });
  assert.deepEqual(await authenticate(request(await sign({ expiration: '1 minute ago' }))), { authorized: false, status: 401 });
  assert.deepEqual(await authenticate(request(await sign({ email: 'visitor@example.org' }))), { authorized: false, status: 403 });
  assert.deepEqual(await authenticate(request(await sign())), { authorized: true });
});

test('an Access issuer must be a Cloudflare Access team origin', () => {
  assert.throws(() => createOwnerAuthenticator({ ...config, teamDomain: 'https://example.org' }), /team domain/);
  assert.throws(() => createOwnerAuthenticator({ ...config, teamDomain: config.teamDomain + '/extra' }), /team domain/);
});
