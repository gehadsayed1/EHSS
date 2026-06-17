'use client'

import { useState, useEffect, useCallback } from 'react'

import { useParams } from 'next/navigation'

import {
  Card,
  CardHeader,
  CardContent,
  Button,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  CircularProgress,
  Collapse,
  Chip,
  Tooltip
} from '@mui/material'
import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { getCategoriesTree, createCategory, updateCategory, deleteCategory } from '@/services/documentLibraryService'
import type { DocumentCategory, CreateCategoryPayload } from '@/types/smss/documentLibraryTypes'

interface CategoryFormState {
  open: boolean
  mode: 'create' | 'edit'
  parentId?: string
  parentName?: string
  editTarget?: DocumentCategory
}

const CategoryRow = ({
  category,
  level,
  onAdd,
  onEdit,
  onDelete,
  canManage
}: {
  category: DocumentCategory
  level: number
  onAdd: (parentId: string, parentName: string) => void
  onEdit: (cat: DocumentCategory) => void
  onDelete: (id: string) => void
  canManage: boolean
}) => {
  const [expanded, setExpanded] = useState(true)
  const dictionary = useDictionary()
  const dl = dictionary['documentLibrary']
  const { lang } = useParams()
  const hasChildren = category.subCategories && category.subCategories.length > 0
  const displayName = lang === 'ar' ? category.nameAr : category.name

  return (
    <>
      <tr>
        <td style={{ paddingLeft: `${level * 24 + 12}px` }}>
          <div className='flex items-center gap-2'>
            {hasChildren ? (
              <IconButton size='small' onClick={() => setExpanded(!expanded)}>
                <i className={`ri-arrow-${expanded ? 'down' : 'right'}-s-line text-sm`} />
              </IconButton>
            ) : (
              <span className='w-8' />
            )}
            <i className={`ri-folder-${hasChildren ? '2' : 'line'}-line text-warning`} />
            <Typography variant='body2' className='font-medium'>
              {displayName}
            </Typography>
            {category.documentsCount !== undefined && (
              <Chip label={category.documentsCount} size='small' variant='outlined' color='primary' />
            )}
          </div>
        </td>
        <td>
          {canManage && (
            <div className='flex items-center gap-1'>
              <Tooltip title={dl?.addSubCategory || 'إضافة تصنيف فرعي'}>
                <IconButton size='small' color='primary' onClick={() => onAdd(category.id, category.nameAr)}>
                  <i className='ri-folder-add-line text-lg' />
                </IconButton>
              </Tooltip>
              <Tooltip title={dl?.edit || 'تعديل'}>
                <IconButton size='small' color='secondary' onClick={() => onEdit(category)}>
                  <i className='ri-edit-box-line text-lg' />
                </IconButton>
              </Tooltip>
              <Tooltip title={dl?.delete || 'حذف'}>
                <IconButton size='small' color='error' onClick={() => onDelete(category.id)}>
                  <i className='ri-delete-bin-line text-lg' />
                </IconButton>
              </Tooltip>
            </div>
          )}
        </td>
      </tr>
      {hasChildren && (
        <tr>
          <td colSpan={3} style={{ padding: 0 }}>
            <Collapse in={expanded}>
              <table className='w-full'>
                <tbody>
                  {category.subCategories!.map(sub => (
                    <CategoryRow
                      key={sub.id}
                      category={sub}
                      level={level + 1}
                      onAdd={onAdd}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      canManage={canManage}
                    />
                  ))}
                </tbody>
              </table>
            </Collapse>
          </td>
        </tr>
      )}
    </>
  )
}

