'use client'
import { useEffect, useState } from 'react'

import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap()

  useEffect(() => {
    map.setView(center, map.getZoom())
  }, [center, map])

  return null
}

export default function LeafletMap({ value, onChange }: any) {
  const defaultPos: [number, number] = [30.0444, 31.2357]
  const [pos, setPos] = useState<[number, number]>(value || defaultPos)

  useEffect(() => {
    if (!value && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const newPos: [number, number] = [position.coords.latitude, position.coords.longitude]

          setPos(newPos)

          onChange(newPos[0], newPos[1])
        },
        error => {
          console.log('Error getting location:', error)
          onChange(defaultPos[0], defaultPos[1])
        },
        { enableHighAccuracy: true, timeout: 5000 }
      )
    }
  }, [value, onChange])

  function MapEvents() {
    useMapEvents({
      click(e) {
        const newPos: [number, number] = [e.latlng.lat, e.latlng.lng]

        setPos(newPos)
        onChange(e.latlng.lat, e.latlng.lng)
      }
    })

    return null
  }

  return (
    <MapContainer center={pos} zoom={13} style={{ height: '400px', width: '100%', borderRadius: '24px' }}>
      <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />

      <ChangeView center={pos} />

      <MapEvents />
      <Marker position={pos} icon={icon} />
    </MapContainer>
  )
}
