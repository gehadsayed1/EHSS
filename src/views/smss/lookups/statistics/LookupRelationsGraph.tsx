'use client'

/**
 * LookupRelationsGraph — interactive tree visualization of Region → City → Activity relationships.
 *
 * Uses pure MUI components (no external chart library) for a clean, accessible tree view.
 * Color coding: Region = Blue (#008FFB), City = Green (#00E396), Activity = Purple (#775DD0)
 *
 * Architecture note:
 *   Activities are INDEPENDENT entities — they do not belong to a city or region.
 *   The graph shows: Regions → Cities (hierarchical), then Activities as a separate global pool.
 */

import { useMemo, useState } from 'react'
import { Box, Card, CardContent, Typography, Chip, IconButton, Tooltip, Collapse, Divider, Button } from '@mui/material'
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import type { RegionDataType, CityListItemDTO, ActivityListItemDTO } from '@/services/lookupService'

// ─── Color palette ────────────────────────────────────────────────────────────
const COLORS = {
  region: '#008FFB',
  city: '#00E396',
  activity: '#775DD0'
} as const

// ─── Node actions (hover-reveal) ─────────────────────────────────────────────

type NodeActionsProps = {
  onEdit: () => void
  onDelete: () => void
  onAddChild?: () => void
  addChildLabel?: string
}

const NodeActions = ({ onEdit, onDelete, onAddChild, addChildLabel }: NodeActionsProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 0.5,
      opacity: 0,
      transition: 'opacity 0.15s',
      '.node-card:hover &': { opacity: 1 }
    }}
  >
    {onAddChild && (
      <Tooltip title={addChildLabel ?? 'Add'} arrow>
        <IconButton
          size='small'
          onClick={e => {
            e.stopPropagation()
            onAddChild()
          }}
          sx={{ color: 'success.main', width: 26, height: 26 }}
        >
          <i className='ri-add-circle-line' style={{ fontSize: 15 }} />
        </IconButton>
      </Tooltip>
    )}
    <Tooltip title='Edit' arrow>
      <IconButton
        size='small'
        onClick={e => {
          e.stopPropagation()
          onEdit()
        }}
        sx={{ color: 'warning.main', width: 26, height: 26 }}
      >
        <i className='ri-edit-line' style={{ fontSize: 15 }} />
      </IconButton>
    </Tooltip>
    <Tooltip title='Delete' arrow>
      <IconButton
        size='small'
        onClick={e => {
          e.stopPropagation()
          onDelete()
        }}
        sx={{ color: 'error.main', width: 26, height: 26 }}
      >
        <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
      </IconButton>
    </Tooltip>
  </Box>
)

// ─── Activity badge ───────────────────────────────────────────────────────────

type ActivityBadgeProps = {
  activity: ActivityListItemDTO
  isAr: boolean
  onEdit: () => void
  onDelete: () => void
}

const ActivityBadge = ({ activity, isAr, onEdit, onDelete }: ActivityBadgeProps) => (
  <Box
    className='node-card'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.75,
      px: 1.25,
      py: 0.5,
      borderRadius: '20px',
      border: '1.5px solid',
      borderColor: `${COLORS.activity}40`,
      bgcolor: `${COLORS.activity}08`,
      cursor: 'default',
      transition: 'all 0.15s',
      position: 'relative',
      '&:hover': {
        borderColor: COLORS.activity,
        bgcolor: `${COLORS.activity}14`,
        boxShadow: `0 2px 8px ${COLORS.activity}22`
      }
    }}
  >
    <i className='ri-briefcase-line' style={{ fontSize: 12, color: COLORS.activity }} />
    <Typography variant='caption' fontWeight={600} color={COLORS.activity} noWrap sx={{ maxWidth: 140 }}>
      {isAr && activity.nameAr ? activity.nameAr : activity.name}
    </Typography>
    {!activity.isActive && (
      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
    )}
    {/* Hover actions */}
    <Box
      sx={{ display: 'flex', gap: 0.25, opacity: 0, transition: 'opacity 0.15s', '.node-card:hover &': { opacity: 1 } }}
    >
      <IconButton
        size='small'
        onClick={e => {
          e.stopPropagation()
          onEdit()
        }}
        sx={{ color: 'warning.main', width: 18, height: 18, p: 0 }}
      >
        <i className='ri-edit-line' style={{ fontSize: 11 }} />
      </IconButton>
      <IconButton
        size='small'
        onClick={e => {
          e.stopPropagation()
          onDelete()
        }}
        sx={{ color: 'error.main', width: 18, height: 18, p: 0 }}
      >
        <i className='ri-delete-bin-line' style={{ fontSize: 11 }} />
      </IconButton>
    </Box>
  </Box>
)

