'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { Plus, Pencil, Trash2 } from 'lucide-react'

import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import {
  getInspectionTemplates,
  deleteInspectionTemplate,
  type InspectionTemplateType
} from '@/services/operations-safety-services/inspections'
import InspectionTemplateForm from '@/views/smss/module2/inspections/InspectionTemplateForm'

export default function InspectionTemplatesPage() {
  const t = useInspectionTranslations()

  const [templates, setTemplates] = useState<InspectionTemplateType[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<InspectionTemplateType | null>(null)

  const fetchTemplates = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getInspectionTemplates()
      setTemplates(Array.isArray(data) ? data : [])
    } catch {
      setTemplates([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteInspectionTemplate(deleteTarget.id)
      setDeleteTarget(null)
      fetchTemplates()
    } catch {
      /* error handled silently */
    }
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant='h5' fontWeight={600}>
            {t?.template?.manageTemplates || 'Inspection Templates'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t?.template?.manageTemplatesDesc || 'Create and manage inspection templates'}
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<Plus size={18} />}
          onClick={() => setFormOpen(true)}
          sx={{ textTransform: 'none', borderRadius: '10px' }}
        >
          {t?.template?.addNew || 'Add New Template'}
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : templates.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography color='text.secondary'>{t?.template?.noTemplates || 'No templates found'}</Typography>
            <Button variant='outlined' sx={{ mt: 2 }} onClick={() => setFormOpen(true)}>
              {t?.template?.addNew || 'Add New Template'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Name (AR)</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Checklist</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, width: 100 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {templates.map((tmpl) => (
                  <TableRow key={tmpl.id} hover>
                    <TableCell>{tmpl.name}</TableCell>
                    <TableCell>{tmpl.nameAr}</TableCell>
                    <TableCell>{tmpl.inspectionTypeNameAr || tmpl.inspectionTypeName}</TableCell>
                    <TableCell>{tmpl.checklistNameAr || tmpl.checklistName}</TableCell>
                    <TableCell>
                      <Chip
                        label={tmpl.isActive ? 'Active' : 'Inactive'}
                        color={tmpl.isActive ? 'success' : 'default'}
                        size='small'
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton size='small' color='error' onClick={() => setDeleteTarget(tmpl)}>
                        <Trash2 size={16} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <InspectionTemplateForm open={formOpen} setOpen={setFormOpen} onSuccess={fetchTemplates} />

      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>{t?.common?.confirmDeleteTitle || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t?.common?.confirmDeleteMessage || 'Are you sure you want to delete this template?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>{t?.common?.cancel || 'Cancel'}</Button>
          <Button color='error' variant='contained' onClick={handleDelete}>
            {t?.common?.delete || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
