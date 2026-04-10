'use client'

import { useState, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Typography,
  CircularProgress,
  Chip,
  IconButton,
  InputAdornment,
  Tooltip,
  Pagination
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { getDocuments, trackDocumentUsage, getCategoriesTree } from '@/services/documentLibraryService'
import type { LibraryDocument, DocumentCategory, DocumentFileType } from '@/types/smss/documentLibraryTypes'

const FILE_TYPE_ICON: Record<string, string> = {
  PDF: 'ri-file-pdf-line text-error',
  Word: 'ri-file-word-line text-primary',
  Excel: 'ri-file-excel-line text-success',
  Image: 'ri-image-line text-warning',
  Video: 'ri-video-line text-secondary',
  Other: 'ri-file-line text-textSecondary'
}

const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const resolveFileTypeName = (item: LibraryDocument): string =>
  item.fileTypeName || (item as any).fileType || 'Other'

interface Props {
  open: boolean
  onClose: () => void
  onSelect: (item: LibraryDocument) => void

  /** اسم الوحدة التي تسحب من المكتبة (للتتبع) */
  sourceModule: string

  /** معرّف السجل المرتبط (اختياري، للتتبع) */
  sourceId?: string

  /** تصفية حسب نوع الملف */
  filterFileType?: DocumentFileType
}

const PAGE_SIZE = 12

const flatCategories = (cats: DocumentCategory[]): DocumentCategory[] => {
  const result: DocumentCategory[] = []

  cats.forEach(cat => {
    result.push(cat)
    if (cat.subCategories) result.push(...flatCategories(cat.subCategories))
  })

  return result
}

const LibraryPickerModal = ({ open, onClose, onSelect, sourceModule, sourceId, filterFileType }: Props) => {
  const dictionary = useDictionary()
  const dl = dictionary['documentLibrary']
  const { lang } = useParams()
  const isAr = lang === 'ar'

  const [allDocs, setAllDocs] = useState<LibraryDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [selecting, setSelecting] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [fileType, setFileType] = useState<DocumentFileType | ''>(filterFileType ?? '')
  const [page, setPage] = useState(1)

  const [categories, setCategories] = useState<DocumentCategory[]>([])
  const allCategories = flatCategories(categories)

  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  // فلترة client-side
  const filtered = allDocs.filter(doc => {
    const term = searchTerm.toLowerCase()

    const matchSearch =
      !term ||
      doc.fileName.toLowerCase().includes(term) ||
      doc.fileNameAr?.toLowerCase().includes(term) ||
      doc.description.toLowerCase().includes(term) ||
      doc.categoryName.toLowerCase().includes(term)

    const matchCategory = !categoryId || doc.categoryId === categoryId

    const matchType = !fileType || doc.fileTypeName === fileType

    return matchSearch && matchCategory && matchType
  })

  const totalCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const items: LibraryDocument[] = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // تحميل الكل مرة واحدة عند فتح النافذة
  useEffect(() => {
    if (!open) return
    setLoading(true)
    Promise.all([getDocuments(), getCategoriesTree()])
      .then(([docs, cats]) => {
        setAllDocs(docs)
        setCategories(cats)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [open])

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => setPage(1), 300)

    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current)
    }
  }, [searchTerm, categoryId, fileType])

  // إعادة ضبط الحالة عند إغلاق النافذة
  useEffect(() => {
    if (!open) {
      setSearchTerm('')
      setCategoryId('')
      setFileType(filterFileType ?? '')
      setPage(1)
      setAllDocs([])
      setSelecting(null)
    }
  }, [open, filterFileType])

  const handleSelect = async (item: LibraryDocument) => {
    setSelecting(item.id)

    try {
      await trackDocumentUsage({ libraryDocumentId: item.id, sourceModule, sourceId })
    } catch (err: any) {
      console.error('[LibraryPicker] track failed:', err?.response?.data ?? err?.message)
    } finally {
      setSelecting(null)
    }

    onSelect(item)
    onClose()
  }

  const handleSearchChange = (val: string) => {
    setSearchTerm(val)
    setPage(1)
  }

  const handleCategoryChange = (val: string) => {
    setCategoryId(val)
    setPage(1)
  }

  const handleTypeChange = (val: DocumentFileType | '') => {
    setFileType(val)
    setPage(1)
  }

  const hasFilters = !!(searchTerm || categoryId || fileType)

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>
        <div className='flex items-center justify-between gap-2'>
          <div className='flex items-center gap-2'>
            <i className='ri-book-open-line text-primary text-xl' />
            <span>{dl?.pickerTitle || 'سحب من مكتبة الملفات'}</span>
          </div>
          <IconButton size='small' onClick={onClose}>
            <i className='ri-close-line' />
          </IconButton>
        </div>
      </DialogTitle>

      <DialogContent sx={{ pb: 1 }}>
        {/* Filters */}
        <div className='flex flex-wrap gap-2 mb-4 pt-1'>
          <TextField
            placeholder={dl?.search || 'البحث في الملفات...'}
            size='small'
            value={searchTerm}
            onChange={e => handleSearchChange(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line text-textSecondary' />
                  </InputAdornment>
                )
              }
            }}
            sx={{ minWidth: 200, flex: 1 }}
          />

          <TextField
            select
            size='small'
            value={categoryId}
            sx={{ minWidth: 160 }}
            slotProps={{
              select: {
                displayEmpty: true,
                onChange: (e: any) => handleCategoryChange(e.target.value),
                renderValue: (value: unknown) => {
                  if (!value)
                    return (
                      <span style={{ color: 'var(--mui-palette-text-secondary)' }}>
                        {dl?.filterByCategory || 'التصنيف'}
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

          {!filterFileType && (
            <TextField
              select
              size='small'
              value={fileType}
              sx={{ minWidth: 130 }}
              slotProps={{
                select: {
                  displayEmpty: true,
                  onChange: (e: any) => handleTypeChange(e.target.value as DocumentFileType | ''),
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
          )}

          {hasFilters && (
            <Button
              size='small'
              color='secondary'
              onClick={() => {
                setSearchTerm('')
                setCategoryId('')
                setFileType(filterFileType ?? '')
                setPage(1)
              }}
            >
              {dictionary['shared']?.clear || 'مسح'}
            </Button>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className='flex justify-center py-10'>
            <CircularProgress />
          </div>
        ) : items.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-10 gap-2'>
            <i className='ri-file-search-line text-5xl text-textSecondary' />
            <Typography color='text.secondary'>{dl?.noDocuments || 'لا توجد ملفات'}</Typography>
          </div>
        ) : (
          <>
            <Typography variant='caption' color='text.secondary' sx={{ mb: 1, display: 'block' }}>
              {totalCount} {dl?.results || 'نتيجة'}
            </Typography>
            <div className='flex flex-col gap-2'>
              {items.map(item => {
                const displayName = isAr ? item.fileNameAr || item.fileName : item.fileName
                const displayCategory = isAr ? item.categoryNameAr || item.categoryName : item.categoryName

                return (
                  <div
                    key={item.id}
                    className='flex items-center gap-3 p-3 rounded-lg border border-[var(--mui-palette-divider)] hover:bg-[var(--mui-palette-action-hover)] transition-colors cursor-pointer'
                    onClick={() => handleSelect(item)}
                  >
                    <div className='flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--mui-palette-action-selected)] shrink-0'>
                      <i className={`${FILE_TYPE_ICON[resolveFileTypeName(item)] || FILE_TYPE_ICON.Other} text-xl`} />
                    </div>

                    <div className='flex-1 min-w-0'>
                      <Typography variant='body2' className='font-medium truncate' title={displayName}>
                        {displayName}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' className='block truncate'>
                        {item.description}
                      </Typography>
                      <div className='flex items-center gap-1 mt-1'>
                        <Chip
                          label={displayCategory}
                          size='small'
                          variant='outlined'
                          sx={{ maxWidth: 120, '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' } }}
                        />
                        <Chip label={item.fileSizeFormatted || formatFileSize((item as any).fileSize)} size='small' />
                        <Tooltip title={dl?.usageCount || 'عدد الاستخدامات'}>
                          <Chip
                            icon={<i className='ri-eye-line text-xs' />}
                            label={item.usageCount ?? 0}
                            size='small'
                            color='primary'
                            variant='outlined'
                          />
                        </Tooltip>
                      </div>
                    </div>

                    <Button
                      variant='contained'
                      size='small'
                      disabled={selecting === item.id}
                      onClick={e => {
                        e.stopPropagation()
                        handleSelect(item)
                      }}
                      sx={{ shrink: 0 }}
                    >
                      {selecting === item.id ? (
                        <CircularProgress size={16} color='inherit' />
                      ) : (
                        <>
                          <i className='ri-link-m me-1' />
                          {dl?.select || 'اختر'}
                        </>
                      )}
                    </Button>
                  </div>
                )
              })}
            </div>

            {totalPages > 1 && (
              <div className='flex justify-center mt-4'>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, p) => setPage(p)}
                  color='primary'
                  size='small'
                />
              </div>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color='secondary'>
          {dictionary['shared']?.Cancel || 'إلغاء'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default LibraryPickerModal