// ─── City node ────────────────────────────────────────────────────────────────

type CityNodeProps = {
  city: CityListItemDTO
  isAr: boolean
  onEditCity: (city: CityListItemDTO) => void
  onDeleteCity: (city: CityListItemDTO) => void
}

const CityNode = ({ city, isAr, onEditCity, onDeleteCity }: CityNodeProps) => (
  <Box sx={{ ml: 3, mb: 1 }}>
    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
      {/* Connector */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mr: 1.5, mt: 1.5 }}>
        <Box sx={{ width: 2, height: 12, bgcolor: `${COLORS.city}40` }} />
        <Box sx={{ width: 12, height: 2, bgcolor: `${COLORS.city}40` }} />
      </Box>
      {/* City card */}
      <Box
        className='node-card'
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.5,
          py: 1,
          borderRadius: '10px',
          border: '1.5px solid',
          borderColor: `${COLORS.city}30`,
          bgcolor: `${COLORS.city}06`,
          transition: 'all 0.15s',
          '&:hover': { borderColor: COLORS.city, bgcolor: `${COLORS.city}10`, boxShadow: `0 2px 12px ${COLORS.city}18` }
        }}
      >
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: '8px',
            bgcolor: `${COLORS.city}18`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className='ri-map-pin-2-line' style={{ fontSize: 14, color: COLORS.city }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='body2' fontWeight={600} noWrap>
            {isAr && city.nameAr ? city.nameAr : city.name}
          </Typography>
          <Typography variant='caption' color='text.secondary' sx={{ fontFamily: 'monospace' }}>
            {city.code}
          </Typography>
        </Box>
        <Chip
          label={city.isActive ? 'Active' : 'Inactive'}
          size='small'
          color={city.isActive ? 'success' : 'default'}
          variant='outlined'
          sx={{ height: 18, fontSize: '0.62rem', '& .MuiChip-label': { px: 0.75 } }}
        />
        <NodeActions onEdit={() => onEditCity(city)} onDelete={() => onDeleteCity(city)} />
      </Box>
    </Box>
  </Box>
)

// ─── Region node ──────────────────────────────────────────────────────────────

type RegionNodeProps = {
  region: RegionDataType
  cities: CityListItemDTO[]
  isAr: boolean
  onEditRegion: (r: RegionDataType) => void
  onDeleteRegion: (r: RegionDataType) => void
  onEditCity: (c: CityListItemDTO) => void
  onDeleteCity: (c: CityListItemDTO) => void
  onAddCity: (regionCode: string) => void
}

