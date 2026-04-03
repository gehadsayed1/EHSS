'use client'
import { useEffect, useState } from 'react'

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

import 'leaflet/dist/leaflet.css'

// إصلاح الأيقونة
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})

export default function LeafletMap({ value, onChange }: any) {
  const defaultPos: [number, number] = [30.0444, 31.2357]

  const [pos, setPos] = useState<[number, number]>(value || defaultPos)

  useEffect(() => {
    if (!value && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        position => {
          setPos([position.coords.latitude, position.coords.longitude])
        },
        error => {
          //console.error('Error getting location:', error)
        }
      )
    }
  }, [value])

  function MapEvents() {
    useMapEvents({
      click(e) {
        setPos([e.latlng.lat, e.latlng.lng])
        onChange(e.latlng.lat, e.latlng.lng)
      }
    })

    return null
  }

  return (
    <MapContainer center={pos} zoom={13} style={{ height: '400px', width: '100%' }}>
      <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
      <MapEvents />
      <Marker position={pos} icon={icon} />
    </MapContainer>
  )
}
