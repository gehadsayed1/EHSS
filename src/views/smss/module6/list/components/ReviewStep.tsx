import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { BaseRiskData, ChemicalRiskData, OtherRiskData, RiskType } from '../types'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'

type ReviewStepProps = {
  baseFormData: BaseRiskData
  chemicalFormData: Partial<ChemicalRiskData>
  otherFormData: Partial<OtherRiskData>
  riskType: RiskType | null
  departments?: Department[]
  users?: User[]
}

const Field = ({ label, value }: { label: string; value?: string | null }) => {
  if (!value) return null
  
return (
    <Grid size={{ xs: 12, md: 6 }}>
      <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.25 }}>
        {label}
      </Typography>
      <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap' }}>
        {value}
      </Typography>
    </Grid>
  )
}

const ReviewStep = ({
  baseFormData,
  chemicalFormData,
  otherFormData,
  riskType,
  departments = [],
  users = []
}: ReviewStepProps) => {
  const t = useRiskTranslations()
  const sections = t?.form?.chemical?.sections as Record<string, { title: string }> | undefined

  // Resolve names from IDs using lookup arrays
  const departmentName = departments.find(d => d.id === baseFormData.departmentId)?.name
  const riskOwnerName = users.find(u => u.id === baseFormData.riskOwnerId)?.fullName
  const responsibleDeptName = departments.find(d => d.id === baseFormData.responsibleDepartmentId)?.name
  const responsibleUserName = users.find(u => u.id === baseFormData.responsiblePartyId)?.fullName

  // Map chemicalFormData fields to their GHS section numbers
  const chemicalSections: { sectionKey: string; value?: string | null }[] = [
    { sectionKey: '1', value: chemicalFormData.chemicalProductIdentifier },
    { sectionKey: '2', value: chemicalFormData.chemicalHazardIdentification },
    { sectionKey: '3', value: chemicalFormData.chemicalComposition },
    { sectionKey: '4', value: chemicalFormData.chemicalFirstAid },
    { sectionKey: '5', value: chemicalFormData.chemicalFireFighting },
    { sectionKey: '6', value: chemicalFormData.chemicalAccidentalRelease },
    { sectionKey: '7', value: chemicalFormData.chemicalHandlingStorage },
    { sectionKey: '8', value: chemicalFormData.chemicalExposureControls },
    { sectionKey: '9', value: chemicalFormData.chemicalPhysicalProperties },
    { sectionKey: '10', value: chemicalFormData.chemicalStabilityReactivity },
    { sectionKey: '11', value: chemicalFormData.chemicalToxicologicalInfo },
    { sectionKey: '12', value: chemicalFormData.chemicalEcologicalInfo },
    { sectionKey: '13', value: chemicalFormData.chemicalDisposal },
    { sectionKey: '14', value: chemicalFormData.chemicalTransportInfo },
    { sectionKey: '15', value: chemicalFormData.chemicalRegulatoryInfo },
    { sectionKey: '16', value: chemicalFormData.chemicalOtherInfo }
  ]

  const filledChemicalSections = chemicalSections.filter(s => s.value && s.value.trim() !== '')

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12 }}>
        {/* ── Page heading ── */}
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: '14px',
              bgcolor: 'success.lighter',
              mb: 2
            }}
          >
            <i className='ri-checkbox-circle-line' style={{ fontSize: 26, color: 'var(--mui-palette-success-main)' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} gutterBottom>
            {t?.form?.review?.title ?? 'Review'}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            {t?.form?.steps?.review ?? 'Review all information before submitting'}
          </Typography>
        </Box>

        {/* ── Basic Info ── */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 2 }}>
              {t?.form?.review?.basicInfo}
            </Typography>
            <Grid container spacing={2}>
              <Field label={t?.form?.review?.titleEn ?? 'Title (EN)'} value={baseFormData.title} />
              <Field label={t?.form?.review?.titleAr ?? 'Title (AR)'} value={baseFormData.titleAr} />
              <Field label={t?.form?.review?.descriptionEn ?? 'Description (EN)'} value={baseFormData.description} />
              <Field label={t?.form?.review?.descriptionAr ?? 'Description (AR)'} value={baseFormData.descriptionAr} />
              <Field
                label={t?.form?.basicInfo?.exposureMechanismEn ?? 'Exposure Mechanism (EN)'}
                value={baseFormData.exposureMechanism}
              />
              <Field
                label={t?.form?.basicInfo?.exposureMechanismAr ?? 'Exposure Mechanism (AR)'}
                value={baseFormData.exposureMechanismAr}
              />
              <Field
                label={t?.form?.basicInfo?.currentControlsEn ?? 'Current Controls (EN)'}
                value={baseFormData.currentControls}
              />
              <Field
                label={t?.form?.basicInfo?.currentControlsAr ?? 'Current Controls (AR)'}
                value={baseFormData.currentControlsAr}
              />
            </Grid>
          </CardContent>
        </Card>

        {/* ── Ownership ── */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 2 }}>
              {t?.form?.basicInfo?.sectionOwnershipTitle ?? 'Ownership & Assignment'}
            </Typography>
            <Grid container spacing={2}>
              {/* Department */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.5 }}>
                  <i className='ri-building-4-line' style={{ fontSize: 13, marginInlineEnd: 4, opacity: 0.6 }} />
                  {t?.form?.basicInfo?.responsibleDepartmentLabel ?? 'Department'}
                </Typography>
                {departmentName ? (
                  <Chip
                    size='small'
                    color='primary'
                    variant='tonal'
                    label={departmentName}
                    icon={<i className='ri-building-4-line' style={{ fontSize: 13 }} />}
                  />
                ) : (
                  <Typography variant='body2' color='error.main' fontWeight={600}>
                    {t?.common?.notSpecified ?? '— required'}
                  </Typography>
                )}
              </Grid>

              {/* Risk Owner */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.5 }}>
                  <i className='ri-user-star-line' style={{ fontSize: 13, marginInlineEnd: 4, opacity: 0.6 }} />
                  {t?.form?.basicInfo?.riskOwnerLabel ?? 'Risk Owner'}
                </Typography>
                {riskOwnerName ? (
                  <Chip
                    size='small'
                    color='primary'
                    variant='tonal'
                    label={riskOwnerName}
                    icon={<i className='ri-user-star-line' style={{ fontSize: 13 }} />}
                  />
                ) : (
                  <Typography variant='body2' color='error.main' fontWeight={600}>
                    {t?.common?.notSpecified ?? '— required'}
                  </Typography>
                )}
              </Grid>

              {/* Responsible Party — informational, from controls */}
              {(responsibleDeptName || responsibleUserName) && (
                <Grid size={{ xs: 12 }}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.75 }}>
                    <i className='ri-user-settings-line' style={{ fontSize: 13, marginInlineEnd: 4, opacity: 0.6 }} />
                    {t?.form?.basicInfo?.responsiblePartySection ?? 'Responsible Party'}
                  </Typography>
                  {responsibleDeptName ? (
                    <Chip
                      size='small'
                      color='info'
                      variant='tonal'
                      label={responsibleDeptName}
                      icon={<i className='ri-building-line' style={{ fontSize: 13 }} />}
                    />
                  ) : (
                    <Chip
                      size='small'
                      color='info'
                      variant='tonal'
                      label={responsibleUserName}
                      icon={<i className='ri-user-line' style={{ fontSize: 13 }} />}
                    />
                  )}
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>

        {/* ── Risk Type ── */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
                {t?.form?.review?.riskTypeLabel}
              </Typography>
              <Chip
                label={riskType === 'chemical' ? t?.form?.review?.chemical : t?.form?.review?.other}
                size='small'
                color={riskType === 'chemical' ? 'warning' : 'info'}
                variant='tonal'
                icon={
                  <i
                    className={riskType === 'chemical' ? 'ri-flask-line' : 'ri-shield-line'}
                    style={{ fontSize: 14 }}
                  />
                }
              />
            </Box>

            {/* ── Chemical SDS sections ── */}
            {riskType === 'chemical' && (
              <>
                {filledChemicalSections.length === 0 ? (
                  <Typography variant='body2' color='text.secondary'>
                    {t?.form?.chemical?.sdsCompletion ?? 'No SDS sections filled'}
                  </Typography>
                ) : (
                  <Grid container spacing={2}>
                    {filledChemicalSections.map(({ sectionKey, value }) => (
                      <Grid key={sectionKey} size={{ xs: 12, md: 6 }}>
                        <Box
                          sx={{
                            p: 1.5,
                            border: '1px solid',
                            borderColor: 'warning.light',
                            borderRadius: 1.5,
                            bgcolor: 'background.paper',
                            height: '100%'
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                            <Chip
                              label={sectionKey}
                              size='small'
                              color='warning'
                              variant='tonal'
                              sx={{ minWidth: 28, height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                            />
                            <Typography variant='caption' fontWeight={700} color='warning.dark'>
                              {sections?.[sectionKey]?.title ?? `Section ${sectionKey}`}
                            </Typography>
                          </Box>
                          <Divider sx={{ mb: 0.75 }} />
                          <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>
                            {value}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </>
            )}

            {/* ── Other risk fields ── */}
            {riskType === 'other' && (
              <Grid container spacing={2}>
                <Field
                  label={t?.form?.review?.requiredControls ?? 'Required Controls'}
                  value={otherFormData.requiredControls}
                />
                <Field
                  label={t?.form?.review?.requiredControls ?? 'Required Controls (AR)'}
                  value={otherFormData.requiredControlsAr}
                />
              </Grid>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default ReviewStep
