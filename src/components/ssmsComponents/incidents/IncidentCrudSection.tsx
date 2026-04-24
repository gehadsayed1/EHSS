import { useState } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  TextField,
  MenuItem,
  Tooltip
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'

export type CrudColumn<TItem> = {
  header: string
  render: (item: TItem) => React.ReactNode
  width?: number | string
}

export type CrudFieldConfig<TPayload> = {
  name: keyof TPayload
  key?: string
  label: string
  type: 'text' | 'select' | 'textarea' | 'number' | 'custom'
  options?: { value: string | number; label: string }[]
  gridCols?: number
  disabled?: boolean
  placeholder?: string
  hidden?: boolean | ((watch: any, watchedValues: any) => boolean)
  render?: (
    field: any,
    form: {
      control: any
      getValues: any
      setValue: any
      watch: any
    },
    errors: any
  ) => React.ReactNode
}

interface Props<TItem extends { id: string }, TPayload extends object> {
  incidentId: string
  title: string
  icon: string
  iconBgColor?: string
  iconColor?: string
  addLabel: string
  entityLabel: string
  noDataMessage?: string
  loadingMessage?: string
  columns: CrudColumn<TItem>[]
  formSchema: any
  defaultFormValues: TPayload
  fields: CrudFieldConfig<TPayload>[]
  useData: (incidentId: string) => { data: TItem[]; loading: boolean; refetch: () => Promise<void> }
  createService: (incidentId: string, data: TPayload) => Promise<void>
  updateService: (id: string, data: TPayload) => Promise<void>
  deleteService: (id: string) => Promise<void>
  getItemName: (item: TItem) => string
  mapItemToFormValues: (item: TItem) => TPayload
  splitLayout?: boolean
  addPermission?: string
  editPermission?: string
  deletePermission?: string
  onExport?: () => void
  exporting?: boolean
}

