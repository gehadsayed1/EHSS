'use client'

import { useState, useEffect, useCallback } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse, Trash2, Plus, RefreshCw } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import TablePagination from '@mui/material/TablePagination'

import Box from '@mui/material/Box'
import Autocomplete from '@mui/material/Autocomplete'
import type { FilterOptionsState } from '@mui/material'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

import type { FirstAidItem, ItemCatalog } from '@/services/firstAidService'
import {
  getBoxItemsPaged,
  addItem,
  updateItem,
  deleteItem,
  restockItem,
  getItemsCatalogDropdown
} from '@/services/firstAidService'

const filterCatalogOptions = (options: ItemCatalog[], { inputValue }: FilterOptionsState<ItemCatalog>): ItemCatalog[] => {
  const input = inputValue.trim().toLowerCase()

  if (!input) return options

  return options.filter(opt => opt.name.toLowerCase().includes(input) || opt.nameAr.toLowerCase().includes(input))
}

type Props = { boxId: string }

type ItemFormValues = {
  name: string
  nameAr: string
  requiredQuantity: number
  availableQuantity: number
  expiryDate: string
}

type RestockFormValues = {
  quantityAdded: number
  signature: string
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
  const schema = v.object({
    name: v.pipe(v.string(), v.nonEmpty(t.items.validation.name)),
    nameAr: v.pipe(v.string(), v.nonEmpty(t.items.validation.name_ar)),
    requiredQuantity: v.pipe(v.number(), v.minValue(1, t.items.validation.required_quantity)),
    availableQuantity: v.pipe(v.number(), v.minValue(0, t.items.validation.available_quantity)),
    expiryDate: v.pipe(v.string(), v.nonEmpty(t.items.validation.expiry_date))
  })

  const [lockedBySelection, setLockedBySelection] = useState(false)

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
            getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || opt.name : opt.name)}
            filterOptions={filterCatalogOptions}
            onChange={handleCatalogSelect}
            renderOption={(props, opt) => (
              <li {...props} key={opt.id}>
                {locale === 'ar' ? opt.nameAr || opt.name : opt.name}
              </li>
            )}
            renderInput={params => (
              <TextField
                {...params}
                label={t.item_catalog?.select_from_catalog || 'Select from catalog'}
                size='small'
                placeholder={t.item_catalog?.search_placeholder || 'Search...'}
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
              {locale === 'ar' ? item.nameAr || item.name : item.name} — {t.items.fields.available_quantity}:{' '}
              {item.availableQuantity} / {item.requiredQuantity}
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

const ItemsManagement = ({ boxId }: Props) => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const t = dictionary['first_aid']

  const [items, setItems] = useState<FirstAidItem[]>([])
  const [catalogItems, setCatalogItems] = useState<ItemCatalog[]>([])
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)
  const [itemDialogOpen, setItemDialogOpen] = useState(false)
  const [restockDialogOpen, setRestockDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<FirstAidItem | null>(null)

  useEffect(() => {
    getItemsCatalogDropdown()
      .then(setCatalogItems)
      .catch(() => setCatalogItems([]))
  }, [])

  const loadItems = useCallback(() => {
    getBoxItemsPaged(boxId, { page: page + 1, pageSize })
      .then(res => {
        setItems(res.items ?? [])
        setTotalCount(res.totalCount ?? 0)
      })
      .catch(() => { setItems([]); setTotalCount(0) })
  }, [boxId, page, pageSize])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  const handleSaveItem = async (data: ItemFormValues) => {
    if (selectedItem) {
      await updateItem(selectedItem.id, data)
    } else {
      await addItem(boxId, data)
    }

    loadItems()
    setItemDialogOpen(false)
    setSelectedItem(null)
  }

  const handleRestock = async (data: RestockFormValues) => {
    if (!selectedItem) return
    await restockItem(selectedItem.id, { itemId: selectedItem.id, ...data })
    loadItems()
    setRestockDialogOpen(false)
    setSelectedItem(null)
  }

  const handleDelete = async (itemId: string) => {
    await deleteItem(itemId)
    loadItems()
  }

  const getItemStatus = (item: FirstAidItem) => {
    if (item.isExpired) return { label: t.items.status.expired, color: 'error' as const }
    if (item.isExpiringSoon) return { label: t.items.status.expiring_soon, color: 'warning' as const }
    if (item.isLowStock) return { label: t.items.status.low_stock, color: 'warning' as const }

    return { label: t.items.status.ok, color: 'success' as const }
  }

  if (!hasPermission(PERMISSIONS.FIRST_AID.EDIT)) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          gap: 2
        }}
      >
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {t.access_denied.title}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {t.access_denied.manage_items}
        </Typography>
        <Button variant='outlined' onClick={() => router.back()}>
          {t.access_denied.go_back}
        </Button>
      </Box>
    )
  }

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-between items-center'>
              <div className='flex items-center gap-3'>
                <Button
                  variant='text'
                  color='inherit'
                  startIcon={<i className='ri-arrow-left-line' />}
                  onClick={() => router.push(`/${locale}/first-aid/boxes/${boxId}`)}
                  sx={{ minWidth: 'unset', px: 1, mr: 1 }}
                />
                <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                  <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.items.title}</h1>
              </div>
            </div>
          </div>

          <div className='p-6 pt-0'>
            <Card sx={{ boxShadow: 0 }}>
              <CardHeader
                title={t.items.list_title}
                action={
                  <Button
                    variant='contained'
                    startIcon={<Plus size={16} />}
                    onClick={() => {
                      setSelectedItem(null)
                      setItemDialogOpen(true)
                    }}
                  >
                    {t.items.actions.add}
                  </Button>
                }
              />
              <CardContent>
                {items.length === 0 ? (
                  <Typography className='text-center py-6' color='text.secondary'>
                    {dictionary['shared'].No_data_available}
                  </Typography>
                ) : (
                  <div className='flex flex-col gap-3'>
                    {items.map(item => {
                      const status = getItemStatus(item)

                      return (
                        <div
                          key={item.id}
                          className='flex items-center justify-between p-4 border rounded-lg hover:bg-[var(--mui-palette-action-hover)] transition-colors'
                        >
                          <div className='flex-1'>
                            <Typography className='font-medium'>
                              {locale === 'ar' ? item.nameAr || item.name : item.name}
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {t.items.fields.expiry_date}: {new Date(item.expiryDate).toLocaleDateString()}
                            </Typography>
                          </div>

                          <div className='flex items-center gap-4'>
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
                                  onConfirm: () => handleDelete(item.id),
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
              <TablePagination
                component='div'
                count={totalCount}
                page={page}
                rowsPerPage={pageSize}
                rowsPerPageOptions={[10, 25, 50]}
                labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${dictionary['shared'].of} ${count}`}
                onPageChange={(_, newPage) => setPage(newPage)}
                onRowsPerPageChange={e => {
                  setPageSize(parseInt(e.target.value, 10))
                  setPage(0)
                }}
              />
            </Card>
          </div>
        </div>
      </div>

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
    </div>
  )
}

export default ItemsManagement
