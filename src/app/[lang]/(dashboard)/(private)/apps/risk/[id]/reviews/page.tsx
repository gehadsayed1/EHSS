'use client'

import { useParams } from 'next/navigation'
import ReviewsSection from '@/views/smss/module6/details/components/ReviewsSection'

const ReviewsPage = () => {
  const { id } = useParams<{ id: string }>()

  return <ReviewsSection riskId={id} />
}

export default ReviewsPage
