'use client'

import { useState, useEffect, useCallback } from 'react'

import { useParams } from 'next/navigation'

import { useSelector } from 'react-redux'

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
  LinearProgress,
  Chip,
  Tooltip,
  Grid,
  InputAdornment,
  Breadcrumbs,
  Link
} from '@mui/material'
import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'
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

// ---- Folder Card ----
const FolderCard = ({
  category,
  onClick,
  isAr
}: {
  category: DocumentCategory
  onClick: () => void
  isAr: boolean
}) => {
  const displayName = isAr ? category.nameAr || category.name : category.name

  return (
    <div
      onClick={onClick}
      className='flex flex-col items-center gap-2 p-4 rounded-xl border border-[var(--mui-palette-divider)] hover:border-primary hover:bg-[var(--mui-palette-action-hover)] transition-all cursor-pointer select-none group'
      style={{ minHeight: 120 }}
    >
      <i
        className='ri-folder-fill text-5xl'
        style={{ color: 'var(--mui-palette-warning-main)', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))' }}
      />
      <Typography
        variant='body2'
        className='font-medium text-center line-clamp-2 group-hover:text-primary transition-colors'
        title={displayName}
        sx={{ lineHeight: 1.3, maxWidth: '100%' }}
      >
        {displayName}
      </Typography>
    </div>
  )
}

