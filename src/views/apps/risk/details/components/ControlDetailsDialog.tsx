import { useState } from 'react'
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Box, 
  Typography, 
  Chip, 
  Grid, 
  Divider,
  Avatar,
  IconButton,
  Alert,
  Snackbar
} from '@mui/material'
import { getControlTypeName } from '@/constants/controlTypes'
import { deleteRiskControl, updateRiskControl } from '@/services/riskControlsService'
import RiskControlsForm from './RiskControlsForm'

type ControlDetailsDialogProps = {
  open: boolean
  onClose: () => void
  control: any
  riskId: string
  onControlDeleted?: () => void
  onControlAdded?: () => void
  onControlUpdated?: () => void
}

const ControlDetailsDialog = ({ open, onClose, control, riskId, onControlDeleted, onControlAdded, onControlUpdated }: ControlDetailsDialogProps) => {
  const [showAddForm, setShowAddForm] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  
  if (!control) return null

  const getVerificationStatusIcon = (status: number) => {
    switch (status) {
      case 1:
        return <span style={{ color: '#4caf50', fontSize: '20px' }}>{'\u2713'}</span>
      case 2:
        return <span style={{ color: '#f44336', fontSize: '20px' }}>{'\u2717'}</span>
      default:
        return <span style={{ color: '#ff9800', fontSize: '20px' }}>{'\u23f3'}</span>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleDeleteControl = async () => {
    if (!control?.id) return

    if (!window.confirm('Are you sure you want to delete this control? This action cannot be undone.')) {
      return
    }

    setLoading(true)
    try {
      await deleteRiskControl(control.id)
      setNotification({
        open: true,
        message: 'Control deleted successfully',
        severity: 'success'
      })
      onControlDeleted?.()
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (error) {
      console.error('Error deleting control:', error)
      setNotification({
        open: true,
        message: 'Failed to delete control',
        severity: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddControl = () => {
    setShowAddForm(true)
  }

  const handleEditControl = () => {
    setShowEditForm(true)
  }

  const handleControlAdded = async () => {
    setShowAddForm(false)
    setNotification({
      open: true,
      message: 'New control added successfully',
      severity: 'success'
    })
    onControlAdded?.()
  }

  const handleControlUpdated = async () => {
    setShowEditForm(false)
    setNotification({
      open: true,
      message: 'Control updated successfully',
      severity: 'success'
    })
    onControlUpdated?.()
  }

  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }))
  }

  return (
    <>
      <Dialog 
        open={open} 
        onClose={onClose} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 1,
            overflow: 'hidden',
            border: '1px solid',
            borderColor: 'divider'
          }
        }}
      >
      <DialogTitle sx={{ 
        bgcolor: 'primary.main', 
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 3
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'white', color: 'primary.main' }}>
            <span style={{ fontSize: '24px' }}>{'\ud83d\udee1'}</span>
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Control Details
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {control.controlNumber || `CTL-${control.id?.slice(0, 8)}`}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          <span style={{ fontSize: '20px' }}>{'\u2715'}</span>
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 4 }}>
        <Grid container spacing={4}>
          {/* Control Information */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <span style={{ fontSize: '20px' }}>{'\ud83d\udcc4'}</span>
              Control Information
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                  Control Type
                </Typography>
                <Chip
                  label={control.controlTypeName || getControlTypeName(control.controlType, 'en')}
                  size="small"
                  sx={{
                    mt: 0.5,
                    bgcolor: 'primary.lighter',
                    color: 'primary.main',
                    fontWeight: 600
                  }}
                />
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                  Description (English)
                </Typography>
                <Typography variant="body1" sx={{ mt: 0.5, lineHeight: 1.6 }}>
                  {control.description || 'No description provided'}
                </Typography>
              </Box>

              {control.descriptionAr && (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Description (Arabic)
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 0.5, lineHeight: 1.6, direction: 'rtl' }}>
                    {control.descriptionAr}
                  </Typography>
                </Box>
              )}

              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                  Verification Method (English)
                </Typography>
                <Typography variant="body1" sx={{ mt: 0.5, lineHeight: 1.6 }}>
                  {control.verificationMethod || 'Not specified'}
                </Typography>
              </Box>

              {control.verificationMethodAr && (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Verification Method (Arabic)
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 0.5, lineHeight: 1.6, direction: 'rtl' }}>
                    {control.verificationMethodAr}
                  </Typography>
                </Box>
              )}
            </Box>
          </Grid>

          {/* Responsibility & Timeline */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <span style={{ fontSize: '20px' }}>{'\ud83d\udc64'}</span>
              Responsibility & Timeline
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {control.responsibleUserName && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                    {control.responsibleUserName.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Responsible User
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {control.responsibleUserName}
                    </Typography>
                  </Box>
                </Box>
              )}

              {control.responsibleDepartmentName && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main', width: 40, height: 40 }}>
                    <span style={{ fontSize: '20px' }}>{'\ud83c\udfe2'}</span>
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Responsible Department
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {control.responsibleDepartmentName}
                    </Typography>
                  </Box>
                </Box>
              )}

              <Divider sx={{ my: 1 }} />

              {control.startDate && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'info.main', width: 40, height: 40 }}>
                    <span style={{ fontSize: '20px' }}>{'\ud83d\udcc5'}</span>
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Start Date
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {formatDate(control.startDate)}
                    </Typography>
                  </Box>
                </Box>
              )}

              {control.dueDate && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'warning.main', width: 40, height: 40 }}>
                    <span style={{ fontSize: '20px' }}>{'\ud83d\udcc8'}</span>
                  </Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      Due Date
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {formatDate(control.dueDate)}
                    </Typography>
                  </Box>
                </Box>
              )}

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'grey.100', width: 40, height: 40 }}>
                  {getVerificationStatusIcon(control.verificationStatus)}
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Verification Status
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Typography sx={{ fontSize: '20px' }}>
                      {control.verificationStatusColor || 'white'}
                    </Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {control.verificationStatusName || 'Unknown'}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Additional Information */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
              Additional Information
            </Typography>
            
            <Grid container spacing={3}>
              
              <Grid size={{ xs: 12, md: 4 }}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Created
                  </Typography>
                  <Typography variant="body1" fontWeight={500} sx={{ mt: 1 }}>
                    {control.createdAt ? formatDate(control.createdAt) : 'Unknown'}
                  </Typography>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                    Last Updated
                  </Typography>
                  <Typography variant="body1" fontWeight={500} sx={{ mt: 1 }}>
                    {control.updatedAt ? formatDate(control.updatedAt) : 'Not updated'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>

          {/* Attachments */}
          {control.attachments && control.attachments.length > 0 && (
            <Grid size={{ xs: 12 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                Attachments ({control.attachments.length})
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {control.attachments.map((attachment: any, index: number) => (
                  <Chip
                    key={index}
                    label={attachment.fileName || `Document ${index + 1}`}
                    variant="outlined"
                    size="small"
                    icon={<span>{'\ud83d\udcc4'}</span>}
                  />
                ))}
              </Box>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 2, width: '100%', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              variant="contained" 
              color="primary"
              startIcon={<i className="ri-add-line" style={{ fontSize: 16 }} />}
              onClick={handleAddControl}
              disabled={loading}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                px: 2,
                py: 0.75,
                borderRadius: 1,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                '&:hover': {
                  boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                  transform: 'translateY(-1px)'
                },
                '&:disabled': {
                  opacity: 0.6,
                  transform: 'none'
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              Add Control
            </Button>
            <Button 
              variant="outlined" 
              color="warning"
              startIcon={<i className="ri-edit-line" style={{ fontSize: 16 }} />}
              onClick={handleEditControl}
              disabled={loading}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                px: 2,
                py: 0.75,
                borderRadius: 1,
                borderColor: 'warning.main',
                color: 'warning.main',
                '&:hover': {
                  borderColor: 'warning.dark',
                  bgcolor: 'warning.lighter',
                  transform: 'translateY(-1px)',
                  boxShadow: '0 2px 4px rgba(255,152,0,0.2)'
                },
                '&:disabled': {
                  opacity: 0.6,
                  transform: 'none'
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              Edit Control
            </Button>
            <Button 
              variant="outlined" 
              color="error"
              startIcon={<i className="ri-delete-bin-line" style={{ fontSize: 16 }} />}
              onClick={handleDeleteControl}
              disabled={loading}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                px: 2,
                py: 0.75,
                borderRadius: 1,
                borderColor: 'error.main',
                color: 'error.main',
                '&:hover': {
                  borderColor: 'error.dark',
                  bgcolor: 'error.lighter',
                  transform: 'translateY(-1px)',
                  boxShadow: '0 2px 4px rgba(244,67,54,0.2)'
                },
                '&:disabled': {
                  opacity: 0.6,
                  transform: 'none'
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              Delete Control
            </Button>
          </Box>
          <Button 
            onClick={onClose} 
            variant="outlined" 
            sx={{ 
              minWidth: 120,
              textTransform: 'none',
              fontWeight: 500,
              px: 2,
              py: 0.75,
              borderRadius: 1,
              borderColor: 'grey.400',
              color: 'grey.700',
              '&:hover': {
                borderColor: 'grey.600',
                bgcolor: 'grey.50',
                transform: 'translateY(-1px)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              },
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Close
          </Button>
        </Box>
      </DialogActions>
    </Dialog>

      {/* Add Control Dialog */}
      <Dialog open={showAddForm} onClose={() => setShowAddForm(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Control</DialogTitle>
        <DialogContent>
          <RiskControlsForm
            riskId={riskId}
            onSuccess={handleControlAdded}
            onCancel={() => setShowAddForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Control Dialog */}
      <Dialog open={showEditForm} onClose={() => setShowEditForm(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Control</DialogTitle>
        <DialogContent>
          <RiskControlsForm
            riskId={riskId}
            editControl={control}
            onSuccess={handleControlUpdated}
            onCancel={() => setShowEditForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseNotification} 
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </>
  )
}

export default ControlDetailsDialog
