'use client'

import { useRiskDetail } from '@/views/smss/module6/details/RiskDetailContext'
import ReviewsSection from '@/views/smss/module6/details/components/ReviewsSection'

const ReviewsPage = () => {
  const risk = useRiskDetail()

  return <ReviewsSection reviews={risk.reviews ?? []} />
}

export default ReviewsPage
