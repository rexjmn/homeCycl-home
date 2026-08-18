import type { HotspotInfo } from '@/lib/types'

/**
 * Points d'intérêt du modèle 3D de vélo.
 * Le champ `meshName` correspond au nom réel de la pièce dans
 * `public/models/sports_bike.glb`. La position de chaque pastille est
 * calculée automatiquement à partir du centre de cette pièce
 * (voir BikeModel.tsx), donc pas besoin de coordonnées manuelles.
 */
export const BIKE_HOTSPOTS: HotspotInfo[] = [
  {
    id: 'wheels',
    meshName: 'Wheels_Wheels_0',
    title: 'Roues & Pneus',
    label: 'Roues',
    description: 'Révision complète de vos roues',
    services: ['Remplacement chambre à air', 'Changement de pneu', 'Truing (voilage)'],
  },
  {
    id: 'brakes',
    meshName: 'Brakes_Brakes_0',
    title: 'Freinage',
    label: 'Freins',
    description: 'Sécurité et précision du freinage',
    services: ['Réglage des freins', 'Remplacement plaquettes', 'Câbles et gaines'],
  },
  {
    id: 'handlebar',
    meshName: 'Handlebar_Handlebar_0',
    title: 'Guidon & Commandes',
    label: 'Guidon',
    description: 'Ergonomie et contrôle optimaux',
    services: ['Réglage guidon', 'Remplacement poignées', 'Dérailleur avant'],
  },
  {
    id: 'frame',
    meshName: 'Bike_Frame_Bike_Frame_0',
    title: 'Cadre & Structure',
    label: 'Cadre',
    description: 'Inspection et entretien du cadre',
    services: ['Inspection du cadre', 'Détection de fissures', 'Nettoyage complet'],
  },
  {
    id: 'suspension',
    meshName: 'Suspension_Suspension_0',
    title: 'Suspension',
    label: 'Suspension',
    description: 'Confort et tenue de route',
    services: ['Réglage de la suspension', 'Purge de la fourche', 'Entretien amortisseur'],
  },
  {
    id: 'transmission',
    meshName: 'Traction_Traction_0',
    title: 'Transmission',
    label: 'Transmission',
    description: 'Passage de vitesses fluide',
    services: ['Réglage dérailleur', 'Remplacement cassette', 'Nettoyage transmission'],
  },
  {
    id: 'chain',
    meshName: 'Chain_Chain_0',
    title: 'Chaîne & Pédalier',
    label: 'Chaîne',
    description: 'Rendement et longévité',
    services: ['Lubrification de la chaîne', 'Remplacement de chaîne', "Mesure d'usure"],
  },
  {
    id: 'seat',
    meshName: 'Bike.068_Seat_0',
    title: 'Selle & Confort',
    label: 'Selle',
    description: 'Position et confort sur-mesure',
    services: ['Réglage de la hauteur', 'Remplacement de selle', 'Ajustement position'],
  },
]