const RegionNode = ({
  region,
  cities,
  isAr,
  onEditRegion,
  onDeleteRegion,
  onEditCity,
  onDeleteCity,
  onAddCity
}: RegionNodeProps) => {
  const [expanded, setExpanded] = useState(true)

  return (
    <Card
      elevation={0}
      sx={{
        border: '1.5px solid',
        borderColor: `${COLORS.region}25`,
        borderRadius: '14px',
        mb: 2,
        overflow: 'visible',
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: `0 4px 20px ${COLORS.region}14` }
      }}
    >
      {/* Region header */}
      <Box
        className='node-card'
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          px: 2,
          py: 1.5,
          cursor: 'pointer',
          borderRadius: expanded ? '12px 12px 0 0' : '12px',
          bgcolor: `${COLORS.region}08`,
          borderBottom: expanded ? '1px solid' : 'none',
          borderColor: `${COLORS.region}20`,
          '&:hover': { bgcolor: `${COLORS.region}12` }
        }}
        onClick={() => setExpanded(e => !e)}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: `${COLORS.region}18`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className='ri-map-2-line' style={{ fontSize: 18, color: COLORS.region }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='subtitle1' fontWeight={700} noWrap color={COLORS.region}>
            {isAr && region.nameAr ? region.nameAr : region.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
            <Typography variant='caption' color='text.secondary' sx={{ fontFamily: 'monospace' }}>
              {region.code}
            </Typography>
            <Chip
              label={`${cities.length} ${cities.length === 1 ? 'city' : 'cities'}`}
              size='small'
              sx={{
                height: 18,
                fontSize: '0.65rem',
                bgcolor: `${COLORS.city}18`,
                color: COLORS.city,
                fontWeight: 600,
                '& .MuiChip-label': { px: 0.75 }
              }}
            />
          </Box>
        </Box>
        <NodeActions
          onEdit={() => onEditRegion(region)}
          onDelete={() => onDeleteRegion(region)}
          onAddChild={() => onAddCity(region.code)}
          addChildLabel='Add City'
        />
        <i
          className={expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
          style={{ fontSize: 18, color: 'var(--mui-palette-text-secondary)', flexShrink: 0 }}
        />
      </Box>

      {/* Cities */}
      <Collapse in={expanded}>
        <CardContent sx={{ pt: 1.5, pb: '12px !important' }}>
          {cities.length > 0 ? (
            <>
              {cities.map(city => (
                <CityNode key={city.id} city={city} isAr={isAr} onEditCity={onEditCity} onDeleteCity={onDeleteCity} />
              ))}
              <Box sx={{ ml: 3, mt: 1 }}>
                <Button
                  size='small'
                  startIcon={<i className='ri-add-line' />}
                  onClick={e => {
                    e.stopPropagation()
                    onAddCity(region.code)
                  }}
                  sx={{ textTransform: 'none', fontSize: '0.75rem', color: COLORS.city, borderRadius: '6px', px: 1 }}
                >
                  Add City
                </Button>
              </Box>
            </>
          ) : (
            <Box sx={{ py: 1.5, pl: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
              <i className='ri-map-pin-2-line' style={{ fontSize: 14, color: 'var(--mui-palette-text-disabled)' }} />
              <Typography variant='body2' color='text.disabled' sx={{ fontStyle: 'italic' }}>
                No cities yet
              </Typography>
              <Button
                size='small'
                startIcon={<i className='ri-add-line' />}
                onClick={e => {
                  e.stopPropagation()
                  onAddCity(region.code)
                }}
                sx={{ textTransform: 'none', fontSize: '0.75rem', color: COLORS.city, borderRadius: '6px' }}
              >
                Add City
              </Button>
            </Box>
          )}
        </CardContent>
      </Collapse>
    </Card>
  )
}

// ─── Activities panel ─────────────────────────────────────────────────────────

type ActivitiesPanelProps = {
  activities: ActivityListItemDTO[]
  isAr: boolean
  onAdd: () => void
  onEdit: (a: ActivityListItemDTO) => void
  onDelete: (a: ActivityListItemDTO) => void
}

const ActivitiesPanel = ({ activities, isAr, onAdd, onEdit, onDelete }: ActivitiesPanelProps) => {
  const [expanded, setExpanded] = useState(true)
  const active = activities.filter(a => a.isActive)
  const inactive = activities.filter(a => !a.isActive)

  return (
    <Card
      elevation={0}
      sx={{
        border: '1.5px solid',
        borderColor: `${COLORS.activity}25`,
        borderRadius: '14px',
        mt: 1,
        overflow: 'visible',
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: `0 4px 20px ${COLORS.activity}14` }
      }}
    >
      {/* Panel header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          px: 2,
          py: 1.5,
          cursor: 'pointer',
          borderRadius: expanded ? '12px 12px 0 0' : '12px',
          bgcolor: `${COLORS.activity}08`,
          borderBottom: expanded ? '1px solid' : 'none',
          borderColor: `${COLORS.activity}20`,
          '&:hover': { bgcolor: `${COLORS.activity}12` }
        }}
        onClick={() => setExpanded(e => !e)}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: `${COLORS.activity}18`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className='ri-briefcase-line' style={{ fontSize: 18, color: COLORS.activity }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='subtitle1' fontWeight={700} color={COLORS.activity}>
            Activities
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
            <Chip
              label={`${active.length} active`}
              size='small'
              sx={{
                height: 18,
                fontSize: '0.65rem',
                bgcolor: 'success.lighter',
                color: 'success.main',
                fontWeight: 600,
                '& .MuiChip-label': { px: 0.75 }
              }}
            />
            {inactive.length > 0 && (
              <Chip
                label={`${inactive.length} inactive`}
                size='small'
                sx={{
                  height: 18,
                  fontSize: '0.65rem',
                  bgcolor: 'action.hover',
                  color: 'text.secondary',
                  fontWeight: 600,
                  '& .MuiChip-label': { px: 0.75 }
                }}
              />
            )}
          </Box>
        </Box>
        {/* Always-visible Add Activity button */}
        <Button
          size='small'
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={e => {
            e.stopPropagation()
            onAdd()
          }}
          sx={{
            textTransform: 'none',
            fontSize: '0.75rem',
            fontWeight: 600,
            borderRadius: '8px',
            height: 30,
            px: 1.5,
            bgcolor: COLORS.activity,
            '&:hover': { bgcolor: '#6a4fc0' },
            flexShrink: 0
          }}
        >
          Add Activity
        </Button>
        <i
          className={expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
          style={{ fontSize: 18, color: 'var(--mui-palette-text-secondary)', flexShrink: 0, marginLeft: 4 }}
        />
      </Box>

      {/* Activities grid */}
      <Collapse in={expanded}>
        <CardContent>
          {activities.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <i className='ri-briefcase-line' style={{ fontSize: 32, color: COLORS.activity, opacity: 0.3 }} />
              <Typography variant='body2' color='text.disabled' sx={{ mt: 1, mb: 2 }}>
                No activities yet
              </Typography>
              <Button
                variant='outlined'
                size='small'
                startIcon={<i className='ri-add-line' />}
                onClick={onAdd}
                sx={{
                  textTransform: 'none',
                  borderRadius: '8px',
                  borderColor: COLORS.activity,
                  color: COLORS.activity
                }}
              >
                Add First Activity
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {activities.map(act => (
                <ActivityBadge
                  key={act.id}
                  activity={act}
                  isAr={isAr}
                  onEdit={() => onEdit(act)}
                  onDelete={() => onDelete(act)}
                />
              ))}
              {/* Inline dashed add button always at the end */}
              <Box
                onClick={onAdd}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: '20px',
                  border: '1.5px dashed',
                  borderColor: `${COLORS.activity}50`,
                  color: COLORS.activity,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  '&:hover': { borderColor: COLORS.activity, bgcolor: `${COLORS.activity}08` }
                }}
              >
                <i className='ri-add-line' style={{ fontSize: 12 }} />
                <Typography variant='caption' fontWeight={600}>
                  Add Activity
                </Typography>
              </Box>
            </Box>
          )}
        </CardContent>
      </Collapse>
    </Card>
  )
}

