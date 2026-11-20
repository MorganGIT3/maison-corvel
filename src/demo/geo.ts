// Calculs géographiques (distances, temps à pied, zone dessinée).
import { METRO } from "../data/lieux.ts";

export interface Point {
  lat: number;
  lng: number;
}

export function distanceM(a: Point, b: Point): number {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** Minutes à pied (détour urbain ×1,3, 4,8 km/h). */
export const minutesAPied = (m: number) => Math.max(1, Math.round((m * 1.3) / 80));
/** Minutes à vélo (détour ×1,25, 15 km/h). */
export const minutesAVelo = (m: number) => Math.max(1, Math.round((m * 1.25) / 250));

export function dansPolygone(p: Point, poly: Point[]): boolean {
  let dedans = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].lng;
    const yi = poly[i].lat;
    const xj = poly[j].lng;
    const yj = poly[j].lat;
    if (yi > p.lat !== yj > p.lat && p.lng < ((xj - xi) * (p.lat - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}

export function distanceAuPolygone(p: Point, poly: Point[]): number {
  if (dansPolygone(p, poly)) return 0;
  const kx = 111320 * Math.cos((p.lat * Math.PI) / 180);
  const ky = 110540;
  let min = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const ax = (poly[j].lng - p.lng) * kx;
    const ay = (poly[j].lat - p.lat) * ky;
    const bx = (poly[i].lng - p.lng) * kx;
    const by = (poly[i].lat - p.lat) * ky;
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    min = Math.min(min, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return min;
}

export function metroLePlusProche(p: Point): { nom: string; distance: number } {
  let meilleur = { nom: "", distance: Infinity };
  for (const s of METRO) {
    const d = distanceM(p, s);
    if (d < meilleur.distance) meilleur = { nom: s.nom, distance: d };
  }
  return meilleur;
}

export function centrePolygone(poly: Point[]): Point {
  const lat = poly.reduce((s, p) => s + p.lat, 0) / poly.length;
  const lng = poly.reduce((s, p) => s + p.lng, 0) / poly.length;
  return { lat, lng };
}
