'use client'

import {
  Typography,
  Box,
  FormHelperText
} from '@mui/material'
import { Controller } from 'react-hook-form'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type {
  InspectionSignatureSectionProps
} from '../types/inspectionPerform'

const InspectionSignatureSection = ({
  control,
  t
}: InspectionSignatureSectionProps) => {
  return (
    <Box mt={4} p={4} border='1px dashed' borderColor='divider' textAlign='center'>
      <Typography variant='h6' fontWeight='bold' sx={{ mb: 1 }}>
        {t.inspection.form.responsibleSignature}
      </Typography>

      <Typography variant='body2' color='text.secondary' sx={{ mb: 4 }}>
        {t.inspection.form.signatureDescription}
      </Typography>

      <Controller
        name='signature'
        control={control}
        render={({ field, fieldState }) => (
          <Box>
            <SignaturePadField 
              value={field.value as string | undefined} 
              onChange={field.onChange} 
            />
            {fieldState.error && (
              <FormHelperText 
                sx={{ display: 'flex', justifyContent: 'center' }} 
                error
              >
                {t?.inspection?.messages?.validation?.signatureRequired ?? fieldState.error.message}
              </FormHelperText>
            )}
          </Box>
        )}
      />
    </Box>
  )
}

export default InspectionSignatureSection
