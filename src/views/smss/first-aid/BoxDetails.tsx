'use client'

import { useState, useEffect, useCallback, useMemo, type ReactNode } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse, Plus, Trash2, RefreshCw } from 'lucide-react'
import { Controller, useForm, useFieldArray } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Autocomplete from '@mui/material/Autocomplete'
import type { FilterOptionsState } from '@mui/material'

import { useSettings } from '@/@core/hooks/useSettings'
import ExportButton from '@/components/shared/ExportButton'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { DetailPageHeader } from '@/components/detail'
import type { FirstAidBox, FirstAidItem, FirstAidUsage, FirstAidAlert, ItemCatalog } from '@/services/firstAidService'
import {
  getBox,
  getBoxUsages,
  addItem,
  updateItem,
  deleteItem,
  restockItem,
  recordUsage,
  resolveAlert,
  getBoxItems,
  getAlerts,
  getItemsCatalogDropdown
} from '@/services/firstAidService'

import { getUsers, type User } from '@/services/usersService'
import EditBoxDialog from './EditBoxDialog'
import BoxExportDialog from './BoxExportDialog'
import SearchableSelect from './SearchableSelect'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const filterCatalogOptions = (options: ItemCatalog[], { inputValue }: FilterOptionsState<ItemCatalog>): ItemCatalog[] => {
  const input = inputValue.trim().toLowerCase()

  if (!input) return options

  return options.filter(opt => opt.name.toLowerCase().includes(input) || opt.nameAr.toLowerCase().includes(input))
}

type Props = { id: string }

const toggleGroupSx = {
  borderRadius: '100px',
  overflow: 'hidden',
  '& .MuiToggleButton-root': {
    borderColor: 'var(--mui-palette-divider)',
    textTransform: 'none',
    fontSize: '0.875rem'
  },
  '& .MuiToggleButton-root:first-of-type': { borderRadius: '100px 0 0 100px' },
  '& .MuiToggleButton-root:last-of-type': { borderRadius: '0 100px 100px 0' }
}

// ─── Item Dialog ──────────────────────────────────────────────────────────────

type ItemFormValues = {
  name: string
  nameAr: string
  requiredQuantity: number
  availableQuantity: number
  expiryDate: string
}

const ItemDialog = ({
  open,
  onClose,
  onSave,
  initial,
  catalogItems,
  t,
  locale
}: {
  open: boolean
  onClose: () => void
  onSave: (data: ItemFormValues) => Promise<void>
  initial?: FirstAidItem
  catalogItems: ItemCatalog[]
  t: any
  locale: string
}) => {
  const [lockedBySelection, setLockedBySelection] = useState(false)

  const schema = v.object({
    name: v.pipe(v.string(), v.nonEmpty(t.items.validation.name)),
    nameAr: v.pipe(v.string(), v.nonEmpty(t.items.validation.name_ar)),
    requiredQuantity: v.pipe(v.number(), v.minValue(1, t.items.validation.required_quantity)),
    availableQuantity: v.pipe(v.number(), v.minValue(0, t.items.validation.available_quantity)),
    expiryDate: v.pipe(v.string(), v.nonEmpty(t.items.validation.expiry_date))
  })

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<ItemFormValues>({
    resolver: valibotResolver(schema),
    defaultValues: {
      name: initial?.name ?? '',
      nameAr: initial?.nameAr ?? '',
      requiredQuantity: initial?.requiredQuantity ?? 1,
      availableQuantity: initial?.availableQuantity ?? 1,
      expiryDate: initial?.expiryDate?.split('T')[0] ?? ''
    }
  })

  useEffect(() => {
    if (open) {
      setLockedBySelection(false)
      reset({
        name: initial?.name ?? '',
        nameAr: initial?.nameAr ?? '',
        requiredQuantity: initial?.requiredQuantity ?? 1,
        availableQuantity: initial?.availableQuantity ?? 1,
        expiryDate: initial?.expiryDate?.split('T')[0] ?? ''
      })
    }
  }, [open, initial, reset])

  const handleCatalogSelect = (_: any, selected: ItemCatalog | null) => {
    if (selected) {
      setValue('name', selected.name, { shouldValidate: true })
      setValue('nameAr', selected.nameAr, { shouldValidate: true })
      setLockedBySelection(true)
    } else {
      setLockedBySelection(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{initial ? t.items.edit_title : t.items.add_title}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent className='flex flex-col gap-4 pt-2'>
          <Autocomplete
            options={catalogItems}
            getOptionLabel={opt => (locale === 'ar' ? (opt.nameAr || opt.name) : opt.name)}
            filterOptions={filterCatalogOptions}
            onChange={handleCatalogSelect}
            renderOption={(props, opt) => (
              <li {...props} key={opt.id}>
                {locale === 'ar' ? (opt.nameAr || opt.name) : opt.name}
              </li>
            )}
            renderInput={params => (
              <TextField
                {...params}
                label={(t as any).item_catalog?.select_from_catalog || 'Select from catalog'}
                size='small'
                placeholder={(t as any).item_catalog?.search_placeholder || 'Search...'}
              />
            )}
          />
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                label={t.items.fields.name}
                error={!!errors.name}
                helperText={errors.name?.message}
                disabled={lockedBySelection}
                {...field}
              />
            )}
          />
          <Controller
            name='nameAr'
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                label={t.items.fields.name_ar}
                error={!!errors.nameAr}
                helperText={errors.nameAr?.message}
                disabled={lockedBySelection}
                {...field}
              />
            )}
          />
          <div className='grid grid-cols-2 gap-3'>
            <Controller
              name='requiredQuantity'
              control={control}
              render={({ field }) => (
                <TextField
                  fullWidth
                  type='number'
                  label={t.items.fields.required_quantity}
                  error={!!errors.requiredQuantity}
                  helperText={errors.requiredQuantity?.message}
                  {...field}
                  onChange={e => field.onChange(Number(e.target.value))}
                />
              )}
            />
            <Controller
              name='availableQuantity'
              control={control}
              render={({ field }) => (
                <TextField
                  fullWidth
                  type='number'
                  label={t.items.fields.available_quantity}
                  error={!!errors.availableQuantity}
                  helperText={errors.availableQuantity?.message}
                  {...field}
                  onChange={e => field.onChange(Number(e.target.value))}
                />
              )}
            />
          </div>
          <Controller
            name='expiryDate'
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                type='date'
                label={t.items.fields.expiry_date}
                InputLabelProps={{ shrink: true }}
                error={!!errors.expiryDate}
                helperText={errors.expiryDate?.message}
                {...field}
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant='outlined' color='secondary'>
            {t.items.actions.cancel}
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {t.items.actions.save}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

