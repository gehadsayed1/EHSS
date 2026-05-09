'use client'

import {
  Card,
  CardContent,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Box,
  Button,
  Alert
} from '@mui/material'
import { Controller } from 'react-hook-form'
import { CheckCircle2 } from 'lucide-react'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import { useInspectionItemActions } from '@/hooks/useInspectionItemActions'
import type {
  InspectionQuestionCardProps,
  InspectionItemResult,
  InspectionFormType
} from '../types/inspectionPerform'

const InspectionQuestionCard = ({
  field,
  question,
  index,
  result,
  control,
  onLocalAccept,
  lang,
  t
}: InspectionQuestionCardProps) => {

  // Simplified approach - remove the complex hook usage for now
  const isLocked = result?.isSavedInDB || false
  const isAccepted = result?.isAcceptedLocally || false
  const hasValue = !!result?.value

  return (
    <Card
      variant='outlined'
      sx={{ 
        borderColor: isLocked ? 'success.main' : isAccepted ? 'primary.light' : 'divider' 
      }}
    >
      <CardContent>
        <Typography variant='body1' fontWeight='600' mb={2}>
          {index + 1}. {lang === 'ar' ? question.textAr : question.text}
        </Typography>

        {/* Radio Buttons for Answer */}
        <Controller
          name={`results.${index}.value` as any}
          control={control}
          render={({ field }) => (
            <RadioGroup {...field} row>
              <FormControlLabel
                value='Yes'
                control={<Radio />}
                label={t.shared.common.compliant || 'Compliant'}
                disabled={isLocked}
              />
              <FormControlLabel
                value='No'
                control={<Radio />}
                label={t.shared.common.notCompliant || 'Not Compliant'}
                disabled={isLocked}
              />
            </RadioGroup>
          )}
        />

        {/* Success Alert for Locked Items */}
        {isLocked && (
          <Alert severity='success' icon={<CheckCircle2 size={18} />} sx={{ mt: 2 }}>
            {t.inspection.messages.alreadySubmitted}
          </Alert>
        )}

        {/* Additional Fields (Notes and Image) */}
        {result?.value && !isLocked && (
          <Box mt={2} className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            {/* English Note */}
            <Controller
              name={`results.${index}.note` as any}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={t.inspection.form.noteEnglish}
                  size='small'
                  disabled={isLocked}
                />
              )}
            />

            {/* Arabic Note (only show in Arabic) */}
            {lang === 'ar' && (
              <Controller
                name={`results.${index}.noteAr` as any}
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.inspection.form.noteArabic}
                    size='small'
                    disabled={isLocked}
                  />
                )}
              />
            )}

            {/* Image Upload */}
            <Box className='md:col-span-2'>
              <Controller
                name={`results.${index}.imageUrl` as any}
                control={control}
                render={({ field }) => (
                  <FileUploader
                    value={field.value}
                    onChange={field.onChange}
                    label={t.inspection.form.documentaryImage}
                  />
                )}
              />
            </Box>
          </Box>
        )}

        {/* Approve/Edit Button */}
        {!isLocked && (
          <Box mt={2} display='flex' justifyContent='flex-end'>
            <Button
              variant={isAccepted ? 'outlined' : 'contained'}
              color={isAccepted ? 'secondary' : 'primary'}
              size='small'
              onClick={() => onLocalAccept(index)}
              sx={{
                visibility: hasValue ? 'visible' : 'hidden',
                transition: 'all 0.2s'
              }}
              startIcon={isAccepted ? <CheckCircle2 size={16} /> : null}
            >
              {isAccepted
                ? t.inspection.actions.editAnswer
                : t.inspection.actions.approveAnswer}
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default InspectionQuestionCard
