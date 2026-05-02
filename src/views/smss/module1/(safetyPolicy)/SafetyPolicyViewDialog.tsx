'use client'
import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Link,
  Stack,
  Typography
} from '@mui/material'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import { useDictionary } from '@/contexts/DictionaryContext'

export interface PolicySection {
  id: string
  sectionNumber: string
  title: string
  titleAr?: string
  content: string
  contentAr?: string
  attachments?: { id: string; fileName: string; url: string }[]
}

export interface PolicyApproval {
  id: string
  approverRole: string
  approverRoleAr?: string
  approverName: string
  signatureImageUrl?: string
  isSigned: boolean
}

export interface PolicyDistribution {
  departmentIds: string[]
  employeeIds: string[]
  externalEntityIds: string[]
  notes?: string
}

export interface SafetyPolicyExtended extends SafetyPolicy {
  sections?: PolicySection[]
  approvals?: PolicyApproval[]
  distribution?: PolicyDistribution
}

type SafetyPolicyViewDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  policyId: string
}

const SafetyPolicyViewDialog = ({ open, setOpen, policyId }: SafetyPolicyViewDialogProps) => {
  const {
    module_1: {
      safetyPolicy: { safetyPolicyView: dict }
    }
  } = useDictionary()

  const params = useParams()

  const { lang: locale } = params

  const handleClose = () => setOpen(false)
  const [policy, setPolicy] = useState<SafetyPolicyExtended | null>(null)

  useEffect(() => {
    const fetchPolicy = async (id: string) => {
      try {
        const policyResponse = await safetyPolicyService.getPolicyById(id)

        if (policyResponse?.data) {
          setPolicy(policyResponse.data as SafetyPolicyExtended)
        }
      } catch (error) {
        console.error('Failed to fetch policy', error)
      }
    }

    if (policyId && open) {
      fetchPolicy(policyId)
    }
  }, [open, policyId])

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth scroll='body'>
      <DialogTitle>{dict.title}</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Basic Info */}
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                {dict.basicInfo}
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant='caption' color='textSecondary'>
                    {dict.policyNumber}
                  </Typography>
                  <Typography>{policy?.policyNumber || '-'}</Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant='caption' color='textSecondary'>
                    {dict.version}
                  </Typography>
                  <Typography>{policy?.version || '-'}</Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant='caption' color='textSecondary'>
                    {dict.status}
                  </Typography>
                  <Box>
                    <Chip
                      label={policy?.status.toLowerCase() === 'active' ? dict.active : dict.inactive}
                      color={policy?.status.toLowerCase() === 'active' ? 'success' : 'default'}
                      size='small'
                    />
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant='caption' color='textSecondary'>
                    {dict.department}
                  </Typography>
                  <Typography>{policy?.ownerDepartmentName || '-'}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Sections */}
          <Stack spacing={2}>
            <Typography variant='h6'>{dict.content}</Typography>
            {policy?.sections?.map(section => (
              <Card key={section.id} variant='outlined'>
                <CardContent>
                  <Typography variant='subtitle1' color='primary' gutterBottom>
                    {section.sectionNumber}. {locale == 'ar' ? section.titleAr : section.title}
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant='caption' color='textSecondary'>
                        {dict.arabic}
                      </Typography>
                      <Typography>{section.contentAr || '-'}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant='caption' color='textSecondary'>
                        {dict.english}
                      </Typography>
                      <Typography>{section.content || '-'}</Typography>
                    </Grid>
                  </Grid>

                  {Array.isArray(section.attachments) && section.attachments.length > 0 && (
                    <>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant='body2' gutterBottom>
                        {dict.attachments}
                      </Typography>
                      <Stack spacing={1}>
                        {section.attachments.map(file => (
                          <Stack key={file.id} direction='row' spacing={1} alignItems='center'>
                            <i className='ri-file-line' />
                            <Link href={file.url} target='_blank' underline='hover'>
                              {file.fileName}
                            </Link>
                          </Stack>
                        ))}
                      </Stack>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </Stack>

          {/* Approvals */}
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                {dict.approvals}
              </Typography>
              <Grid container spacing={2}>
                {policy?.approvals?.map(item => (
                  <Grid size={{ xs: 12, md: 6 }} key={item.id}>
                    <Card variant='outlined' sx={{ height: '100%' }}>
                      <CardContent>
                        <Typography variant='subtitle2' gutterBottom>
                          {item.approverRoleAr || item.approverRole}
                        </Typography>
                        <Typography variant='body2'>{item.approverName || '-'}</Typography>
                        {item.signatureImageUrl && (
                          <Box
                            component='img'
                            src={`${process.env.NEXT_PUBLIC_DATABASE_URL}${item.signatureImageUrl}`}
                            alt='signature'
                            sx={{
                              height: 60,
                              mt: 1,
                              display: 'block',
                              objectFit: 'contain',
                              backgroundColor: 'transparent'
                            }}
                          />
                        )}
                        <Box mt={1}>
                          <Chip
                            label={item.isSigned ? dict.signed : dict.notSigned}
                            color={item.isSigned ? 'success' : 'default'}
                            size='small'
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* Distribution */}
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                {dict.distribution}
              </Typography>
              <Stack spacing={1}>
                <Typography variant='body2'>
                  {dict.departmentsCount} {policy?.distribution?.departmentIds?.length || 0}
                </Typography>
                <Typography variant='body2'>
                  {dict.employeesCount} {policy?.distribution?.employeeIds?.length || 0}
                </Typography>
                <Typography variant='body2'>
                  {dict.entitiesCount} {policy?.distribution?.externalEntityIds?.length || 0}
                </Typography>
                <Typography variant='body2'>
                  {dict.notes}: {policy?.distribution?.notes || '-'}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} variant='outlined'>
          {dict.close}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default SafetyPolicyViewDialog
