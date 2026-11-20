// Code d'accès de l'app : choisi par le propriétaire (variable CODE_ACCES sur Vercel, lue au build).
// Seule son empreinte SHA-256 est intégrée au site ; une fois le bon code saisi, l'appareil est retenu 30 jours.
// Sans code configuré, n'importe quel code de 4 chiffres ou plus ouvre l'app (comportement de démonstration d'origine).
import { useSyncExternalStore } from "react";

declare const __ACCES_EMPREINTE__: string;

const EMPREINTE: string = typeof __ACCES_EMPREINTE__ === "string" ? __ACCES_EMPREINTE__ : "";
const CLE = "corvel.acces";
const DUREE = 30 * 24 * 60 * 60 * 1000;
const SEL = "corvel·acces·";

export const codeRequis = EMPREINTE.length > 0;

const abonnes = new Set<() => void>();
const prevenir = () => abonnes.forEach((f) => f());

function lire(): boolean {
  if (!codeRequis) return true;
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return false;
    const { e, jusqua } = JSON.parse(brut) as { e: string; jusqua: number };
    return e === EMPREINTE && jusqua > Date.now();
  } catch {
    return false;
  }
}

/** L'appareil a-t-il déjà saisi le bon code ? */
export function useAccesAccorde(): boolean {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    lire,
    () => false,
  );
}

/** Vérifie un code ; s'il est bon, l'appareil est retenu. */
export async function verifierCode(code: string): Promise<boolean> {
  if (!codeRequis) return code.length >= 4;
  const ok = (await empreinte(SEL + code)) === EMPREINTE;
  if (ok) {
    try {
      localStorage.setItem(CLE, JSON.stringify({ e: EMPREINTE, jusqua: Date.now() + DUREE }));
    } catch {
      /* navigation privée : l'accès vaut pour la session */
    }
    prevenir();
  }
  return ok;
}

async function empreinte(texte: string): Promise<string> {
  const octets = new TextEncoder().encode(texte);
  if (globalThis.crypto?.subtle) {
    const h = await crypto.subtle.digest("SHA-256", octets);
    return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return sha256(octets); // http hors localhost : pas de crypto.subtle
}

// SHA-256 minimal (secours quand crypto.subtle n'est pas disponible).
function sha256(m: Uint8Array): string {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const l = m.length;
  const n = (((l + 9) >> 6) + 1) << 6;
  const b = new Uint8Array(n);
  b.set(m);
  b[l] = 0x80;
  const dv = new DataView(b.buffer);
  dv.setUint32(n - 4, l * 8);
  dv.setUint32(n - 8, Math.floor((l * 8) / 2 ** 32));
  const w = new Uint32Array(64);
  const r = (x: number, k: number) => (x >>> k) | (x << (32 - k));
  for (let i = 0; i < n; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = r(w[t - 15], 7) ^ r(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = r(w[t - 2], 17) ^ r(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let [a, bb, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = r(e, 6) ^ r(e, 11) ^ r(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = r(a, 2) ^ r(a, 13) ^ r(a, 22);
      const maj = (a & bb) ^ (a & c) ^ (bb & c);
      const t2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = bb;
      bb = a;
      a = (t1 + t2) >>> 0;
    }
    H[0] += a;
    H[1] += bb;
    H[2] += c;
    H[3] += d;
    H[4] += e;
    H[5] += f;
    H[6] += g;
    H[7] += h;
  }
  return [...H].map((x) => x.toString(16).padStart(8, "0")).join("");
}