const IncidentCrudSection = <TItem extends { id: string }, TPayload extends object>({
  incidentId,
  title,
  icon,
  iconBgColor = 'primary.lighter',
  iconColor = 'primary.main',
  addLabel,
  entityLabel,
  noDataMessage,
  loadingMessage,
  columns,
  formSchema,
  defaultFormValues,
  fields,
  useData,
  createService,
  updateService,
  deleteService,
  getItemName,
  mapItemToFormValues,
  splitLayout = false,
  addPermission,
  editPermission,
  deletePermission,
  onExport,
  exporting = false
}: Props<TItem, TPayload>) => {
  const { lang } = useParams()
  const isArabic = lang === 'ar'
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const { hasPermission } = useAppPermission()

  const canAdd = !addPermission || hasPermission(addPermission)
  const canEdit = !editPermission || hasPermission(editPermission)
  const canDelete = !deletePermission || hasPermission(deletePermission)
  const showActions = canEdit || canDelete

  const { data, loading, refetch } = useData(incidentId)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [editingItem, setEditingItem] = useState<TItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<TItem | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    watch,
    formState: { errors }
  } = useForm<TPayload>({
    // @ts-ignore - Generic form values and schema
    resolver: valibotResolver(formSchema),
    defaultValues: defaultFormValues as any
  })

  // Watch values reactively for conditional visibility
  const watchedValues = watch()

  const handleAdd = () => {
    setEditingItem(null)
    reset(defaultFormValues as any)
    setFormOpen(true)
  }

  const handleEdit = (item: TItem) => {
    setEditingItem(item)
    reset(mapItemToFormValues(item) as any)
    setFormOpen(true)
  }

  const handleFormClose = () => {
    if (saving) return
    setFormOpen(false)
    setEditingItem(null)
  }

  const onSubmit = async (values: TPayload) => {
    setSaving(true)

    try {
      if (editingItem) {
        await updateService(editingItem.id, values)
        toast.success(shared.UpdatedSuccessfully || (isArabic ? 'تم التحديث بنجاح' : 'Updated successfully'))
      } else {
        await createService(incidentId, values)
        toast.success(shared.SavedSuccessfully || (isArabic ? 'تم الحفظ بنجاح' : 'Saved successfully'))
      }

      setFormOpen(false)
      setEditingItem(null)
      await refetch()
    } catch (error) {
      console.error(`Failed to save ${entityLabel}:`, error)
      toast.error(shared.ErrorSaving || (isArabic ? 'حدث خطأ أثناء الحفظ' : 'Error saving'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingItem) return

    setDeleting(true)

    try {
      await deleteService(deletingItem.id)
      setDeletingItem(null)
      await refetch()
    } catch (error) {
      console.error(`Failed to delete ${entityLabel}:`, error)
    } finally {
      setDeleting(false)
    }
  }

  // Helper for translating with variables
  const t = (str: string, variables: Record<string, string>) => {
    let result = str

    Object.entries(variables).forEach(([key, value]) => {
      result = result.replace(`{${key}}`, value)
    })

    return result
  }

  return (
    <Box>
      <Box
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 4, flexWrap: 'wrap' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '8px',
              bgcolor: iconBgColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: iconColor
            }}
          >
            <i className={icon} style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {title}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {shared.TotalCases || 'Total cases'}: {data?.length || 0}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {onExport && (
            <Tooltip title={shared.Export || 'Export'}>
              <IconButton
                onClick={onExport}
                disabled={exporting}
                sx={{
                  bgcolor: 'action.selected',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                {exporting ? <CircularProgress size={20} color='inherit' /> : <i className='ri-file-pdf-line' />}
              </IconButton>
            </Tooltip>
          )}

          {canAdd && (
            <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={handleAdd}>
              {addLabel}
            </Button>
          )}
        </Box>
      </Box>

      <Box sx={{ overflowX: 'auto', borderRadius: '6px', border: '1px solid', borderColor: 'divider' }}>
        <Table size='medium'>
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>
              {columns.map((col, index) => (
                <TableCell
                  key={index}
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    fontSize: '0.75rem',
                    letterSpacing: '0.5px',
                    width: col.width
                  }}
                >
                  {col.header}
                </TableCell>
              ))}
              {showActions && (
                <TableCell
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    fontSize: '0.75rem',
                    letterSpacing: '0.5px',
                    width: 130
                  }}
                >
                  {shared.Actions || 'Actions'}
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length + 1}>
                  <Box sx={{ py: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
                    <CircularProgress size={20} />
                    <Typography variant='body2' color='text.secondary'>
                      {loadingMessage || `${shared.Loading || 'Loading'}...`}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (data?.length || 0) === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + 1}>
                  <Box sx={{ py: 8, textAlign: 'center' }}>
                    <i
                      className='ri-information-line'
                      style={{ fontSize: 36, color: 'var(--mui-palette-text-disabled)' }}
                    />
                    <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
                      {noDataMessage || shared.No_data_available || 'No data available'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              (data || []).map(item => (
                <TableRow key={item.id} hover>
                  {columns.map((col, index) => (
                    <TableCell key={index}>{col.render(item)}</TableCell>
                  ))}
                  {showActions && (
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {canEdit && (
                          <IconButton size='small' onClick={() => handleEdit(item)} aria-label={shared.Edit || 'Edit'}>
                            <i className='ri-edit-box-line' />
                          </IconButton>
                        )}
                        {canDelete && (
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => setDeletingItem(item)}
                            aria-label={shared.Delete || 'Delete'}
                          >
                            <i className='ri-delete-bin-line' />
                          </IconButton>
                        )}
                      </Box>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Box>

      <Dialog open={formOpen} onClose={handleFormClose} fullWidth maxWidth={splitLayout ? 'lg' : 'sm'}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <i className={icon} style={{ fontSize: 24, color: 'var(--mui-palette-primary-main)' }} />
          {editingItem
            ? t(shared.EditEntity || 'Edit {entity}', { entity: entityLabel })
            : t(shared.AddEntity || 'Add {entity}', { entity: entityLabel })}
        </DialogTitle>
        <DialogContent sx={{ pb: 6 }}>
          {splitLayout ? (
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 8, pt: 2 }}>
              {/* Left Panel: Large visual fields (e.g., Body Map) */}
              <Box
                sx={{
                  flex: { md: 1.3 },
                  width: '100%',
                  borderRight: { md: '1px solid' },
                  borderColor: 'divider',
                  pr: { md: 8 }
                }}
              >
                {fields
                  .filter(f => f.gridCols === 12 || f.type === 'custom')
                  .filter(f => f.name === 'bodyArea') // Specifically target bodyArea for the left
                  .map(field => (
                    <Box key={(field.key || field.name) as string} sx={{ mb: 4 }}>
                      <Controller
                        name={field.name as any}
                        control={control as any}
                        render={({ field: controllerField }) => {
                          if (field.type === 'custom' && field.render) {
                            return <>{field.render(controllerField, { getValues, setValue, control, watch }, errors)}</>
                          }

                          return <></> // Ensure an element is returned
                        }}
                      />
                    </Box>
                  ))}
              </Box>

              {/* Right Panel: Standard form fields */}
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
                  {fields
                    .filter(f => f.name !== 'bodyArea')
                    .filter(f => {
                      if (!f.hidden) return true

                      if (typeof f.hidden === 'function') {
                        return !f.hidden(watch, watchedValues)
                      }

                      return !f.hidden
                    })
                    .map(field => (
                      <Box
                        key={(field.key || field.name) as string}
                        sx={{ gridColumn: field.gridCols ? `span ${field.gridCols}` : 'span 1' }}
                      >
                        <Controller
                          name={field.name as any}
                          control={control as any}
                          render={({ field: controllerField }) => {
                            if (field.type === 'custom' && field.render) {
                              return (
                                <>{field.render(controllerField, { getValues, setValue, control, watch }, errors)}</>
                              )
                            }

                            return (
                              <TextField
                                {...controllerField}
                                value={controllerField.value ?? ''}
                                select={field.type === 'select'}
                                fullWidth
                                variant='filled'
                                label={field.label}
                                multiline={field.type === 'textarea'}
                                rows={field.type === 'textarea' ? 3 : 1}
                                disabled={field.disabled}
                                placeholder={field.placeholder}
                                error={Boolean((errors as any)[field.name])}
                                helperText={((errors as any)[field.name] as any)?.message}
                                onChange={e => {
                                  const val =
                                    field.type === 'number' || field.type === 'select'
                                      ? isNaN(Number(e.target.value))
                                        ? e.target.value
                                        : Number(e.target.value)
                                      : e.target.value

                                  controllerField.onChange(val)
                                }}
                              >
                                {field.type === 'select' && [
                                  <MenuItem key='placeholder' value='' disabled>
                                    <em>{field.placeholder || shared.Select || 'Select...'}</em>
                                  </MenuItem>,
                                  ...(field.options || []).map((opt, i) => (
                                    <MenuItem key={opt.value ?? i} value={opt.value ?? ''}>
                                      {opt.label}
                                    </MenuItem>
                                  ))
                                ]}
                              </TextField>
                            )
                          }}
                        />
                      </Box>
                    ))}
                </Box>
              </Box>
            </Box>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3, pt: 1 }}>
              {fields
                .filter(f => {
                  if (!f.hidden) return true

                  if (typeof f.hidden === 'function') {
                    return !f.hidden(watch, watchedValues)
                  }

                  return !f.hidden
                })
                .map(field => (
                  <Box
                    key={(field.key || field.name) as string}
                    sx={{ gridColumn: field.gridCols ? `span ${field.gridCols}` : 'span 1' }}
                  >
                    <Controller
                      name={field.name as any}
                      control={control as any}
                      render={({ field: controllerField }) => {
                        if (field.type === 'custom' && field.render) {
                          return <>{field.render(controllerField, { getValues, setValue, control, watch }, errors)}</>
                        }

                        return (
                          <TextField
                            {...controllerField}
                            value={controllerField.value ?? ''}
                            select={field.type === 'select'}
                            fullWidth
                            variant='filled'
                            label={field.label}
                            multiline={field.type === 'textarea'}
                            rows={field.type === 'textarea' ? 3 : 1}
                            disabled={field.disabled}
                            placeholder={field.placeholder}
                            error={Boolean((errors as any)[field.name])}
                            helperText={((errors as any)[field.name] as any)?.message}
                            onChange={e => {
                              const val =
                                field.type === 'number' || field.type === 'select'
                                  ? isNaN(Number(e.target.value))
                                    ? e.target.value
                                    : Number(e.target.value)
                                  : e.target.value

                              controllerField.onChange(val)
                            }}
                          >
                            {field.type === 'select' && [
                              <MenuItem key='placeholder' value='' disabled>
                                <em>{field.placeholder || shared.Select || 'Select...'}</em>
                              </MenuItem>,
                              ...(field.options || []).map((opt, i) => (
                                <MenuItem key={opt.value ?? i} value={opt.value ?? ''}>
                                  {opt.label}
                                </MenuItem>
                              ))
                            ]}
                          </TextField>
                        )
                      }}
                    />
                  </Box>
                ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={handleFormClose} disabled={saving}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button variant='contained' onClick={handleSubmit(onSubmit)} disabled={saving}>
            {saving ? (
              <CircularProgress size={18} color='inherit' />
            ) : editingItem ? (
              shared.Update || t(shared.UpdateEntity || 'Update {entity}', { entity: entityLabel })
            ) : (
              shared.Add || t(shared.AddEntity || 'Add {entity}', { entity: entityLabel })
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(deletingItem)}
        onClose={() => (!deleting ? setDeletingItem(null) : undefined)}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle>{t(shared.DeleteConfirmTitle || 'Delete {entity}', { entity: entityLabel })}</DialogTitle>
        <DialogContent>
          <Typography>
            {deletingItem
              ? t(shared.DeleteConfirmMessage || 'Are you sure you want to delete {entity} record for {item}?', {
                  entity: entityLabel,
                  item: getItemName(deletingItem)
                })
              : ''}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setDeletingItem(null)} disabled={deleting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button variant='contained' color='error' onClick={handleDelete} disabled={deleting}>
            {deleting ? <CircularProgress size={18} color='inherit' /> : shared.Delete || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default IncidentCrudSection
