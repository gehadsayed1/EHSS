'use client'

import { useState, useEffect } from 'react'

import { useSelector } from 'react-redux'

import { selectCompanyLogoUrl } from '@/redux-store/slices/companySlice'

const base64Cache = new Map<string, string>()

type UseBase64ImgReturn = {
  base64: string
  isLoading: boolean
  error: Error | null
}

const useBase64Img = (imageUrl?: string): UseBase64ImgReturn => {
  const companyLogo = useSelector(selectCompanyLogoUrl) as string

  const companyLogoUrl: string | undefined =
    companyLogo &&
    (typeof companyLogo === 'string' && !companyLogo.startsWith('http')
      ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${companyLogo}`
      : companyLogo)

  const effectiveImageUrl = imageUrl?.trim() || companyLogoUrl || '/images/logos/SSMS_Logo.png'

  const cached = base64Cache.get(effectiveImageUrl)

  const [base64, setBase64] = useState<string>(cached ?? '/images/logos/SSMS_Logo.png')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (base64Cache.has(effectiveImageUrl)) {
      setBase64(base64Cache.get(effectiveImageUrl)!)

      return
    }

    const convertToBase64 = async () => {
      setIsLoading(true)
      setError(null)

      try {
        if (effectiveImageUrl.startsWith('http')) {
          const response = await fetch(`/api/imageToBase64?url=${encodeURIComponent(effectiveImageUrl)}`)

          if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`)
          }

          const data = await response.json()

          if (data && data.base64) {
            base64Cache.set(effectiveImageUrl, data.base64)
            setBase64(data.base64)
          } else {
            throw new Error('No base64 data in response')
          }
        } else {
          const imageResponse = await fetch(effectiveImageUrl)
          const blob = await imageResponse.blob()

          const reader = new FileReader()

          reader.onloadend = () => {
            const result = reader.result as string

            base64Cache.set(effectiveImageUrl, result)
            setBase64(result)
            setIsLoading(false)
          }

          reader.onerror = () => {
            setError(new Error('Failed to read image file'))
            setIsLoading(false)
          }

          reader.readAsDataURL(blob)

          return
        }

        setIsLoading(false)
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error occurred')

        setError(error)
        console.error('Error converting image to Base64:', error)

        setBase64('/images/logos/SSMS_Logo.png')
        setIsLoading(false)
      }
    }

    convertToBase64()
  }, [effectiveImageUrl])

  return { base64, isLoading, error }
}

export default useBase64Img
