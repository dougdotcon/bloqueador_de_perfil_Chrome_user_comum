export const ITERATIONS = 600000;
const encode = new TextEncoder();
const hex = a => Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
const unhex = s => Uint8Array.from(s.match(/.{2}/g), x => parseInt(x,16));
async function derive(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', encode.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:unhex(salt), iterations},key,256)));
}
export async function makeCredential(password) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return {salt, iterations:ITERATIONS, hash:await derive(password,salt,ITERATIONS)};
}
export async function verify(password, credential) {
  if (!credential) return false;
  const actual = await derive(password,credential.salt,credential.iterations);
  let diff = actual.length ^ credential.hash.length;
  for(let i=0;i<actual.length;i++) diff |= actual.charCodeAt(i) ^ credential.hash.charCodeAt(i);
  return diff === 0;
}
