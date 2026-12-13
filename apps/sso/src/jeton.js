// JWT signed with RS256 (the algorithm every OpenID Connect client must accept), with the Web Crypto API only.
const RS256 = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
const texte = new TextEncoder();

export const b64u = octets => {
  let s = '';
  for (const o of new Uint8Array(octets)) s += String.fromCharCode(o);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const deB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
export const json64 = o => b64u(texte.encode(JSON.stringify(o)));

export const sha256 = async s => b64u(await crypto.subtle.digest('SHA-256', typeof s === 'string' ? texte.encode(s) : s));
export const aleatoire = (n = 32) => b64u(crypto.getRandomValues(new Uint8Array(n)));

// kid = RFC 7638 thumbprint, so the same key always gets the same id
export async function genererCle() {
  const paire = await crypto.subtle.generateKey({ ...RS256, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify']);
  const { n, e } = await crypto.subtle.exportKey('jwk', paire.publicKey);
  const kid = await sha256(JSON.stringify({ e, kty: 'RSA', n }));
  const prive = await crypto.subtle.exportKey('jwk', paire.privateKey);
  return { kid, prive: { ...prive, kid }, public: { kty: 'RSA', n, e, kid, alg: 'RS256', use: 'sig' } };
}

const importer = (jwk, usage) => crypto.subtle.importKey('jwk', { ...jwk, alg: 'RS256', ext: true, key_ops: [usage] }, RS256, false, [usage]);

export async function signer(charge, cle, typ = 'JWT') {
  const entree = `${json64({ alg: 'RS256', typ, kid: cle.kid })}.${json64(charge)}`;
  const sig = await crypto.subtle.sign(RS256, await importer(cle.prive, 'sign'), texte.encode(entree));
  return `${entree}.${b64u(sig)}`;
}

// Checks the signature against the published keys and the dates; the caller checks iss, aud and typ.
export async function verifier(jwt, cles, maintenant = Date.now()) {
  const parts = String(jwt).split('.');
  if (parts.length !== 3) return null;
  let entete, charge;
  try { entete = JSON.parse(new TextDecoder().decode(deB64u(parts[0]))); charge = JSON.parse(new TextDecoder().decode(deB64u(parts[1]))); } catch { return null; }
  const cle = entete.alg === 'RS256' && cles.find(c => c.kid === entete.kid);
  if (!cle) return null;
  const bon = await crypto.subtle.verify(RS256, await importer(cle, 'verify'), deB64u(parts[2]), texte.encode(`${parts[0]}.${parts[1]}`));
  if (!bon || typeof charge.exp !== 'number' || charge.exp * 1000 <= maintenant) return null;
  return { entete, charge };
}
