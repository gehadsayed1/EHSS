'use client'

import { useParams } from 'next/navigation'

import AssessmentsSection from '@/views/smss/module6/details/components/AssessmentsSection'

const AssessmentsPage = () => {
  const { id } = useParams()

  return <AssessmentsSection riskId={id as string} />
}

export default AssessmentsPage
