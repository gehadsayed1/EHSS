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
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  CircularProgress,
  Chip,
  Tooltip,
  Grid,
  InputAdornment
} from '@mui/material'
import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import {
  getDocuments,
  getCategoriesTree,
  uploadDocument,
  updateDocument,
  deleteDocument,
  downloadDocumentAsBlob
} from '@/services/documentLibraryService'
import type { LibraryDocument, DocumentCategory, DocumentFileType } from '@/types/smss/documentLibraryTypes'

const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const FILE_TYPE_ICON: Record<string, string> = {
  PDF: 'ri-file-pdf-line text-error',
  Word: 'ri-file-word-line text-primary',
  Excel: 'ri-file-excel-line text-success',
  Image: 'ri-image-line text-warning',
  Video: 'ri-video-line text-secondary',
  Other: 'ri-file-line text-textSecondary'
}

const DocumentCard = ({
  doc,
  onEdit,
  onDelete,
  onDownload,
  canManage,
  isAr
}: {
  doc: LibraryDocument
  onEdit: (doc: LibraryDocument) => void
  onDelete: (id: string) => void
  onDownload: (id: string) => void
  canManage: boolean
  isAr: boolean
}) => {
  const dictionary = useDictionary()
  const dl = dictionary['documentLibrary']

  const displayName = isAr ? doc.fileNameAr || doc.fileName : doc.fileName
  const displayDescription = isAr ? doc.descriptionAr || doc.description : doc.description
  const displayCategory = isAr ? doc.categoryNameAr || doc.categoryName : doc.categoryName

  return (
    <Card variant='outlined' sx={{ height: '100%', minHeight: 170, display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ pb: '12px !important', flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <div className='flex items-start gap-3'>
          <div className='flex items-center justify-center w-12 h-12 rounded-lg bg-[var(--mui-palette-action-hover)] shrink-0'>
            <i className={`${FILE_TYPE_ICON[doc.fileTypeName] || FILE_TYPE_ICON.Other} text-2xl`} />
          </div>
          <div className='flex-1 min-w-0'>
            <Typography variant='body2' className='font-medium truncate' title={displayName}>
              {displayName}
            </Typography>
            <Typography variant='caption' color='text.secondary' className='block truncate'>
              {displayDescription}
            </Typography>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <Tooltip title={displayCategory} placement='top'>
            <Chip
              label={displayCategory}
              size='small'
              variant='outlined'
              sx={{
                maxWidth: 130,
                '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }
              }}
            />
          </Tooltip>
          <Chip label={doc.fileSizeFormatted || formatFileSize((doc as any).fileSize)} size='small' />
          <Chip
            icon={<i className='ri-eye-line text-xs' />}
            label={doc.usageCount ?? 0}
            size='small'
            color='primary'
            variant='outlined'
          />
        </div>

        <div
          className='flex items-center justify-between gap-2 pt-2 border-t border-[var(--mui-palette-divider)]'
          style={{ marginTop: 'auto' }}
        >
          <Typography
            variant='caption'
            color='text.secondary'
            noWrap
            sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.7rem' }}
          >
            {doc.uploadedByName} · {new Date(doc.uploadedAt).toLocaleDateString('ar-SA')}
          </Typography>
          <div className='flex items-center gap-0.5 shrink-0'>
            <Tooltip title={dl?.download || 'تحميل'}>
              <IconButton size='small' color='primary' onClick={() => onDownload(doc.id)} sx={{ p: 0.5 }}>
                <i className='ri-download-line text-sm' />
              </IconButton>
            </Tooltip>
            {canManage && (
              <>
                <Tooltip title={dl?.edit || 'تعديل'}>
                  <IconButton size='small' color='secondary' onClick={() => onEdit(doc)} sx={{ p: 0.5 }}>
                    <i className='ri-edit-box-line text-sm' />
                  </IconButton>
                </Tooltip>
                <Tooltip title={dl?.delete || 'حذف'}>
                  <IconButton size='small' color='error' onClick={() => onDelete(doc.id)} sx={{ p: 0.5 }}>
                    <i className='ri-delete-bin-line text-sm' />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface UploadFormState {
  open: boolean
  editTarget?: LibraryDocument
}

const DocumentLibrary = ({ canManage = true }: { canManage?: boolean }) => {
  const dictionary = useDictionary()
  const dl = dictionary['documentLibrary']
  const { lang } = useParams()
  const isAr = lang === 'ar'

  const [documents, setDocuments] = useState<LibraryDocument[]>([])
  const [categories, setCategories] = useState<DocumentCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterType, setFilterType] = useState<DocumentFileType | ''>('')

  const [uploadForm, setUploadForm] = useState<UploadFormState>({ open: false })

  const [formData, setFormData] = useState({
    categoryId: '',
    description: '',
    tags: '',
    file: null as File | null
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const loadData = useCallback(async () => {
    setLoading(true)

    try {
      const [docs, cats] = await Promise.all([getDocuments(), getCategoriesTree()])

      setDocuments(docs)
      setCategories(cats)
    } catch {
      toast.error(dl?.fetchError || 'حدث خطأ أثناء تحميل البيانات')
    } finally {
      setLoading(false)
    }
  }, [dl])

  useEffect(() => {
    loadData()
  }, [loadData])

  const flatCategories = useCallback((cats: DocumentCategory[]): DocumentCategory[] => {
    const result: DocumentCategory[] = []

    cats.forEach(cat => {
      result.push(cat)
      if (cat.subCategories) result.push(...flatCategories(cat.subCategories))
    })

    return result
  }, [])

  const allCategories = flatCategories(categories)

  const filteredDocuments = documents.filter(doc => {
    const term = searchTerm.toLowerCase()

    const matchSearch =
      !term ||
      doc.fileName.toLowerCase().includes(term) ||
      doc.fileNameAr?.toLowerCase().includes(term) ||
      doc.description.toLowerCase().includes(term) ||
      doc.categoryName.toLowerCase().includes(term)

    const matchCategory = !filterCategory || doc.categoryId === filterCategory || doc.categoryName === filterCategory
    const matchType = !filterType || doc.fileTypeName === filterType

    return matchSearch && matchCategory && matchType
  })

  const openUploadForm = (doc?: LibraryDocument) => {
    if (doc) {
      setFormData({
        categoryId: doc.categoryId || '',
        description: doc.description,
        tags: doc.tags?.join(', ') || '',
        file: null
      })
      setUploadForm({ open: true, editTarget: doc })
    } else {
      setFormData({ categoryId: '', description: '', tags: '', file: null })
      setUploadForm({ open: true })
    }

    setFormErrors({})
  }

  const validate = () => {
    const errors: Record<string, string> = {}

    if (!formData.categoryId) errors.categoryId = dl?.categoryRequired || 'التصنيف مطلوب'
    if (!formData.description.trim()) errors.description = dl?.descriptionRequired || 'الوصف مطلوب'
    if (!uploadForm.editTarget && !formData.file) errors.file = dl?.fileRequired || 'الملف مطلوب'
    setFormErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)

    try {
      if (uploadForm.editTarget) {
        await updateDocument(uploadForm.editTarget.id, {
          categoryId: formData.categoryId,
          description: formData.description,
          tags: formData.tags
            ? formData.tags
                .split(',')
                .map(t => t.trim())
                .filter(Boolean)
            : []
        })
        toast.success(dl?.documentUpdated || 'تم تحديث الملف بنجاح')
      } else {
        await uploadDocument({
          categoryId: formData.categoryId,
          description: formData.description,
          tags: formData.tags
            ? formData.tags
                .split(',')
                .map(t => t.trim())
                .filter(Boolean)
            : [],
          file: formData.file!
        })
        toast.success(dl?.documentUploaded || 'تم رفع الملف بنجاح')
      }

      setUploadForm({ open: false })
      loadData()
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
      await deleteDocument(deleteDialogId)
      toast.success(dl?.documentDeleted || 'تم حذف الملف')
      setDeleteDialogId(null)
      loadData()
    } catch {
      toast.error(dl?.deleteError || 'حدث خطأ أثناء الحذف')
    } finally {
      setSaving(false)
    }
  }

  const handleDownload = async (id: string) => {
    try {
      const { blob, filename } = await downloadDocumentAsBlob(id)
      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')

      a.href = objectUrl
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(objectUrl)
    } catch (err: any) {
      toast.error(err?.message || dl?.downloadError || 'حدث خطأ أثناء تحميل الملف')
    }
  }

  return (
    <>
      <Card sx={{ boxShadow: 0 }}>
        <CardHeader
          title={
            <div className='flex items-center gap-2'>
              <i className='ri-book-open-line text-primary text-2xl' />
              <span>{dl?.libraryTitle || 'مكتبة الملفات'}</span>
            </div>
          }
          action={
            canManage && (
              <Button
                variant='contained'
                startIcon={<i className='ri-upload-2-line' />}
                onClick={() => openUploadForm()}
              >
                {dl?.uploadDocument || 'رفع ملف'}
              </Button>
            )
          }
        />
        <CardContent>
          {/* Filters */}
          <div className='flex flex-wrap gap-3 mb-4'>
            <TextField
              placeholder={dl?.search || 'البحث في الملفات...'}
              size='small'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position='start'>
                      <i className='ri-search-line text-textSecondary' />
                    </InputAdornment>
                  )
                }
              }}
              sx={{ minWidth: 220 }}
            />
            <TextField
              select
              size='small'
              value={filterCategory}
              sx={{ minWidth: 180 }}
              slotProps={{
                select: {
                  displayEmpty: true,
                  onChange: (e: any) => setFilterCategory(e.target.value),
                  renderValue: (value: unknown) => {
                    if (!value)
                      return (
                        <span style={{ color: 'var(--mui-palette-text-secondary)' }}>
                          {dl?.filterByCategory || 'Category'}
                        </span>
                      )
                    const cat = allCategories.find(c => c.id === value)

                    return isAr ? cat?.nameAr || cat?.name : cat?.name
                  }
                }
              }}
            >
              <MenuItem value=''>{dl?.all || 'الكل'}</MenuItem>
              {allCategories.map(cat => (
                <MenuItem key={cat.id} value={cat.id}>
                  {isAr ? cat.nameAr || cat.name : cat.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size='small'
              value={filterType}
              sx={{ minWidth: 150 }}
              slotProps={{
                select: {
                  displayEmpty: true,
                  onChange: (e: any) => setFilterType(e.target.value as DocumentFileType | ''),
                  renderValue: (value: unknown) => {
                    if (!value)
                      return (
                        <span style={{ color: 'var(--mui-palette-text-secondary)' }}>{dl?.filterByType || 'Type'}</span>
                      )

                    return value as string
                  }
                }
              }}
            >
              <MenuItem value=''>{dl?.all || 'الكل'}</MenuItem>
              {(['PDF', 'Word', 'Excel', 'Image', 'Video', 'Other'] as DocumentFileType[]).map(t => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
            {(searchTerm || filterCategory || filterType) && (
              <Button
                size='small'
                color='secondary'
                onClick={() => {
                  setSearchTerm('')
                  setFilterCategory('')
                  setFilterType('')
                }}
              >
                {dictionary['shared']?.clear || 'مسح'}
              </Button>
            )}
          </div>

          {loading ? (
            <div className='flex justify-center py-12'>
              <CircularProgress />
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-12 gap-3'>
              <i className='ri-file-search-line text-5xl text-textSecondary' />
              <Typography color='text.secondary'>{dl?.noDocuments || 'لا توجد ملفات'}</Typography>
            </div>
          ) : (
            <Grid container spacing={3}>
              {filteredDocuments.map(doc => (
                <Grid key={doc.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                  <DocumentCard
                    doc={doc}
                    canManage={canManage}
                    isAr={isAr}
                    onEdit={openUploadForm}
                    onDelete={id => setDeleteDialogId(id)}
                    onDownload={handleDownload}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Upload / Edit Dialog */}
      <Dialog open={uploadForm.open} onClose={() => setUploadForm({ open: false })} maxWidth='sm' fullWidth>
        <DialogTitle>
          <div className='flex items-center gap-2'>
            <i className={`${uploadForm.editTarget ? 'ri-edit-box-line' : 'ri-upload-2-line'} text-primary`} />
            {uploadForm.editTarget ? dl?.editDocument || 'تعديل الملف' : dl?.uploadDocument || 'رفع ملف جديد'}
          </div>
        </DialogTitle>
        <DialogContent className='flex flex-col gap-4 pt-4'>
          <TextField
            select
            fullWidth
            size='small'
            label={dl?.category || 'Category'}
            value={formData.categoryId}
            onChange={e => setFormData(p => ({ ...p, categoryId: e.target.value }))}
            error={!!formErrors.categoryId}
            helperText={formErrors.categoryId}
          >
            {allCategories.map(cat => (
              <MenuItem key={cat.id} value={cat.id}>
                {isAr ? cat.nameAr || cat.name : cat.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label={dl?.description || 'الوصف'}
            value={formData.description}
            onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
            error={!!formErrors.description}
            helperText={formErrors.description}
            fullWidth
            size='small'
            multiline
            rows={2}
          />

          <TextField
            label={dl?.tags || 'الكلمات المفتاحية (مفصولة بفاصلة)'}
            value={formData.tags}
            onChange={e => setFormData(p => ({ ...p, tags: e.target.value }))}
            fullWidth
            size='small'
            placeholder='safety, policy, 2026'
          />

          {!uploadForm.editTarget && (
            <FileUploader
              label={dl?.selectFile || 'اختر الملف'}
              acceptType='all'
              value={formData.file}
              onChange={files => setFormData(p => ({ ...p, file: Array.isArray(files) ? files[0] : files }))}
              error={formErrors.file}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadForm({ open: false })} color='secondary'>
            {dictionary['shared']?.Cancel || 'إلغاء'}
          </Button>
          <Button variant='contained' onClick={handleSave} disabled={saving}>
            {saving ? <CircularProgress size={18} /> : dictionary['shared']?.Confirm || 'حفظ'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={!!deleteDialogId} onClose={() => setDeleteDialogId(null)} maxWidth='xs' fullWidth>
        <DialogTitle>{dl?.confirmDelete || 'تأكيد الحذف'}</DialogTitle>
        <DialogContent>
          <Typography>{dl?.deleteDocumentWarning || 'هل أنت متأكد من حذف هذا الملف؟'}</Typography>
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

export default DocumentLibrary