// ─── Main Graph ───────────────────────────────────────────────────────────────

type Props = {
  regions: RegionDataType[]
  cities: CityListItemDTO[]
  activities: ActivityListItemDTO[]
  onEditRegion?: (r: RegionDataType) => void
  onDeleteRegion?: (r: RegionDataType) => void
  onEditCity?: (c: CityListItemDTO) => void
  onDeleteCity?: (c: CityListItemDTO) => void
  onEditActivity?: (a: ActivityListItemDTO) => void
  onDeleteActivity?: (a: ActivityListItemDTO) => void
  onAddCity?: (regionCode: string) => void
  onAddActivity?: () => void
}

const LookupRelationsGraph = ({
  regions,
  cities,
  activities,
  onEditRegion = () => {},
  onDeleteRegion = () => {},
  onEditCity = () => {},
  onDeleteCity = () => {},
  onEditActivity = () => {},
  onDeleteActivity = () => {},
  onAddCity = () => {},
  onAddActivity = () => {}
}: Props) => {
  const t = useLookupsTranslations()
  const locale = useLocale()
  const isAr = locale === 'ar'

  const citiesByRegion = useMemo(() => {
    const map = new Map<string, CityListItemDTO[]>()
    cities.forEach(city => {
      if (!map.has(city.regionCode)) map.set(city.regionCode, [])
      map.get(city.regionCode)!.push(city)
    })
    return map
  }, [cities])

  const unassignedCities = useMemo(() => {
    const regionCodes = new Set(regions.map(r => r.code))
    return cities.filter(c => !regionCodes.has(c.regionCode))
  }, [cities, regions])

  if (regions.length === 0 && cities.length === 0 && activities.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>
        <i className='ri-node-tree' style={{ fontSize: 48, opacity: 0.3 }} />
        <Typography variant='body2' sx={{ mt: 1 }}>
          No data to display
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* Legend */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        {[
          { color: COLORS.region, icon: 'ri-map-2-line', label: t?.tabs?.regions ?? 'Regions' },
          { color: COLORS.city, icon: 'ri-map-pin-2-line', label: t?.tabs?.cities ?? 'Cities' },
          { color: COLORS.activity, icon: 'ri-briefcase-line', label: t?.tabs?.activities ?? 'Activities' }
        ].map(item => (
          <Box key={item.color} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
            <i className={item.icon} style={{ fontSize: 13, color: item.color }} />
            <Typography variant='caption' fontWeight={600} color={item.color}>
              {item.label}
            </Typography>
          </Box>
        ))}
        <Typography variant='caption' color='text.disabled' sx={{ ml: 'auto' }}>
          Hover nodes to edit or delete
        </Typography>
      </Box>

      {/* Region → City tree */}
      {regions.map(region => (
        <RegionNode
          key={region.id}
          region={region}
          cities={citiesByRegion.get(region.code) ?? []}
          isAr={isAr}
          onEditRegion={onEditRegion}
          onDeleteRegion={onDeleteRegion}
          onEditCity={onEditCity}
          onDeleteCity={onDeleteCity}
          onAddCity={onAddCity}
        />
      ))}

      {/* Unassigned cities */}
      {unassignedCities.length > 0 && (
        <>
          <Divider sx={{ my: 2 }}>
            <Typography variant='caption' color='text.disabled'>
              Unassigned Cities
            </Typography>
          </Divider>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {unassignedCities.map(city => (
              <Chip
                key={city.id}
                icon={<i className='ri-map-pin-2-line' style={{ fontSize: 13, color: COLORS.city }} />}
                label={isAr && city.nameAr ? city.nameAr : city.name}
                size='small'
                variant='outlined'
                sx={{ borderColor: `${COLORS.city}40`, color: COLORS.city }}
              />
            ))}
          </Box>
        </>
      )}

      {/* Activities panel — independent entity, not per-city */}
      <Divider sx={{ my: 3 }} />
      <ActivitiesPanel
        activities={activities}
        isAr={isAr}
        onAdd={onAddActivity}
        onEdit={onEditActivity}
        onDelete={onDeleteActivity}
      />
    </Box>
  )
}

export default LookupRelationsGraph