// ─── Restock Dialog ───────────────────────────────────────────────────────────

type RestockFormValues = { quantityAdded: number; signature: string }

const RestockDialog = ({
  open,
  onClose,
  onSave,
  item,
  t,
  locale
}: {
  open: boolean
  onClose: () => void
  onSave: (data: RestockFormValues) => Promise<void>
  item: FirstAidItem | null
  t: any
  locale: string
}) => {
  const schema = v.object({
    quantityAdded: v.pipe(v.number(), v.minValue(1, t.items.validation.quantity_to_add)),
    signature: v.pipe(v.string(), v.nonEmpty(t.items.validation.signature))
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<RestockFormValues>({
    resolver: valibotResolver(schema),
    defaultValues: { quantityAdded: 1, signature: '' }
  })

  useEffect(() => {
    if (open) reset({ quantityAdded: 1, signature: '' })
  }, [open, reset])

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{t.items.restock_title}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent className='flex flex-col gap-4 pt-2'>
          {item && (
            <Typography variant='body2' color='text.secondary'>
              {locale === 'ar' ? (item.nameAr || item.name) : item.name} — {t.items.fields.available_quantity}: {item.availableQuantity} / {item.requiredQuantity}
            </Typography>
          )}
          <Controller
            name='quantityAdded'
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                type='number'
                label={t.items.fields.quantity_to_add}
                error={!!errors.quantityAdded}
                helperText={errors.quantityAdded?.message}
                {...field}
                onChange={e => field.onChange(Number(e.target.value))}
              />
            )}
          />
          <div>
            <Typography variant='body2' className='mb-1'>
              {t.items.fields.signature}
            </Typography>
            <Controller
              name='signature'
              control={control}
              render={({ field }) => <SignaturePadField value={field.value} onChange={field.onChange} />}
            />
            {errors.signature && (
              <Typography variant='caption' color='error'>
                {errors.signature.message}
              </Typography>
            )}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant='outlined' color='secondary'>
            {t.items.actions.cancel}
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {t.items.actions.save}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

// ─── Record Usage Dialog ──────────────────────────────────────────────────────

type UsageFormValues = {
  usageDate: string
  isEmployee: boolean
  employeeId: string
  injuredPersonName: string
  injuredPersonNameAr: string
  injuredPersonIdNumber: string
  injuredPersonCompany: string
  itemsUsed: { itemId: string; itemName: string; quantity: number }[]
  notes: string
  usedBySignature: string
}

const RecordUsageDialog = ({
  open,
  onClose,
  onSave,
  boxId,
  t,
  locale
}: {
  open: boolean
  onClose: () => void
  onSave: () => void
  boxId: string
  t: any
  locale: string
}) => {
  const [employees, setEmployees] = useState<User[]>([])
  const [items, setItems] = useState<FirstAidItem[]>([])

  const schema = v.object({
    usageDate: v.pipe(v.string(), v.nonEmpty(t.usage.validation.usage_date)),
    isEmployee: v.boolean(),
    employeeId: v.string(),
    injuredPersonName: v.string(),
    injuredPersonNameAr: v.string(),
    injuredPersonIdNumber: v.string(),
    injuredPersonCompany: v.string(),
    itemsUsed: v.pipe(
      v.array(
        v.object({
          itemId: v.string(),
          itemName: v.string(),
          quantity: v.pipe(v.number(), v.minValue(1, t.usage.validation.quantity))
        })
      ),
      v.minLength(1, t.usage.validation.items_used)
    ),
    notes: v.string(),
    usedBySignature: v.pipe(v.string(), v.nonEmpty(t.usage.validation.signature))
  })

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<UsageFormValues>({
    resolver: valibotResolver(schema),
    defaultValues: {
      usageDate: new Date().toISOString().slice(0, 16),
      isEmployee: true,
      employeeId: '',
      injuredPersonName: '',
      injuredPersonNameAr: '',
      injuredPersonIdNumber: '',
      injuredPersonCompany: '',
      itemsUsed: [{ itemId: '', itemName: '', quantity: 1 }],
      notes: '',
      usedBySignature: ''
    }
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'itemsUsed' })
  const isEmployee = watch('isEmployee')

  useEffect(() => {
    if (open) {
      reset({
        usageDate: new Date().toISOString().slice(0, 16),
        isEmployee: true,
        employeeId: '',
        injuredPersonName: '',
        injuredPersonNameAr: '',
        injuredPersonIdNumber: '',
        injuredPersonCompany: '',
        itemsUsed: [{ itemId: '', itemName: '', quantity: 1 }],
        notes: '',
        usedBySignature: ''
      })

      getUsers().then(setEmployees).catch(() => setEmployees([]))

      getBoxItems(boxId)
        .then(setItems)
        .catch(() => setItems([]))
    }
  }, [open, boxId, reset])

  const onSubmit = async (data: UsageFormValues) => {
    await recordUsage({ firstAidBoxId: boxId, ...data })
    onSave()
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>{t.usage.title}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className='flex flex-col gap-4 pt-2'>
          <Controller
            name='usageDate'
            control={control}
            render={({ field }) => (
              <TextField
                type='datetime-local'
                fullWidth
                label={t.usage.fields.usage_date}
                InputLabelProps={{ shrink: true }}
                error={!!errors.usageDate}
                helperText={errors.usageDate?.message}
                {...field}
              />
            )}
          />

          <div>
            <Typography variant='body2' className='mb-2'>
              {t.usage.person_type}
            </Typography>
            <ToggleButtonGroup
              exclusive
              value={isEmployee}
              onChange={(_, v) => v !== null && setValue('isEmployee', v)}
              size='small'
              sx={toggleGroupSx}
            >
              <ToggleButton value={true}>{t.usage.employee}</ToggleButton>
              <ToggleButton value={false}>{t.usage.external}</ToggleButton>
            </ToggleButtonGroup>
          </div>

          {isEmployee ? (
            <Controller
              name='employeeId'
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={employees.map(e => ({
                    value: e.id,
                    label: locale === 'ar' ? (e.fullNameAr || e.fullName) : e.fullName
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                  label={t.usage.fields.employee}
                  error={!!errors.employeeId}
                  helperText={errors.employeeId?.message}
                />
              )}
            />
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
              <Controller
                name='injuredPersonName'
                control={control}
                render={({ field }) => (
                  <TextField fullWidth label={t.usage.fields.person_name} {...field} />
                )}
              />
              <Controller
                name='injuredPersonNameAr'
                control={control}
                render={({ field }) => (
                  <TextField fullWidth label={t.usage.fields.person_name_ar} {...field} />
                )}
              />
              <Controller
                name='injuredPersonIdNumber'
                control={control}
                render={({ field }) => (
                  <TextField fullWidth label={t.usage.fields.id_number} {...field} />
                )}
              />
              <Controller
                name='injuredPersonCompany'
                control={control}
                render={({ field }) => (
                  <TextField fullWidth label={t.usage.fields.company} {...field} />
                )}
              />
            </div>
          )}

          <Divider />

          <div>
            <div className='flex justify-between items-center mb-3'>
              <Typography variant='subtitle2'>{t.usage.fields.items_used}</Typography>
              <Button
                variant='outlined'
                size='small'
                startIcon={<Plus size={14} />}
                onClick={() => append({ itemId: '', itemName: '', quantity: 1 })}
              >
                {t.usage.actions.add_item}
              </Button>
            </div>
            {errors.itemsUsed && !Array.isArray(errors.itemsUsed) && (
              <Typography variant='caption' color='error' className='mb-2 block'>
                {(errors.itemsUsed as any)?.message}
              </Typography>
            )}
            <div className='flex flex-col gap-2'>
              {fields.map((field, index) => (
                <div key={field.id} className='grid grid-cols-[1fr_100px_auto] gap-2 items-start'>
                  <Controller
                    name={`itemsUsed.${index}.itemId`}
                    control={control}
                    render={({ field: f }) => (
                      <SearchableSelect
                        options={items.map(i => ({
                          value: i.id,
                          label: locale === 'ar' ? (i.nameAr || i.name) : i.name
                        }))}
                        value={f.value}
                        onChange={f.onChange}
                        onSelect={option => {
                          const found = items.find(i => i.id === option?.value)

                          if (found) setValue(`itemsUsed.${index}.itemName`, locale === 'ar' ? (found.nameAr || found.name) : found.name)
                        }}
                        label={t.usage.fields.item}
                        size='small'
                      />
                    )}
                  />
                  <Controller
                    name={`itemsUsed.${index}.quantity`}
                    control={control}
                    render={({ field: f }) => (
                      <TextField
                        fullWidth
                        size='small'
                        type='number'
                        label={t.usage.fields.quantity}
                        error={!!errors.itemsUsed?.[index]?.quantity}
                        helperText={errors.itemsUsed?.[index]?.quantity?.message}
                        {...f}
                        onChange={e => f.onChange(Number(e.target.value))}
                      />
                    )}
                  />
                  {fields.length > 1 && (
                    <IconButton color='error' size='small' onClick={() => remove(index)}>
                      <Trash2 size={16} />
                    </IconButton>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Controller
            name='notes'
            control={control}
            render={({ field }) => (
              <TextField fullWidth multiline rows={2} label={t.usage.fields.notes} {...field} />
            )}
          />

          <div>
            <Typography variant='body2' className='mb-1'>
              {t.usage.fields.signature}
            </Typography>
            <Controller
              name='usedBySignature'
              control={control}
              render={({ field }) => <SignaturePadField value={field.value} onChange={field.onChange} />}
            />
            {errors.usedBySignature && (
              <Typography variant='caption' color='error'>
                {errors.usedBySignature.message}
              </Typography>
            )}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant='outlined' color='secondary'>
            {t.usage.actions.cancel}
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {t.usage.actions.submit}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

// ─── Resolve Alert Dialog ─────────────────────────────────────────────────────

type ResolveFormValues = { signature: string }

const ResolveAlertDialog = ({
  open,
  onClose,
  onConfirm,
  t
}: {
  open: boolean
  onClose: () => void
  onConfirm: (data: ResolveFormValues) => Promise<void>
  t: any
}) => {
  const schema = v.object({
    signature: v.pipe(v.string(), v.nonEmpty(t.items.validation.signature))
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ResolveFormValues>({
    resolver: valibotResolver(schema),
    defaultValues: { signature: '' }
  })

  useEffect(() => {
    if (open) reset({ signature: '' })
  }, [open, reset])

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{t.alerts.resolve_title}</DialogTitle>
      <form onSubmit={handleSubmit(onConfirm)}>
        <DialogContent className='flex flex-col gap-4 pt-2'>
          <Typography variant='body2' color='text.secondary'>
            {t.alerts.actions.resolveDescription}
          </Typography>
          <div>
            <Typography variant='body2' className='mb-1'>
              {t.items.fields.signature}
            </Typography>
            <Controller
              name='signature'
              control={control}
              render={({ field }) => <SignaturePadField value={field.value} onChange={field.onChange} />}
            />
            {errors.signature && (
              <Typography variant='caption' color='error'>
                {errors.signature.message}
              </Typography>
            )}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant='outlined' color='secondary'>
            {t.alerts.actions.cancel}
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {t.alerts.actions.save}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const BoxDetails = ({ id }: Props) => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const canManageBox = hasPermission(PERMISSIONS.FIRST_AID.MANAGE)
  const canEditItems = hasPermission(PERMISSIONS.FIRST_AID.EDIT)
  const canRecordUsage = hasPermission(PERMISSIONS.FIRST_AID.USE)
  const canViewAlerts = canEditItems || canManageBox
  const canViewUsageHistory = canEditItems || canManageBox

  const t = dictionary['first_aid']

  const [box, setBox] = useState<FirstAidBox | null>(null)
  const [usages, setUsages] = useState<FirstAidUsage[]>([])
  const [alerts, setAlerts] = useState<FirstAidAlert[]>([])
  const [catalogItems, setCatalogItems] = useState<ItemCatalog[]>([])
  const [activeTab, setActiveTab] = useState(0)

  // Item dialog state
  const [itemDialogOpen, setItemDialogOpen] = useState(false)
  const [restockDialogOpen, setRestockDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<FirstAidItem | null>(null)

  // Usage dialog state
  const [recordUsageOpen, setRecordUsageOpen] = useState(false)

  // Alert resolve state
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState<FirstAidAlert | null>(null)

  // Edit box dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  // Export dialog state
  const [exportDialogOpen, setExportDialogOpen] = useState(false)

  const reloadBox = useCallback(() => {
    getBox(id)
      .then(setBox)
      .catch(() => setBox(null))
  }, [id])

  const reloadUsages = useCallback(() => {
    getBoxUsages(id)
      .then(setUsages)
      .catch(() => setUsages([]))
  }, [id])

  const reloadAlerts = useCallback(() => {
    getAlerts(id)
      .then(data => setAlerts(data.filter(a => a.status === 0)))
      .catch(() => setAlerts([]))
  }, [id])

  useEffect(() => {
    reloadBox()
    reloadUsages()
    reloadAlerts()
    getItemsCatalogDropdown().then(setCatalogItems).catch(() => setCatalogItems([]))
  }, [reloadBox, reloadUsages, reloadAlerts])

  const activeAlerts = alerts

  // Item handlers
  const handleSaveItem = async (data: ItemFormValues) => {
    if (selectedItem) {
      await updateItem(selectedItem.id, data)
    } else {
      await addItem(id, data)
    }

    reloadBox()
    setItemDialogOpen(false)
    setSelectedItem(null)
  }

  const handleRestock = async (data: RestockFormValues) => {
    if (!selectedItem) return
    await restockItem(selectedItem.id, { itemId: selectedItem.id, ...data })
    reloadBox()
    setRestockDialogOpen(false)
    setSelectedItem(null)
  }

  const handleDeleteItem = async (itemId: string) => {
    await deleteItem(itemId)
    reloadBox()
  }

  // Resolve alert handler
  const handleResolve = async (formData: ResolveFormValues) => {
    if (!selectedAlert) return
    await resolveAlert(selectedAlert.id, { alertId: selectedAlert.id, signature: formData.signature })
    reloadBox()
    reloadAlerts()
    setResolveDialogOpen(false)
    setSelectedAlert(null)
  }

  const getItemStatus = (item: FirstAidItem) => {
    if (item.isExpired) return { label: t.items.status.expired, color: 'error' as const }
    if (item.isExpiringSoon) return { label: t.items.status.expiring_soon, color: 'warning' as const }
    if (item.isLowStock) return { label: t.items.status.low_stock, color: 'warning' as const }

    return { label: t.items.status.ok, color: 'success' as const }
  }

  const tabLabel = (icon: string, text: string) => (
    <span className='flex items-center gap-1.5'>
      <i className={`${icon} text-base`} />
      {text}
    </span>
  )

  const availableTabs = useMemo(() => {
    const tabs: Array<{ id: string; label: ReactNode }> = [
      { id: 'overview', label: tabLabel('ri-dashboard-line', t.boxes.tabs.overview) }
    ]

    if (canEditItems) {
      tabs.push({ id: 'items', label: tabLabel('ri-medicine-bottle-line', t.boxes.tabs.items) })
    }

    if (canRecordUsage) {
      tabs.push({ id: 'usages', label: tabLabel('ri-history-line', t.boxes.tabs.usages) })
    }

    if (canViewAlerts) {
      tabs.push({ id: 'alerts', label: tabLabel('ri-alarm-warning-line', t.boxes.tabs.alerts) })
    }

    return tabs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canEditItems, canRecordUsage, canViewAlerts, t])

  useEffect(() => {
    if (activeTab >= availableTabs.length) setActiveTab(0)
  }, [availableTabs.length, activeTab])

  const activeTabId = availableTabs[activeTab]?.id

  const boxExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'boxNumber', label: 'Box #', width: 18 },
    { key: 'locationName', label: 'Location', width: 22 },
    { key: 'responsibleUserName', label: 'Responsible', width: 20 },
    { key: 'lastInspectionDate', label: 'Last Inspection', width: 18, format: 'date' as const },
    { key: (row: any) => row.isActive ? 'Active' : 'Inactive', label: 'Status', width: 12 }
  ]

  const boxItemExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'itemName', label: 'Item Name', width: 25 },
    { key: 'itemNameAr', label: 'Item Name (AR)', width: 25 },
    { key: 'requiredQuantity', label: 'Required', width: 10 },
    { key: 'availableQuantity', label: 'Available', width: 10 },
    { key: 'expiryDate', label: 'Expiry Date', width: 16, format: 'date' as const }
  ]

  const boxUsageExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'itemName', label: 'Item', width: 22 },
    { key: 'quantity', label: 'Qty', width: 8 },
    { key: 'usedByName', label: 'Used By', width: 20 },
    { key: 'usedAt', label: 'Used At', width: 18, format: 'date' as const }
  ]

  const boxAlertExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'itemName', label: 'Item', width: 22 },
    { key: 'alertType', label: 'Type', width: 16 },
    { key: 'message', label: 'Message', width: 30 },
    { key: 'createdAt', label: 'Created', width: 18, format: 'date' as const }
  ]

  const fetchBoxExport = async () => {
    if (!box) return []
    const rows: any[] = []

    rows.push({ _section: 'Overview', ...box })

    ;(box.items ?? []).forEach((item: any) => {
      rows.push({ _section: 'Items', ...item })
    })

    ;(usages ?? []).forEach((u: any) => {
      rows.push({ _section: 'Usages', ...u })
    })

    ;(alerts ?? []).forEach((a: any) => {
      rows.push({ _section: 'Alerts', ...a })
    })

    return rows
  }

  const boxDetailMergedColumns = [
    ...boxExportColumns,
    ...boxItemExportColumns,
    ...boxUsageExportColumns,
    ...boxAlertExportColumns
  ]

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <Box sx={{ px: 8, py: 4, mb: 6 }}>
            <DetailPageHeader
              title={box?.boxNumber ?? t.boxes.details_title}
              status={{ label: box?.isActive ? t.boxes.active : t.boxes.inactive, color: box?.isActive ? 'success' : 'secondary' }}
              subtitle={
                locale === 'ar' ? (box?.locationNameAr || box?.locationName) : box?.locationName
              }
              icon={<HeartPulse size={28} style={{ color: 'white' }} />}
              backHref={`/${locale}/first-aid/boxes`}
              actions={
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <ExportButton
                    fetcher={fetchBoxExport}
                    columns={boxDetailMergedColumns}
                    filename={`first-aid-box-${box?.boxNumber ?? id}-details`}
                    sheetName='Box Details'
                    title={`First Aid Box ${box?.boxNumber ?? id} - Full Details`}
                    langValue={locale as string}
                    buttonLabel='Excel'
                  />
                  <Button
                    variant='outlined'
                    color='secondary'
                    startIcon={<i className='ri-printer-line' />}
                    onClick={() => setExportDialogOpen(true)}
                  >
                    {(dictionary['shared'] as any).Export ?? 'Export'}
                  </Button>
                  <PermissionGate permission={PERMISSIONS.FIRST_AID.MANAGE}>
                    <Button
                      variant='outlined'
                      color='primary'
                      startIcon={<i className='ri-edit-box-line' />}
                      onClick={() => setEditDialogOpen(true)}
                    >
                      {t.boxes.actions.edit}
                    </Button>
                  </PermissionGate>
                </Box>
              }
            />
          </Box>

          <div className='p-6 pt-0'>
            {/* Summary Cards */}
            <Grid container spacing={4} className='mb-6'>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.status}
                    </Typography>
                    <Chip
                      label={box?.isActive ? t.boxes.active : t.boxes.inactive}
                      color={box?.isActive ? 'success' : 'default'}
                      size='small'
                      variant='tonal'
                    />
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.responsible}
                    </Typography>
                    <Typography className='font-medium'>
                      {locale === 'ar'
                        ? (box?.responsibleUserNameAr || box?.responsibleUserName) ?? '—'
                        : box?.responsibleUserName ?? '—'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.last_inspection}
                    </Typography>
                    <Typography className='font-medium'>
                      {box?.lastInspectionDate ? new Date(box.lastInspectionDate).toLocaleDateString() : '—'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.alerts_count}
                    </Typography>
                    {activeAlerts.length > 0 ? (
                      <Chip label={activeAlerts.length} color='error' size='small' />
                    ) : (
                      <Chip label='0' color='success' size='small' variant='tonal' />
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Tabs */}
            <Card sx={{ boxShadow: 0 }}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
                  {availableTabs.map(tab => (
                    <Tab key={tab.id} label={tab.label} />
                  ))}
                </Tabs>
              </Box>

              {/* Overview Tab */}
              {activeTabId === 'overview' && (
                <CardContent>
                  <Grid container spacing={4}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.box_number}
                      </Typography>
                      <Typography className='font-medium'>{box?.boxNumber}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.location}
                      </Typography>
                      <Typography className='font-medium'>
                        {locale === 'ar' ? (box?.locationNameAr || box?.locationName) : box?.locationName}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.responsible}
                      </Typography>
                      <Typography className='font-medium'>
                        {locale === 'ar'
                          ? (box?.responsibleUserNameAr || box?.responsibleUserName)
                          : box?.responsibleUserName}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.last_inspection}
                      </Typography>
                      <Typography className='font-medium'>
                        {box?.lastInspectionDate ? new Date(box.lastInspectionDate).toLocaleDateString() : '—'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              )}

              {/* Items Tab — SafetyManager & SafetyOfficer (FirstAid.Edit) */}
              {activeTabId === 'items' && (
                <CardContent>
                  <div className='flex justify-end mb-4'>
                    <Button
                      variant='contained'
                      size='small'
                      startIcon={<Plus size={16} />}
                      onClick={() => {
                        setSelectedItem(null)
                        setItemDialogOpen(true)
                      }}
                    >
                      {t.items.actions.add}
                    </Button>
                  </div>
                  {(box?.items ?? []).length === 0 ? (
                    <Typography className='text-center py-6' color='text.secondary'>
                      {dictionary['shared'].No_data_available}
                    </Typography>
                  ) : (
                    <div className='flex flex-col gap-3'>
                      {box?.items.map(item => {
                        const status = getItemStatus(item)

                        return (
                          <div
                            key={item.id}
                            className='flex items-center justify-between p-3 border rounded-lg hover:bg-[var(--mui-palette-action-hover)] transition-colors'
                          >
                            <div className='flex-1'>
                              <Typography className='font-medium'>
                                {locale === 'ar' ? (item.nameAr || item.name) : item.name}
                              </Typography>
                              <Typography variant='caption' color='text.secondary'>
                                {t.items.fields.expiry_date}: {new Date(item.expiryDate).toLocaleDateString()}
                              </Typography>
                            </div>
                            <div className='flex items-center gap-3'>
                              <div className='text-end'>
                                <Typography variant='body2' color='text.secondary'>
                                  {t.items.fields.available_quantity}
                                </Typography>
                                <Typography className='font-medium'>
                                  {item.availableQuantity} / {item.requiredQuantity}
                                </Typography>
                              </div>
                              <Chip label={status.label} color={status.color} size='small' />
                              <div className='flex gap-1'>
                                <IconButton
                                  size='small'
                                  className='text-info'
                                  title={t.items.actions.restock}
                                  onClick={() => {
                                    setSelectedItem(item)
                                    setRestockDialogOpen(true)
                                  }}
                                >
                                  <RefreshCw size={16} />
                                </IconButton>
                                <IconButton
                                  size='small'
                                  className='text-warning'
                                  onClick={() => {
                                    setSelectedItem(item)
                                    setItemDialogOpen(true)
                                  }}
                                >
                                  <i className='ri-edit-box-line text-[18px]' />
                                </IconButton>
                                <OpenDialogOnElementClick
                                  element={IconButton}
                                  elementProps={{
                                    size: 'small',
                                    className: 'text-error',
                                    children: <Trash2 size={16} />
                                  }}
                                  dialog={ConfirmDialog}
                                  dialogProps={{
                                    title: t.items.actions.deleteTitle,
                                    description: t.items.actions.deleteDescription,
                                    onConfirm: () => handleDeleteItem(item.id),
                                    icon: Trash2,
                                    btnColor: 'error'
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              )}

              {/* Usages Tab — users with FirstAid.Use */}
              {activeTabId === 'usages' && (
                <CardContent>
                  <div className={`flex ${canViewUsageHistory ? 'justify-between' : 'justify-end'} items-center mb-4`}>
                    {canViewUsageHistory && <Typography variant='h6'>{t.usage.history_title}</Typography>}
                    <Button
                      variant='contained'
                      size='small'
                      startIcon={<Plus size={16} />}
                      onClick={() => setRecordUsageOpen(true)}
                    >
                      {t.usage.title}
                    </Button>
                  </div>
                  {canViewUsageHistory && (
                    usages.length === 0 ? (
                      <Typography className='text-center py-6' color='text.secondary'>
                        {dictionary['shared'].No_data_available}
                      </Typography>
                    ) : (
                      usages.map(usage => (
                        <div key={usage.id} className='p-3 border rounded-lg mb-2'>
                          <div className='flex justify-between items-start'>
                            <div>
                              <Typography className='font-medium'>
                                {usage.isEmployee
                                  ? (locale === 'ar' ? (usage.employeeNameAr || usage.employeeName) : usage.employeeName)
                                  : (locale === 'ar' ? (usage.injuredPersonNameAr || usage.injuredPersonName) : usage.injuredPersonName)}
                              </Typography>
                              <Typography variant='body2' color='text.secondary'>
                                {new Date(usage.usageDate).toLocaleString()}
                              </Typography>
                              {usage.itemsUsed?.length > 0 && (
                                <Typography variant='caption' color='text.secondary'>
                                  {usage.itemsUsed.map(i => `${locale === 'ar' ? (i.itemNameAr || i.itemName) : i.itemName} × ${i.quantity}`).join(', ')}
                                </Typography>
                              )}
                            </div>
                            <Chip
                              label={usage.isEmployee ? t.usage.employee : t.usage.external}
                              color={usage.isEmployee ? 'primary' : 'default'}
                              size='small'
                              variant='tonal'
                            />
                          </div>
                          {usage.notes && (
                            <Typography variant='body2' className='mt-1' color='text.secondary'>
                              {usage.notes}
                            </Typography>
                          )}
                        </div>
                      ))
                    )
                  )}
                </CardContent>
              )}

              {/* Alerts Tab */}
              {activeTabId === 'alerts' && (
                <CardContent>
                  {activeAlerts.length === 0 ? (
                    <Typography className='text-center py-6' color='text.secondary'>
                      {dictionary['shared'].No_data_available}
                    </Typography>
                  ) : (
                    activeAlerts.map(alert => (
                      <div key={alert.id} className='p-3 border border-error rounded-lg mb-2'>
                        <div className='flex justify-between items-center'>
                          <div>
                            <Typography className='font-medium'>
                              {locale === 'ar'
                                ? (alert.firstAidItemNameAr || alert.firstAidItemName)
                                : alert.firstAidItemName}
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {locale === 'ar'
                                ? (alert.messageAr || alert.message)
                                : (alert.message || alert.messageAr)}
                            </Typography>
                          </div>
                          <div className='flex items-center gap-2'>
                            <Chip
                              label={(() => {
                                const keyMap: Record<number, 'LowStock' | 'Expiring' | 'Expired'> = { 0: 'LowStock', 1: 'Expiring', 2: 'Expired' }
                                const key = keyMap[alert.alertType]

                                return key ? t.alerts.types[key] : alert.alertTypeName
                              })()}
                              color='error'
                              size='small'
                            />
                            {canEditItems && (
                              <Button
                                variant='outlined'
                                color='success'
                                size='small'
                                onClick={() => {
                                  setSelectedAlert(alert)
                                  setResolveDialogOpen(true)
                                }}
                              >
                                {t.alerts.actions.resolve}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <BoxExportDialog
        open={exportDialogOpen}
        box={box}
        onClose={() => setExportDialogOpen(false)}
      />

      <EditBoxDialog
        open={editDialogOpen}
        id={id}
        onClose={() => setEditDialogOpen(false)}
        onSuccess={reloadBox}
      />

      <ItemDialog
        open={itemDialogOpen}
        onClose={() => {
          setItemDialogOpen(false)
          setSelectedItem(null)
        }}
        onSave={handleSaveItem}
        initial={selectedItem ?? undefined}
        catalogItems={catalogItems}
        t={t}
        locale={String(locale)}
      />

      <RestockDialog
        open={restockDialogOpen}
        onClose={() => {
          setRestockDialogOpen(false)
          setSelectedItem(null)
        }}
        onSave={handleRestock}
        item={selectedItem}
        t={t}
        locale={String(locale)}
      />

      <RecordUsageDialog
        open={recordUsageOpen}
        onClose={() => setRecordUsageOpen(false)}
        onSave={reloadUsages}
        boxId={id}
        t={t}
        locale={String(locale)}
      />

      <ResolveAlertDialog
        open={resolveDialogOpen}
        onClose={() => {
          setResolveDialogOpen(false)
          setSelectedAlert(null)
        }}
        onConfirm={handleResolve}
        t={t}
      />
    </div>
  )
}

export default BoxDetails