const CategoriesManagement = () => {
  const dictionary = useDictionary()
  const dl = dictionary['documentLibrary']
  const { hasPermission } = useAppPermission()
  const canManage = hasPermission(PERMISSIONS.DOCUMENT_LIBRARY.MANAGE_CATEGORIES)

  const [categories, setCategories] = useState<DocumentCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null)

  const [form, setForm] = useState<CategoryFormState>({ open: false, mode: 'create' })
  const [formData, setFormData] = useState({ name: '', nameAr: '', displayOrder: 1, parentCategoryId: null as string | null })
  const [formErrors, setFormErrors] = useState<{ name?: string; nameAr?: string }>({})

  const deduplicateCategories = (cats: DocumentCategory[]): DocumentCategory[] => {
    const seen = new Set<string>()

    return cats
      .filter(cat => {
        if (seen.has(cat.id)) return false
        seen.add(cat.id)

        return true
      })
      .map(cat => ({
        ...cat,
        subCategories: cat.subCategories ? deduplicateCategories(cat.subCategories) : undefined
      }))
  }

  const loadCategories = useCallback(async () => {
    setLoading(true)

    try {
      const data = await getCategoriesTree()

      setCategories(deduplicateCategories(data))
    } catch {
      toast.error(dl?.fetchError || 'حدث خطأ أثناء تحميل التصنيفات')
    } finally {
      setLoading(false)
    }
  }, [dl])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const openCreateForm = (parentId?: string, parentName?: string) => {
    setFormData({ name: '', nameAr: '', displayOrder: 1, parentCategoryId: null })
    setFormErrors({})
    setForm({ open: true, mode: 'create', parentId, parentName })
  }

  const openEditForm = (cat: DocumentCategory) => {
    setFormData({ name: cat.name, nameAr: cat.nameAr, displayOrder: cat.displayOrder, parentCategoryId: cat.parentCategoryId ?? null })
    setFormErrors({})
    setForm({ open: true, mode: 'edit', editTarget: cat })
  }

  const validate = () => {
    const errors: { name?: string; nameAr?: string } = {}

    if (!formData.name.trim()) errors.name = dl?.nameRequired || 'الاسم الإنجليزي مطلوب'
    if (!formData.nameAr.trim()) errors.nameAr = dl?.nameArRequired || 'الاسم العربي مطلوب'
    setFormErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)

    try {
      if (form.mode === 'create') {
        const payload: CreateCategoryPayload = {
          name: formData.name.trim(),
          nameAr: formData.nameAr.trim(),
          parentCategoryId: form.parentId || null,
          displayOrder: formData.displayOrder
        }

        await createCategory(payload)
        toast.success(dl?.categoryCreated || 'تم إنشاء التصنيف بنجاح')
      } else {
        await updateCategory(form.editTarget!.id, {
          name: formData.name.trim(),
          nameAr: formData.nameAr.trim(),
          parentCategoryId: formData.parentCategoryId,
          displayOrder: formData.displayOrder
        })
        toast.success(dl?.categoryUpdated || 'تم تحديث التصنيف بنجاح')
      }

      setForm({ open: false, mode: 'create' })
      loadCategories()
    } catch {
      toast.error(dl?.saveError || 'حدث خطأ أثناء الحفظ')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteDialogId) return
    setSaving(true)

    try {
      await deleteCategory(deleteDialogId)
      toast.success(dl?.categoryDeleted || 'تم حذف التصنيف')
      setDeleteDialogId(null)
      loadCategories()
    } catch {
      toast.error(dl?.deleteError || 'حدث خطأ أثناء الحذف')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Card sx={{ boxShadow: 0 }}>
        <CardHeader
          title={
            <div className='flex items-center gap-2'>
              <i className='ri-folder-settings-line text-primary text-2xl' />
              <span>{dl?.categories || 'إدارة التصنيفات'}</span>
            </div>
          }
          action={
            canManage && (
              <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={() => openCreateForm()}>
                {dl?.addCategory || 'إضافة تصنيف'}
              </Button>
            )
          }
        />
        <CardContent>
          {loading ? (
            <div className='flex justify-center py-12'>
              <CircularProgress />
            </div>
          ) : categories.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-12 gap-3'>
              <i className='ri-folder-open-line text-5xl text-textSecondary' />
              <Typography color='text.secondary'>{dl?.noCategories || 'لا توجد تصنيفات بعد'}</Typography>
              {canManage && (
                <Button variant='outlined' onClick={() => openCreateForm()}>
                  {dl?.addFirstCategory || 'أضف أول تصنيف'}
                </Button>
              )}
            </div>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead>
                  <tr className='border-b'>
                    <th className='text-start py-3 px-2 font-medium text-textSecondary'>
                      {dl?.categoryName || 'اسم التصنيف'}
                    </th>
                    <th className='text-start py-3 px-2 font-medium text-textSecondary' style={{ width: 130 }}>
                      {dl?.actions || 'الإجراءات'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(cat => (
                    <CategoryRow
                      key={cat.id}
                      category={cat}
                      level={0}
                      onAdd={openCreateForm}
                      onEdit={openEditForm}
                      onDelete={id => setDeleteDialogId(id)}
                      canManage={canManage}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={form.open} onClose={() => setForm({ open: false, mode: 'create' })} maxWidth='sm' fullWidth>
        <DialogTitle>
          <div className='flex items-center gap-2'>
            <i className='ri-folder-add-line text-primary' />
            {form.mode === 'create'
              ? form.parentName
                ? `${dl?.addSubCategoryUnder || 'إضافة تصنيف فرعي تحت'}: ${form.parentName}`
                : dl?.addCategory || 'إضافة تصنيف'
              : dl?.editCategory || 'تعديل التصنيف'}
          </div>
        </DialogTitle>
        <DialogContent className='flex flex-col gap-4 pt-4'>
          <TextField
            label={dl?.nameAr || 'الاسم بالعربي'}
            value={formData.nameAr}
            onChange={e => setFormData(p => ({ ...p, nameAr: e.target.value }))}
            error={!!formErrors.nameAr}
            helperText={formErrors.nameAr}
            fullWidth
            size='small'
          />
          <TextField
            label={dl?.nameEn || 'الاسم بالإنجليزي'}
            value={formData.name}
            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            error={!!formErrors.name}
            helperText={formErrors.name}
            fullWidth
            size='small'
          />
          <TextField
            label={dl?.order || 'الترتيب'}
            type='number'
            value={formData.displayOrder}
            onChange={e => setFormData(p => ({ ...p, displayOrder: Number(e.target.value) }))}
            fullWidth
            size='small'
            slotProps={{ htmlInput: { min: 1 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setForm({ open: false, mode: 'create' })} color='secondary'>
            {dictionary['shared']?.Cancel || 'إلغاء'}
          </Button>
          <Button variant='contained' onClick={handleSave} disabled={saving}>
            {saving ? <CircularProgress size={18} /> : dictionary['shared']?.Confirm || 'حفظ'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!deleteDialogId} onClose={() => setDeleteDialogId(null)} maxWidth='xs' fullWidth>
        <DialogTitle>{dl?.confirmDelete || 'تأكيد الحذف'}</DialogTitle>
        <DialogContent>
          <Typography>
            {dl?.deleteWarning || 'هل أنت متأكد من حذف هذا التصنيف؟ لا يمكن التراجع عن هذا الإجراء.'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogId(null)} color='secondary'>
            {dictionary['shared']?.Cancel || 'إلغاء'}
          </Button>
          <Button variant='contained' color='error' onClick={handleDelete} disabled={saving}>
            {saving ? <CircularProgress size={18} /> : dl?.delete || 'حذف'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CategoriesManagement
