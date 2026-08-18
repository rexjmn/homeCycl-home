export * from './api'
export * from './domain'

export interface NavItem {
  label: string
  href: string
}

export interface HotspotInfo {
  id: string
  meshName: string
  title: string
  /** Étiquette courte (badges du Hero) */
  label: string
  description: string
  services: string[]
  /** Position de repli si la pièce n'est pas trouvée dans le modèle.
   *  Normalement la position est calculée automatiquement depuis le mesh. */
  position?: [number, number, number]
}

export interface ServiceCard {
  id: string
  title: string
  description: string
  icon: string
  price?: string
}
