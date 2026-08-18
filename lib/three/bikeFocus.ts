import * as THREE from 'three'

/** Point d'enfoque d'une pièce, en coordonnées monde (repère rendu par BikeModel). */
export interface FocusPoint {
  center: [number, number, number]
  radius: number
}

export type FocusPoints = Record<string, FocusPoint>

export interface BikeFocusData {
  points: FocusPoints
  /** Rayon englobant de tout le modèle en coordonnées monde. La caméra doit
   *  rester au-delà de ce rayon pour ne pas entrer dans la bici. */
  modelRadius: number
  /** Diagnostic : noms de toutes les pièces présentes dans le modèle. */
  meshNames: string[]
}

/**
 * Mots-clés de repli par hotspot, au cas où le nom exact du mesh dans le .glb
 * diffère de celui déclaré dans BIKE_HOTSPOTS (ex: "Bike.068_Seat_0" vs "Bike068_Seat_0").
 */
export const HOTSPOT_KEYWORDS: Record<string, string[]> = {
  wheels: ['wheel', 'tire', 'tyre', 'rim'],
  brakes: ['brake'],
  handlebar: ['handlebar', 'handle'],
  frame: ['frame', 'cadre', 'body'],
  suspension: ['suspension', 'fork', 'shock'],
  transmission: ['traction', 'transmission', 'derailleur', 'cassette', 'gear', 'crank'],
  chain: ['chain'],
  seat: ['seat', 'saddle', 'selle'],
}

/**
 * Trouve la pièce correspondant à un hotspot : d'abord par nom exact, puis
 * par mot-clé (insensible à la casse) sur la liste des meshes fournie.
 */
export function findHotspotMesh(
  root: THREE.Object3D,
  meshes: THREE.Mesh[],
  hotspotId: string,
  exactName: string,
): THREE.Object3D | null {
  const exact = root.getObjectByName(exactName)
  if (exact) return exact
  const keys = HOTSPOT_KEYWORDS[hotspotId] ?? [hotspotId]
  const found = meshes.find((m) => {
    const n = m.name.toLowerCase()
    return keys.some((k) => n.includes(k))
  })
  return found ?? null
}
