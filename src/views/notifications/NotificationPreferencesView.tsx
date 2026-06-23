'use client'

import { useState, useEffect, useCallback } from 'react'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  Divider,
  Button,
  Alert,
  Chip
} from '@mui/material'

import { TYPE_STYLES, NOTIFICATION_TYPE_OPTIONS } from '@/modules/notifications/constants/notificationStyles'
import { useDictionary } from '@/contexts/DictionaryContext'

const STORAGE_KEY = 'notification_preferences'

interface NotificationPreferences {
  mutedTypes: string[]
  soundEnabled: boolean
  mutedAll: boolean
}

const defaultPreferences: NotificationPreferences = {
  mutedTypes: [],
  soundEnabled: true,
  mutedAll: false
}

const loadPreferences = (): NotificationPreferences => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) return { ...defaultPreferences, ...JSON.parse(stored) }
  } catch {
    /* ignore */
  }

  return defaultPreferences
}

const savePreferences = (prefs: NotificationPreferences) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    /* ignore */
  }
}

const typeLabels: Record<string, { en: string; ar: string }> = Object.fromEntries(
  NOTIFICATION_TYPE_OPTIONS.map(opt => [opt.value, { en: opt.en, ar: opt.ar }])
)

const NotificationPreferencesView = () => {
  const dict = useDictionary()
  const t = (dict as any)?.notifications?.preferences ?? {}
  const lang = (dict as any)?.lang ?? 'en'
  const isAr = lang === 'ar'

  const [prefs, setPrefs] = useState<NotificationPreferences>(defaultPreferences)
  const [saved, setSaved] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setPrefs(loadPreferences())
    setLoaded(true)
  }, [])

  const updatePrefs = useCallback((patch: Partial<NotificationPreferences>) => {
    setPrefs(prev => {
      const next = { ...prev, ...patch }

      savePreferences(next)

      return next
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [])

  const toggleType = useCallback(
    (type: string) => {
      setPrefs(prev => {
        const muted = prev.mutedTypes.includes(type)
          ? prev.mutedTypes.filter(t => t !== type)
          : [...prev.mutedTypes, type]

        const next = { ...prev, mutedTypes: muted }

        savePreferences(next)

        return next
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    },
    []
  )

  if (!loaded) return null

  const visibleTypes = Object.entries(TYPE_STYLES).filter(
    ([key]) => key in typeLabels
  )

  return (
    <Box>
      <Box className='flex items-center justify-between flex-wrap gap-4 mbe-6'>
        <Box>
          <Typography variant='h4' className='font-semibold'>
            {t.title ?? (isAr ? 'إعدادات التنبيهات' : 'Notification Preferences')}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t.subtitle ?? (isAr ? 'تحكم في أنواع التنبيهات التي ترغب في استلامها' : 'Control which notification types you receive')}
          </Typography>
        </Box>
        {saved && (
          <Alert severity='success' sx={{ py: 0, px: 2 }}>
            {t.saved ?? (isAr ? 'تم الحفظ' : 'Saved')}
          </Alert>
        )}
      </Box>

      <Card className='mbe-6'>
        <CardContent>
          <Typography variant='h6' className='mbe-2'>
            {t.globalSettings ?? (isAr ? 'إعدادات عامة' : 'Global Settings')}
          </Typography>
          <Box className='flex flex-col gap-2'>
            <FormControlLabel
              control={
                <Switch
                  checked={!prefs.mutedAll}
                  onChange={(_, checked) => updatePrefs({ mutedAll: !checked })}
                />
              }
              label={t.enableAll ?? (isAr ? 'تمكين جميع التنبيهات' : 'Enable all notifications')}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={prefs.soundEnabled}
                  onChange={(_, checked) => updatePrefs({ soundEnabled: checked })}
                />
              }
              label={t.soundEnabled ?? (isAr ? 'تشغيل الصوت للتنبيهات الجديدة' : 'Play sound for new notifications')}
            />
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant='h6' className='mbe-4'>
            {t.notificationTypes ?? (isAr ? 'أنواع التنبيهات' : 'Notification Types')}
          </Typography>
          {prefs.mutedAll ? (
            <Alert severity='info'>
              {t.mutedAllHint ?? (isAr ? 'جميع التنبيهات مكتومة حاليًا. قم بتمكينها من الإعدادات العامة أعلاه.' : 'All notifications are currently muted. Enable them from the global settings above.')}
            </Alert>
          ) : (
            <Box className='flex flex-col'>
              {visibleTypes.map(([key, style], idx) => {
                const isMuted = prefs.mutedTypes.includes(key)
                const label = isAr ? typeLabels[key]?.ar : typeLabels[key]?.en

                return (
                  <Box key={key}>
                    {idx > 0 && <Divider />}
                    <Box className='flex items-center justify-between plb-2 pli-1'>
                      <Box className='flex items-center gap-3'>
                        <Box
                          className='flex items-center justify-center rounded-full min-w-9 h-9'
                          sx={{ bgcolor: `${style.color}20` }}
                        >
                          <i className={`${style.icon} text-lg`} style={{ color: style.color }} />
                        </Box>
                        <Box>
                          <Typography variant='body2'>{label ?? key}</Typography>
                        </Box>
                      </Box>
                      <Box className='flex items-center gap-2'>
                        {isMuted && (
                          <Chip
                            label={t.muted ?? (isAr ? 'مكتوم' : 'Muted')}
                            size='small'
                            variant='outlined'
                            color='warning'
                          />
                        )}
                        <Switch
                          checked={!isMuted}
                          onChange={() => toggleType(key)}
                          size='small'
                        />
                      </Box>
                    </Box>
                  </Box>
                )
              })}
            </Box>
          )}
        </CardContent>
      </Card>

      <Box className='flex justify-end mt-6'>
        <Button
          variant='outlined'
          color='secondary'
          onClick={() => {
            const defaults = defaultPreferences

            setPrefs(defaults)
            savePreferences(defaults)
            setSaved(true)
            setTimeout(() => setSaved(false), 2000)
          }}
        >
          {t.reset ?? (isAr ? 'إعادة تعيين' : 'Reset to defaults')}
        </Button>
      </Box>
    </Box>
  )
}

export default NotificationPreferencesView
