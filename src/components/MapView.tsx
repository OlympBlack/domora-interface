import { useEffect, useRef } from 'react'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'

type Props = {
  latitude?: string | null
  longitude?: string | null
  height?: number
}

export function MapView({ latitude, longitude, height = 320 }: Props) {
  const container = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (container.current === null) {
      return
    }

    const lat = Number(latitude ?? '')
    const lng = Number(longitude ?? '')
    const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng) && latitude != null && longitude != null
    const map = L.map(container.current, {
      center: hasCoordinates ? [lat, lng] : [31.8, -6.9],
      zoom: hasCoordinates ? 13 : 6,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    if (hasCoordinates) {
      L.circleMarker([lat, lng], {
        radius: 10,
        color: '#00008B',
        fillColor: '#00008B',
        fillOpacity: 0.35,
      }).addTo(map).bindPopup('Emplacement du bien')
    }

    const timer = window.setTimeout(() => map.invalidateSize(), 120)

    return () => {
      window.clearTimeout(timer)
      map.remove()
    }
  }, [latitude, longitude])

  return <div className="map-view" ref={container} style={{ height }} />
}
