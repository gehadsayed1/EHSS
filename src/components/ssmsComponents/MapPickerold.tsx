'use client'

import { useEffect, useState } from 'react'

import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api'
import { DialogContent, DialogActions, Button, IconButton, Dialog, DialogTitle, Typography } from '@mui/material'
import type { FieldValues, Path, UseFormSetValue } from 'react-hook-form'

type MapPickerProps<T extends FieldValues> = {
  setValue: UseFormSetValue<T>
  latField?: Path<T>
  lngField?: Path<T>
  addressField?: Path<T>
  onClose?: () => void
  open: boolean
  setOpen: (open: boolean) => void
}

type Position = {
  lat: number
  lng: number
}

export default function MapPickerold<T extends FieldValues>({
  setValue,
  latField,
  lngField,
  addressField,
  open,
  setOpen
}: MapPickerProps<T>) {
  const [position, setPosition] = useState<google.maps.LatLngLiteral | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(position => {
      setPosition({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      })
    })
  }, [])

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return
    const lat = e.latLng.lat()
    const lng = e.latLng.lng()

    const newPos = { lat, lng }

    setPosition(newPos)
    if (latField) setValue(latField, lat as any)
    if (lngField) setValue(lngField, lng as any)

    if (addressField) {
      setValue(addressField, `${lat}, ${lng}` as any)
    }
  }

  const handleClose = () => {
    setOpen(false)
  }

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY as string
  })

  useEffect(() => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      pos => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        })
      },
      err => {
        //console.error(err)

        setPosition({
          lat: 30.0444,
          lng: 31.2357
        })
      }
    )
  }, [])

  return (
    <>
      <Dialog fullWidth open={open} onClose={handleClose} maxWidth='md' scroll='body' closeAfterTransition={false}>
        <DialogTitle variant='h4' className='flex gap-2 flex-col items-center sm:pbs-16 sm:pbe-6 sm:pli-16'>
          <div className='max-sm:is-[80%] max-sm:text-center'>Set Your Location</div>
          <Typography component='span' className='flex flex-col text-center'>
            Drag to Use Location
          </Typography>
        </DialogTitle>
        <form onSubmit={e => e.preventDefault()}>
          <DialogContent className='overflow-visible pbs-0 sm:pli-16'>
            <IconButton onClick={handleClose} className='absolute block-start-4 inline-end-4'>
              <i className='ri-close-line text-textSecondary' />
            </IconButton>
            <GoogleMap
              zoom={12}
              center={position ?? { lat: 30.0444, lng: 31.2357 }}
              mapContainerStyle={{ width: '100%', height: '400px' }}
              onClick={handleMapClick}
            >
              {position && <Marker position={position} />}
            </GoogleMap>
          </DialogContent>
          {/* <DialogActions className='justify-center pbs-0 sm:pbe-16 sm:pli-16'>
            <Button variant='contained' onClick={handleClose} type='submit'>
              Submit
            </Button>
            <Button variant='outlined' color='secondary' type='reset' onClick={handleClose}>
              Cancel
            </Button>
          </DialogActions> */}
        </form>
      </Dialog>
    </>
  )
}
