import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Tooltip
} from '@mui/material'

import type { JSAStepResponse } from '@/services/jsaService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = { step: JSAStepResponse; defaultExpanded?: boolean }

const JSAStepAccordion = ({ step, defaultExpanded = false }: Props) => {
  const t = useRiskTranslations()
  const h = t?.hazard

  const hazardCount = step.hazards?.length ?? 0

  return (
    <Accordion
      defaultExpanded={defaultExpanded}
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px !important',
        mb: 1.5,
        '&:before': { display: 'none' },
        '&.Mui-expanded': { mt: 0 }
      }}
    >
      <AccordionSummary
        expandIcon={<i className='ri-arrow-down-s-line' style={{ fontSize: 20 }} />}
        sx={{ px: 2.5, minHeight: 56, '& .MuiAccordionSummary-content': { my: '14px', alignItems: 'center', gap: 2 } }}
      >
        {/* Step number badge */}
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.78rem',
            fontWeight: 700,
            flexShrink: 0
          }}
        >
          {step.stepNumber}
        </Box>

        {/* Step description */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='body1' fontWeight={600} noWrap>
            {step.description}
          </Typography>
          {step.descriptionAr && (
            <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
              {step.descriptionAr}
            </Typography>
          )}
        </Box>

        {/* Hazard count chip */}
        <Chip
          label={
            hazardCount > 1
              ? `${hazardCount} ${h?.columns?.hazard ?? 'hazards'}`
              : `${hazardCount} ${h?.columns?.hazard ?? 'hazard'}`
          }
          size='small'
          color={hazardCount > 0 ? 'error' : 'default'}
          variant='tonal'
          sx={{ fontWeight: 600, flexShrink: 0 }}
        />
      </AccordionSummary>

      <AccordionDetails sx={{ px: 2.5, pb: 2.5, pt: 0 }}>
        {hazardCount === 0 ? (
          <Box sx={{ py: 3, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
            <Typography variant='body2' color='text.disabled'>
              {h?.empty?.message}
            </Typography>
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
          >
            <Table size='small'>
              <TableHead>
                <TableRow sx={{ bgcolor: 'error.lighter' }}>
                  {[
                    h?.columns?.hazard,
                    h?.columns?.taskScope,
                    h?.columns?.riskLevel ?? 'Risk Level',
                    t?.controls?.title,
                    h?.columns?.ppe ?? 'PPE'
                  ].map(col => (
                    <TableCell key={col} sx={{ fontWeight: 600, fontSize: '0.78rem', color: 'error.dark', py: 1.25 }}>
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {step.hazards.map((hazard, hi) => (
                  <TableRow key={hazard.id ?? hi} sx={{ '&:last-child td': { border: 0 } }}>
                    {/* Hazard type */}
                    <TableCell sx={{ py: 1.5, verticalAlign: 'top', minWidth: 120 }}>
                      <Typography variant='body2' color='error.main' fontWeight={500}>
                        {hazard.hazardType || '—'}
                      </Typography>
                      {hazard.hazardTypeAr && (
                        <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                          {hazard.hazardTypeAr}
                        </Typography>
                      )}
                    </TableCell>

                    {/* Description */}
                    <TableCell sx={{ py: 1.5, verticalAlign: 'top', maxWidth: 240 }}>
                      <Typography variant='body2'>{hazard.description || '—'}</Typography>
                      {hazard.descriptionAr && (
                        <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                          {hazard.descriptionAr}
                        </Typography>
                      )}
                    </TableCell>

                    {/* Risk Level */}
                    <TableCell sx={{ py: 1.5, verticalAlign: 'top', minWidth: 100 }}>
                      {hazard.inherentRiskLevel ? (
                        <Tooltip
                          title={`${t?.common?.inherent ?? 'Inherent'}: ${hazard.inherentRiskLevel}${hazard.inherentRiskRating ? ` (${hazard.inherentRiskRating})` : ''}${hazard.residualRiskLevel ? `\n${t?.common?.residual ?? 'Residual'}: ${hazard.residualRiskLevel}${hazard.residualRiskRating ? ` (${hazard.residualRiskRating})` : ''}` : ''}`}
                          arrow
                        >
                          <Chip
                            label={hazard.inherentRiskLevel}
                            size='small'
                            color={
                              hazard.inherentRiskLevel === 'Critical'
                                ? 'error'
                                : hazard.inherentRiskLevel === 'High'
                                  ? 'warning'
                                  : hazard.inherentRiskLevel === 'Medium'
                                    ? 'info'
                                    : 'success'
                            }
                            variant='tonal'
                            sx={{ fontSize: '0.7rem', fontWeight: 600 }}
                          />
                        </Tooltip>
                      ) : (
                        <Typography variant='caption' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>

                    {/* Controls */}
                    <TableCell sx={{ py: 1.5, verticalAlign: 'top', minWidth: 160 }}>
                      {hazard.controls?.length > 0 ? (
                        <Stack spacing={0.75}>
                          {hazard.controls.map((ctrl, ci) => (
                            <Box key={ctrl.id ?? ci}>
                              <Chip
                                label={ctrl.controlTypeName}
                                size='small'
                                color='success'
                                variant='tonal'
                                sx={{ fontSize: '0.7rem', mb: 0.35 }}
                              />
                              <Typography variant='caption' display='block' color='text.secondary'>
                                {ctrl.description}
                              </Typography>
                            </Box>
                          ))}
                        </Stack>
                      ) : (
                        <Typography variant='caption' color='text.disabled'>
                          {t?.common?.notSpecified}
                        </Typography>
                      )}
                    </TableCell>

                    {/* PPE */}
                    <TableCell sx={{ py: 1.5, verticalAlign: 'top', minWidth: 140 }}>
                      {hazard.controls.flatMap(c => c.requiredPPE).length > 0 ? (
                        <Stack direction='row' flexWrap='wrap' gap={0.5}>
                          {[...new Set(hazard.controls.flatMap(c => c.requiredPPE))].map(ppe => (
                            <Chip key={ppe} label={ppe} size='small' variant='tonal' sx={{ fontSize: '0.7rem' }} />
                          ))}
                        </Stack>
                      ) : (
                        <Typography variant='caption' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </AccordionDetails>
    </Accordion>
  )
}

export default JSAStepAccordion
