'use client'

import 'leaflet/dist/leaflet.css'
import { MapContainer, Polygon, Popup, TileLayer, Tooltip } from 'react-leaflet'
import type { AppUser, Zone } from '@/lib/types/domain'

const LYON_CENTER: [number, number] = [45.755, 4.845]
type LatLng = [number, number]

/** Périmètre en cours d'édition : anneaux à mettre en évidence sur la carte. */
export type Highlight = { rings: LatLng[][]; color: string } | null

function zoneRings(z: Zone): LatLng[][] {
  const b = (z.boundary ?? []) as number[][][]
  return b.filter((ring) => ring.length >= 3) as LatLng[][]
}

export default function LyonMap({
  zones,
  technicians,
  highlight,
  onAssign,
}: {
  zones: Zone[]
  technicians: AppUser[]
  highlight?: Highlight
  onAssign: (technicianId: string, zoneId: string | null) => void
}) {
  const legendZones = zones.filter((z) => zoneRings(z).length > 0)

  return (
    <div className="hch-map overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-sm shadow-black/20 backdrop-blur-sm">
      <MapContainer
        center={LYON_CENTER}
        zoom={12}
        scrollWheelZoom
        style={{ width: '100%' }}
        className="h-140 lg:h-160"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {zones.map((z) => {
          const rings = zoneRings(z)
          if (rings.length === 0) return null
          const color = z.color ?? '#22c55e'
          const zoneTechs = technicians.filter((t) => t.zoneId === z.id)
          const others = technicians.filter((t) => t.zoneId !== z.id)
          return rings.map((ring, i) => (
            <Polygon
              key={`${z.id}-${i}`}
              positions={ring}
              pathOptions={{ color, weight: 2, fillColor: color, fillOpacity: 0.2 }}
            >
              <Tooltip sticky>{z.name}</Tooltip>
              <Popup>
                <div className="space-y-2.5">
                  <p className="hch-map-popup-title">{z.name}</p>
                  <p className="hch-map-popup-meta">
                    Codes postaux : {z.postalCodes.join(', ')}
                  </p>
                  <div>
                    <p className="mb-1 text-sm font-medium">Techniciens de la zone</p>
                    {zoneTechs.length === 0 ? (
                      <p className="hch-map-popup-meta">Aucun technicien affecté</p>
                    ) : (
                      <ul className="space-y-1 text-sm">
                        {zoneTechs.map((t) => (
                          <li key={t.id} className="flex items-center justify-between gap-2">
                            <span>
                              {t.firstName} {t.lastName}
                            </span>
                            <button
                              className="hch-map-popup-btn"
                              onClick={() => onAssign(t.id, null)}
                            >
                              retirer
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {others.length > 0 && (
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) onAssign(e.target.value, z.id)
                      }}
                      className="hch-map-popup-select"
                    >
                      <option value="">+ Affecter un technicien…</option>
                      {others.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.firstName} {t.lastName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </Popup>
            </Polygon>
          ))
        })}

        {highlight?.rings.map((ring, i) => (
          <Polygon
            key={`hl-${i}`}
            positions={ring}
            pathOptions={{
              color: highlight.color,
              weight: 3,
              dashArray: '6',
              fillColor: highlight.color,
              fillOpacity: 0.35,
            }}
          />
        ))}
      </MapContainer>

      {legendZones.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 bg-white/2 px-4 py-3 lg:px-5">
          {legendZones.map((z) => (
            <span key={z.id} className="flex items-center gap-2 text-sm text-white/70">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: z.color ?? '#22c55e' }}
              />
              {z.name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
