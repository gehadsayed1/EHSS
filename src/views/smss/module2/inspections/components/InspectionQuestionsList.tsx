'use client'

import { Box, Typography, CircularProgress } from '@mui/material'
import InspectionQuestionCard from './InspectionQuestionCard'
import InspectionSignatureSection from './InspectionSignatureSection'
import type {
  InspectionQuestionsListProps,
  InspectionItemResult,
  InspectionFormType
} from '../types/inspectionPerform'

const InspectionQuestionsList = ({
  fields,
  questions,
  control,
  watch,
  getValues,
  update,
  trigger,
  onLocalAccept,
  lang,
  t
}: InspectionQuestionsListProps) => {
  // Handle local accept action for a specific question
  const handleLocalAccept = async (index: number) => {
    const result = getValues(`results.${index}` as any)
    
    if (result) {
      // Update the result to mark as accepted locally
      update(index, {
        ...result,
        isAcceptedLocally: true
      })
      
      // Call the parent's onLocalAccept callback
      onLocalAccept(index)
    }
  }

  if (fields.length === 0) {
    return (
      <Box py={10} textAlign='center'>
        <Typography variant='h6' color='text.secondary'>
          {t.shared.common.loading}
        </Typography>
        <CircularProgress sx={{ mt: 2 }} />
      </Box>
    )
  }

  return (
    <div className='space-y-6'>
      {fields.map((field, index) => {
        const result = watch(`results.${index}` as any)
        const question = questions[index]

        if (!question) {
          console.warn(`Question not found for index ${index}`)
          return null
        }

        return (
          <InspectionQuestionCard
            key={field.id}
            field={field}
            question={question}
            index={index}
            result={result}
            control={control}
            onLocalAccept={() => handleLocalAccept(index)}
            lang={lang}
            t={t}
          />
        )
      })}

      {/* Signature Section */}
      <InspectionSignatureSection
        control={control}
        t={t}
      />
    </div>
  )
}

export default InspectionQuestionsList