// ---- Document Card ----
const DocumentCard = ({
  doc,
  onEdit,
  onDelete,
  onDownload,
  onView,
  canEdit,
  canDelete,
  isAr,
  isDownloading
}: {
  doc: LibraryDocument
  onEdit: (doc: LibraryDocument) => void
  onDelete: (id: string) => void
  onDownload: (id: string, fileName: string) => void
  onView: (doc: LibraryDocument) => void
  canEdit: boolean
  canDelete: boolean
  isAr: boolean
  isDownloading: boolean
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
            <Tooltip title={dl?.view || 'عرض'}>
              <IconButton size='small' color='info' onClick={() => onView(doc)} sx={{ p: 0.5 }}>
                <i className='ri-eye-line text-sm' />
              </IconButton>
            </Tooltip>
            <Tooltip title={dl?.download || 'تحميل'}>
              <IconButton
                size='small'
                color='primary'
                onClick={() => onDownload(doc.id, doc.fileName)}
                disabled={isDownloading}
                sx={{ p: 0.5 }}
              >
                {isDownloading ? (
                  <CircularProgress size={14} color='primary' />
                ) : (
                  <i className='ri-download-line text-sm' />
                )}
              </IconButton>
            </Tooltip>
            {canEdit && (
              <Tooltip title={dl?.edit || 'تعديل'}>
                <IconButton size='small' color='secondary' onClick={() => onEdit(doc)} sx={{ p: 0.5 }}>
                  <i className='ri-edit-box-line text-sm' />
                </IconButton>
              </Tooltip>
            )}
            {canDelete && (
              <Tooltip title={dl?.delete || 'حذف'}>
                <IconButton size='small' color='error' onClick={() => onDelete(doc.id)} sx={{ p: 0.5 }}>
                  <i className='ri-delete-bin-line text-sm' />
                </IconButton>
              </Tooltip>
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

const DocumentLibrary = () => {
  const dictionary = useDictionary()
  const dl = dictionary['documentLibrary']
  const { lang } = useParams()
  const isAr = lang === 'ar'

  const { hasPermission } = useAppPermission()
  const currentUser = useSelector(selectCurrentUser)
  const currentUserId: string | undefined = currentUser?.user?.id ?? currentUser?.id
  const canEdit = hasPermission(PERMISSIONS.DOCUMENT_LIBRARY.EDIT)
  const canDelete = hasPermission(PERMISSIONS.DOCUMENT_LIBRARY.DELETE)
  const canManageAll = hasPermission(PERMISSIONS.DOCUMENT_LIBRARY.MANAGE_CATEGORIES)

  const [documents, setDocuments] = useState<LibraryDocument[]>([])
  const [categories, setCategories] = useState<DocumentCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null)

  const [viewDoc, setViewDoc] = useState<LibraryDocument | null>(null)
  const [viewBlobUrl, setViewBlobUrl] = useState<string | null>(null)
  const [viewBlobType, setViewBlobType] = useState<string>('')
  const [viewLoading, setViewLoading] = useState(false)

  // navigation path: array of category IDs from root → current
  const [navPath, setNavPath] = useState<string[]>([])

  const [searchTerm, setSearchTerm] = useState('')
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

  // ---- navigation helpers ----
  const currentCategoryId = navPath.length > 0 ? navPath[navPath.length - 1] : null
  const currentCategory = currentCategoryId ? allCategories.find(c => c.id === currentCategoryId) : null

  // folders shown at current level
  const visibleFolders: DocumentCategory[] = navPath.length === 0 ? categories : (currentCategory?.subCategories ?? [])

  // files shown at current level (only when inside a leaf or when searching)
  const isSearching = !!(searchTerm || filterType)

  const baseFiles = isSearching
    ? documents
    : currentCategoryId
      ? documents.filter(doc => doc.categoryId === currentCategoryId)
      : []

  const filteredDocuments = baseFiles.filter(doc => {
    const term = searchTerm.toLowerCase()

    const matchSearch =
      !term ||
      doc.fileName.toLowerCase().includes(term) ||
      doc.fileNameAr?.toLowerCase().includes(term) ||
      doc.description.toLowerCase().includes(term) ||
      doc.categoryName.toLowerCase().includes(term)

    const matchType = !filterType || doc.fileTypeName === filterType

    return matchSearch && matchType
  })

  // show files section when: searching, OR inside a category that has no sub-categories, OR inside a sub-category
  const showFiles = isSearching || (currentCategoryId !== null && visibleFolders.length === 0)

  // breadcrumb labels
  const breadcrumbItems = navPath.map(id => {
    const cat = allCategories.find(c => c.id === id)

    return { id, label: isAr ? cat?.nameAr || cat?.name || id : cat?.name || id }
  })

  const navigateTo = (id: string) => {
    const cat = allCategories.find(c => c.id === id)

    // if inside already, drill down; else start fresh from root
    if (navPath.includes(id)) {
      setNavPath(navPath.slice(0, navPath.indexOf(id) + 1))
    } else {
      // check if it's a child of current
      setNavPath([...navPath, id])
    }

    // If leaf (no sub-categories) → show files
    // nothing extra needed, visibleFolders will be empty
    void cat
  }

  const navigateToIndex = (index: number) => {
    // -1 = root
    if (index < 0) {
      setNavPath([])
    } else {
      setNavPath(navPath.slice(0, index + 1))
    }
  }

  // ---- upload form ----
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
      setFormData({ categoryId: currentCategoryId || '', description: '', tags: '', file: null })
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
    setUploadProgress(null)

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
        await uploadDocument(
          {
            categoryId: formData.categoryId,
            description: formData.description,
            tags: formData.tags
              ? formData.tags
                  .split(',')
                  .map(t => t.trim())
                  .filter(Boolean)
              : [],
            file: formData.file!
          },
          setUploadProgress
        )
        toast.success(dl?.documentUploaded || 'تم رفع الملف بنجاح')
      }

      setUploadForm({ open: false })
      loadData()
    } catch {
      toast.error(dl?.saveError || 'حدث خطأ أثناء الحفظ')
    } finally {
      setSaving(false)
      setUploadProgress(null)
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

  const handleDownload = async (id: string, fileName: string) => {
    setDownloadingId(id)

    try {
      const { blob, filename } = await downloadDocumentAsBlob(id, fileName)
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
    } finally {
      setDownloadingId(null)
    }
  }

  const handleView = async (doc: LibraryDocument) => {
    setViewDoc(doc)
    setViewBlobUrl(null)
    setViewBlobType('')
    setViewLoading(true)

    try {
      const { blob } = await downloadDocumentAsBlob(doc.id, doc.fileName)

      // Servers often return application/octet-stream for all files.
      // Override to the correct MIME type so the browser displays inline
      // instead of triggering a download.
      const FALLBACK_MIME: Partial<Record<string, string>> = {
        PDF: 'application/pdf',
        Image: 'image/jpeg',
        Video: 'video/mp4'
      }

      const serverType = blob.type.split(';')[0].trim()
      const needsOverride = !serverType || serverType === 'application/octet-stream'
      const correctMime = needsOverride ? (FALLBACK_MIME[doc.fileTypeName] ?? serverType) : serverType
      const viewBlob = correctMime !== serverType ? new Blob([blob], { type: correctMime }) : blob

      const url = URL.createObjectURL(viewBlob)

      setViewBlobUrl(url)

      setViewBlobType(correctMime)
    } catch (err: any) {
      toast.error(err?.message || dl?.downloadError || 'حدث خطأ أثناء تحميل الملف')
      setViewDoc(null)
    } finally {
      setViewLoading(false)
    }
  }

  const handleViewClose = () => {
    if (viewBlobUrl) URL.revokeObjectURL(viewBlobUrl)
    setViewDoc(null)
    setViewBlobUrl(null)
    setViewBlobType('')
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
            <PermissionGate permission={PERMISSIONS.DOCUMENT_LIBRARY.UPLOAD}>
              <Button
                variant='contained'
                startIcon={<i className='ri-upload-2-line' />}
                onClick={() => openUploadForm()}
              >
                {dl?.uploadDocument || 'رفع ملف'}
              </Button>
            </PermissionGate>
          }
        />
        <CardContent>
          {/* Toolbar: search + type filter */}
          <div className='flex flex-wrap items-center gap-3 mb-3'>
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
              value={filterType}
              sx={{ minWidth: 150 }}
              slotProps={{
                select: {
                  displayEmpty: true,
                  onChange: (e: any) => setFilterType(e.target.value as DocumentFileType | ''),
                  renderValue: (value: unknown) => {
                    if (!value)
                      return (
                        <span style={{ color: 'var(--mui-palette-text-secondary)' }}>
                          {dl?.filterByType || 'النوع'}
                        </span>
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
            {(searchTerm || filterType) && (
              <Button
                size='small'
                color='secondary'
                onClick={() => {
                  setSearchTerm('')
                  setFilterType('')
                }}
              >
                {dictionary['shared']?.clear || 'مسح'}
              </Button>
            )}
          </div>

          {/* Breadcrumb */}
          <div
            className='flex items-center gap-1 mb-4 px-3 py-2 rounded-lg'
            style={{ background: 'var(--mui-palette-action-hover)' }}
          >
            <i className='ri-folder-open-line text-textSecondary text-sm' />
            <Breadcrumbs
              separator={<i className='ri-arrow-right-s-line text-textSecondary text-sm' />}
              sx={{ '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' }, flex: 1 }}
            >
              <Link
                component='button'
                variant='body2'
                underline='hover'
                color={navPath.length === 0 ? 'text.primary' : 'text.secondary'}
                onClick={() => navigateToIndex(-1)}
                sx={{ fontWeight: navPath.length === 0 ? 600 : 400, cursor: 'pointer' }}
              >
                {dl?.libraryTitle || 'مكتبة الملفات'}
              </Link>
              {breadcrumbItems.map((item, index) => (
                <Link
                  key={item.id}
                  component='button'
                  variant='body2'
                  underline='hover'
                  color={index === breadcrumbItems.length - 1 ? 'text.primary' : 'text.secondary'}
                  onClick={() => navigateToIndex(index)}
                  sx={{
                    fontWeight: index === breadcrumbItems.length - 1 ? 600 : 400,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </Breadcrumbs>
            {navPath.length > 0 && (
              <Tooltip title={dl?.navigateUp || 'Up'}>
                <IconButton size='small' onClick={() => navigateToIndex(navPath.length - 2)} sx={{ ms: 'auto' }}>
                  <i className='ri-arrow-up-line text-sm' />
                </IconButton>
              </Tooltip>
            )}
          </div>

          {loading ? (
            <div className='flex justify-center py-12'>
              <CircularProgress />
            </div>
          ) : (
            <>
              {/* Folders grid */}
              {!isSearching && visibleFolders.length > 0 && (
                <>
                  {showFiles && (
                    <Typography variant='caption' color='text.secondary' sx={{ mb: 1, display: 'block' }}>
                      <i className='ri-folder-line me-1' />
                      {dl?.subcategories}
                    </Typography>
                  )}
                  <Grid container spacing={2} sx={{ mb: showFiles ? 4 : 0 }}>
                    {visibleFolders.map(cat => (
                      <Grid key={cat.id} size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                        <FolderCard category={cat} onClick={() => navigateTo(cat.id)} isAr={isAr} />
                      </Grid>
                    ))}
                  </Grid>
                </>
              )}

              {/* Files grid */}
              {(showFiles || isSearching) && (
                <>
                  {isSearching ? (
                    filteredDocuments.length === 0 ? (
                      <div className='flex flex-col items-center justify-center py-12 gap-3'>
                        <i className='ri-file-search-line text-5xl text-textSecondary' />
                        <Typography color='text.secondary'>{dl?.noDocuments || 'لا توجد ملفات'}</Typography>
                      </div>
                    ) : (
                      <>
                        <Typography variant='caption' color='text.secondary' sx={{ mb: 1, display: 'block' }}>
                          {filteredDocuments.length} {dl?.results || 'نتيجة'}
                        </Typography>
                        <Grid container spacing={3}>
                          {filteredDocuments.map(doc => (
                            <Grid key={doc.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                              <DocumentCard
                                doc={doc}
                                canEdit={canManageAll || (canEdit && doc.uploadedById === currentUserId)}
                                canDelete={canManageAll || (canDelete && doc.uploadedById === currentUserId)}
                                isAr={isAr}
                                onEdit={openUploadForm}
                                onDelete={id => setDeleteDialogId(id)}
                                onDownload={(id, fileName) => handleDownload(id, fileName)}
                                onView={handleView}
                                isDownloading={downloadingId === doc.id}
                              />
                            </Grid>
                          ))}
                        </Grid>
                      </>
                    )
                  ) : filteredDocuments.length === 0 && visibleFolders.length === 0 ? (
                    <div className='flex flex-col items-center justify-center py-12 gap-3'>
                      <i className='ri-file-search-line text-5xl text-textSecondary' />
                      <Typography color='text.secondary'>{dl?.noDocuments || 'لا توجد ملفات'}</Typography>
                    </div>
                  ) : filteredDocuments.length > 0 ? (
                    <>
                      {visibleFolders.length > 0 && (
                        <Typography variant='caption' color='text.secondary' sx={{ mb: 1, display: 'block' }}>
                          <i className='ri-file-line me-1' />
                          {dl?.files} ({filteredDocuments.length})
                        </Typography>
                      )}
                      <Grid container spacing={3}>
                        {filteredDocuments.map(doc => (
                          <Grid key={doc.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                            <DocumentCard
                              doc={doc}
                              canEdit={canEdit}
                              canDelete={canDelete}
                              isAr={isAr}
                              onEdit={openUploadForm}
                              onDelete={id => setDeleteDialogId(id)}
                              onDownload={(id, fileName) => handleDownload(id, fileName)}
                              onView={handleView}
                              isDownloading={downloadingId === doc.id}
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </>
                  ) : null}
                </>
              )}

              {/* Empty root state */}
              {!isSearching && navPath.length === 0 && categories.length === 0 && (
                <div className='flex flex-col items-center justify-center py-12 gap-3'>
                  <i className='ri-folder-open-line text-5xl text-textSecondary' />
                  <Typography color='text.secondary'>{dl?.noCategories || 'لا توجد تصنيفات'}</Typography>
                </div>
              )}
            </>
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
        {uploadProgress !== null && (
          <div className='px-6 pb-2'>
            <div className='flex justify-between mb-1'>
              <Typography variant='caption' color='text.secondary'>
                {dl?.uploading || 'جاري الرفع...'}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {uploadProgress}%
              </Typography>
            </div>
            <LinearProgress variant='determinate' value={uploadProgress} />
          </div>
        )}
        <DialogActions>
          <Button onClick={() => setUploadForm({ open: false })} color='secondary' disabled={saving}>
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

      {/* Document Viewer Dialog */}
      <Dialog open={!!viewDoc} onClose={handleViewClose} maxWidth='xl' fullWidth>
        <DialogTitle sx={{ pb: 1 }}>
          <div className='flex items-center justify-between gap-2'>
            <div className='flex items-center gap-2 min-w-0'>
              <i
                className={`${FILE_TYPE_ICON[viewDoc?.fileTypeName || 'Other'] || FILE_TYPE_ICON.Other} text-xl shrink-0`}
              />
              <Typography variant='h6' noWrap sx={{ maxWidth: { xs: 200, sm: 400, md: 700 } }}>
                {viewDoc ? (isAr ? viewDoc.fileNameAr || viewDoc.fileName : viewDoc.fileName) : ''}
              </Typography>
            </div>
            <IconButton onClick={handleViewClose} size='small' sx={{ shrink: 0 }}>
              <i className='ri-close-line' />
            </IconButton>
          </div>
        </DialogTitle>
        <DialogContent sx={{ p: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {viewLoading ? (
            <div className='flex justify-center items-center' style={{ minHeight: 400 }}>
              <CircularProgress />
            </div>
          ) : viewBlobUrl && viewDoc ? (
            <>
              {viewDoc.fileTypeName === 'PDF' && (
                <embed
                  src={viewBlobUrl}
                  type='application/pdf'
                  style={{ width: '100%', height: '75vh', border: 'none', display: 'block' }}
                />
              )}
              {viewDoc.fileTypeName === 'Image' && (
                <div className='flex justify-center items-center p-4' style={{ minHeight: 400 }}>
                  <img
                    src={viewBlobUrl}
                    alt={isAr ? viewDoc.fileNameAr || viewDoc.fileName : viewDoc.fileName}
                    style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 8 }}
                  />
                </div>
              )}
              {viewDoc.fileTypeName === 'Video' && (
                <div className='flex justify-center items-center p-4 bg-black' style={{ minHeight: 400 }}>
                  {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                  <video controls style={{ maxWidth: '100%', maxHeight: '75vh' }}>
                    <source src={viewBlobUrl} type={viewBlobType} />
                  </video>
                </div>
              )}
              {viewDoc.fileTypeName === 'Other' && viewBlobType.startsWith('audio/') && (
                <div className='flex flex-col justify-center items-center p-8 gap-4' style={{ minHeight: 200 }}>
                  <i className='ri-music-line text-6xl text-primary' />
                  <Typography variant='subtitle1' color='text.secondary'>
                    {isAr ? viewDoc.fileNameAr || viewDoc.fileName : viewDoc.fileName}
                  </Typography>
                  {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                  <audio controls style={{ width: '100%', maxWidth: 500 }}>
                    <source src={viewBlobUrl} type={viewBlobType} />
                  </audio>
                </div>
              )}
              {(['Word', 'Excel'].includes(viewDoc.fileTypeName) ||
                (viewDoc.fileTypeName === 'Other' && !viewBlobType.startsWith('audio/'))) && (
                <div
                  className='flex flex-col justify-center items-center p-10 gap-4 text-center'
                  style={{ minHeight: 300 }}
                >
                  <i className={`${FILE_TYPE_ICON[viewDoc.fileTypeName] || FILE_TYPE_ICON.Other} text-7xl`} />
                  <Typography variant='h6'>
                    {isAr ? viewDoc.fileNameAr || viewDoc.fileName : viewDoc.fileName}
                  </Typography>
                  <Typography color='text.secondary' sx={{ maxWidth: 360 }}>
                    {isAr
                      ? 'لا يمكن معاينة هذا النوع من الملفات في المتصفح. يمكنك تحميله لفتحه.'
                      : 'This file type cannot be previewed in the browser. Download it to open it.'}
                  </Typography>
                  <Button
                    variant='contained'
                    startIcon={
                      downloadingId === viewDoc.id ? (
                        <CircularProgress size={14} color='inherit' />
                      ) : (
                        <i className='ri-download-line' />
                      )
                    }
                    disabled={downloadingId === viewDoc.id}
                    onClick={() => viewDoc && handleDownload(viewDoc.id, viewDoc.fileName)}
                  >
                    {dl?.download || 'تحميل'}
                  </Button>
                </div>
              )}
            </>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button
            startIcon={
              downloadingId === viewDoc?.id ? (
                <CircularProgress size={14} color='inherit' />
              ) : (
                <i className='ri-download-line' />
              )
            }
            disabled={downloadingId === viewDoc?.id}
            onClick={() => viewDoc && handleDownload(viewDoc.id, viewDoc.fileName)}
          >
            {dl?.download || 'تحميل'}
          </Button>
          <Button onClick={handleViewClose} color='secondary'>
            {dictionary['shared']?.Cancel || 'إغلاق'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default DocumentLibrary
