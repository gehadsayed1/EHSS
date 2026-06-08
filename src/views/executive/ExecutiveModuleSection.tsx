'use client'

import Link from 'next/link'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import { useTheme } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'
import DonutChart from './components/DonutChart'
import BarChart from './components/BarChart'
import GaugeChart from './components/GaugeChart'
import type { ModuleConfigEntry } from './data/moduleConfig'
import { getStatIcon } from './data/moduleConfig'

interface ModuleData {
  [key: string]: unknown
}
interface Props {
  config: ModuleConfigEntry
  data: ModuleData | null
  lang: string
}

// ── safe number — never throws ───────────────────────────────────────────────
const n = (v: unknown): number => (typeof v === 'number' && isFinite(v) && !Number.isNaN(v) ? v : 0)

const safePct = (a: number, b: number) => (b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0)

// ── Stat pill ────────────────────────────────────────────────────────────────
const StatPill = ({
  label,
  value,
  icon,
  color,
  isDark
}: {
  label: string
  value: number | string
  icon: string
  color: string
  isDark: boolean
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      p: '6px 10px',
      borderRadius: '10px',
      border: '1px solid',
      borderColor: isDark ? `${color}24` : `${color}1C`,
      background: isDark ? `${color}0E` : `${color}07`,
      height: '100%',
      minWidth: 0
    }}
  >
    <Box
      sx={{
        width: 26,
        height: 26,
        borderRadius: '8px',
        flexShrink: 0,
        background: isDark ? `${color}1E` : `${color}14`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <i className={icon} style={{ fontSize: 13, color }} />
    </Box>
    <Box sx={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
      <Typography sx={{ display: 'block', fontWeight: 800, lineHeight: 1.1, color, fontSize: '0.77rem' }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </Typography>
      <Typography
        color='text.disabled'
        sx={{
          display: 'block',
          fontSize: '0.6rem',
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}
      >
        {label}
      </Typography>
    </Box>
  </Box>
)

// ── Chart container ──────────────────────────────────────────────────────────
// Top corners flat (flush against stats grid above), bottom corners 12 px.
// All content is flexed to centre so the chart never floats to one side.
const ChartContainer = ({
  title,
  color,
  isDark,
  children,
  minH = 220
}: {
  title: string
  color: string
  isDark: boolean
  children: React.ReactNode
  minH?: number
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      borderRadius: '0 0 12px 12px', // flat top, 12 px bottom
      border: '1px solid',
      borderTop: 'none', // merge visually with stat pills above
      borderColor: isDark ? `${color}1C` : `${color}12`,
      background: isDark ? `${color}06` : `${color}03`,
      overflow: 'hidden',
      minHeight: minH
    }}
  >
    {/* label row */}
    <Typography
      variant='caption'
      fontWeight={700}
      sx={{
        display: 'block',
        px: 1.5,
        pt: 1,
        pb: 0.5,
        color: 'text.secondary',
        fontSize: '0.65rem',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        flexShrink: 0
      }}
    >
      {title}
    </Typography>

    {/* centred chart */}
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        px: 0.5,
        pb: 1
      }}
    >
      {children}
    </Box>
  </Box>
)

// ── Main component ────────────────────────────────────────────────────────────
const ExecutiveModuleSection = ({ config, data, lang }: Props) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const dictionary = useDictionary()
  const ed = dictionary['executiveDashboard']
  const mod = (ed?.modules as Record<string, Record<string, unknown>> | undefined)?.[config.key] ?? {}

  if (!data) return null

  // Ordered palette — first colour is always the module's own colour
  const PALETTE = [
    config.color,
    '#FEB019',
    '#00E396',
    '#008FFB',
    '#775DD0',
    '#FF6B6B',
    '#00B8A9',
    '#8C57FF',
    '#FF4560',
    '#34D399'
  ]

  // ── Stat pills ──────────────────────────────────────────────────────────
  const rawPillValues = config.statKeys.slice(0, 4).map((key) =>
    key === 'totalStorageSizeFormatted'
      ? typeof data[key] === 'string'
        ? (data[key] as string)
        : String(data[key] ?? '–')
      : n(data[key])
  )
  // Override first pill with sum of breakdown for visual consistency
  const breakdownNumeric = rawPillValues.slice(1).every((v) => typeof v === 'number')
  if (breakdownNumeric && rawPillValues.length >= 4) {
    rawPillValues[0] = (rawPillValues.slice(1) as number[]).reduce((a, b) => a + b, 0)
  }
  const pills = config.statKeys.slice(0, 4).map((key, i) => ({
    label: (Array.isArray(mod.stats) ? (mod.stats as string[])[i] : undefined) ?? config.statLabels[i] ?? key,
    value: rawPillValues[i],
    icon: getStatIcon(key),
    color: PALETTE[i % PALETTE.length]
  }))

  // ── Completion chip ─────────────────────────────────────────────────────
  // Uses the sum-computed first pill (total) and the last pill (closed/completed)
  const chipTotal = typeof rawPillValues[0] === 'number' ? rawPillValues[0] : 0
  const chipDone = typeof rawPillValues[rawPillValues.length - 1] === 'number' ? (rawPillValues[rawPillValues.length - 1] as number) : 0
  const cpct = safePct(chipDone, chipTotal)
  const chipColor = cpct >= 75 ? '#00E396' : cpct >= 50 ? '#FEB019' : '#FF4560'
  const moduleHref = `/${lang}${config.href}`

  // ── Chart series ────────────────────────────────────────────────────────
  const hasChart = config.chartKind !== 'none' && config.chartSeriesKeys.length > 0
  const rawSeries = config.chartSeriesKeys.map(k => n(data[k]))
  const hasData = rawSeries.some(v => v > 0)
  const dictLabels = mod.chartLabels as string[] | undefined
  const chartLabels = (dictLabels && dictLabels.length > 0 ? dictLabels : config.chartLabels).slice(
    0,
    config.chartSeriesKeys.length
  )
  const chartTitle = (mod.chartTitle as string | undefined) ?? config.chartTitle
  const chartColors = config.chartSeriesKeys.map((_, i) => PALETTE[i % PALETTE.length])

  // For gauge: series[0] = value, series[1] = total
  const gaugeVal = rawSeries[0] ?? 0
  const gaugeTot = rawSeries[1] != null && rawSeries[1] > 0 ? rawSeries[1] : Math.max(gaugeVal, 1)

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: isDark ? `${config.color}1E` : `${config.color}14`,
        borderRadius: '14px',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: isDark
          ? `linear-gradient(160deg, ${config.color}08 0%, transparent 50%)`
          : `linear-gradient(160deg, ${config.color}04 0%, transparent 50%)`,
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 10px 28px ${config.color}14` }
      }}
    >
      {/* 3 px gradient top bar */}
      <Box sx={{ height: 3, background: config.gradient, flexShrink: 0 }} />

      {/* faint watermark */}
      <Box
        sx={{
          position: 'absolute',
          top: 6,
          right: 6,
          opacity: isDark ? 0.04 : 0.025,
          pointerEvents: 'none',
          lineHeight: 0
        }}
      >
        <i className={config.icon} style={{ fontSize: 80, color: config.color }} />
      </Box>

      <CardContent sx={{ p: 2, pb: '14px !important', position: 'relative', zIndex: 1 }}>
        {/* ── Header ── */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, mb: 1.75 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              minWidth: 34,
              borderRadius: '10px',
              background: config.gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: `0 3px 10px ${config.color}30`
            }}
          >
            <i className={config.icon} style={{ fontSize: 17, color: '#fff' }} />
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontWeight={800} lineHeight={1.2} noWrap sx={{ color: config.color, fontSize: '0.82rem' }}>
              {(mod.title as string | undefined) ?? config.title}
            </Typography>
            <Typography color='text.secondary' noWrap sx={{ fontSize: '0.66rem', lineHeight: 1.3, display: 'block' }}>
              {(mod.subtitle as string | undefined) ?? config.subtitle}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
            {chipTotal > 0 && (
              <Tooltip title={`${chipDone.toLocaleString()} / ${chipTotal.toLocaleString()}`} placement='top'>
                <Chip
                  label={`${cpct}%`}
                  size='small'
                  sx={{
                    bgcolor: isDark ? `${chipColor}1E` : `${chipColor}14`,
                    color: chipColor,
                    fontWeight: 800,
                    fontSize: '0.65rem',
                    height: 20,
                    cursor: 'default',
                    borderRadius: '6px'
                  }}
                />
              </Tooltip>
            )}
            <Link href={moduleHref} style={{ textDecoration: 'none' }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: config.color,
                  fontWeight: 700,
                  fontSize: '0.67rem',
                  opacity: 0.75,
                  whiteSpace: 'nowrap',
                  '&:hover': { opacity: 1 }
                }}
              >
                {(ed?.view as string | undefined) ?? 'View'}
                <i
                  className={lang === 'ar' ? 'ri-arrow-left-s-line' : 'ri-arrow-right-s-line'}
                  style={{ fontSize: 13 }}
                />
              </Box>
            </Link>
          </Box>
        </Box>

        {/* ── Stat pills 2 × 2 ── */}
        <Grid
          container
          spacing={0.75}
          sx={{ mb: hasChart ? 0 : 0 }} // no bottom margin — chart container sits flush below
        >
          {pills.map(p => (
            <Grid key={p.label} size={{ xs: 6 }}>
              <StatPill label={p.label} value={p.value} icon={p.icon} color={p.color} isDark={isDark} />
            </Grid>
          ))}
        </Grid>

        {/* ── Chart — single, full width ── */}
        {hasChart && (
          <Box sx={{ mt: 0.75 }}>
            {!hasData ? (
              <ChartContainer title={chartTitle} color={config.color} isDark={isDark} minH={160}>
                <Typography variant='caption' color='text.disabled' fontSize='0.74rem'>
                  {(ed?.noData as string | undefined) ?? 'No data'}
                </Typography>
              </ChartContainer>
            ) : config.chartKind === 'donut' ? (
              <ChartContainer title={chartTitle} color={config.color} isDark={isDark} minH={240}>
                <Box sx={{ width: '100%' }}>
                  <DonutChart
                    series={rawSeries}
                    labels={chartLabels}
                    colors={chartColors}
                    height={220}
                    centerLabel={chartTitle}
                    lang={lang}
                  />
                </Box>
              </ChartContainer>
            ) : config.chartKind === 'bar' ? (
              <ChartContainer
                title={chartTitle}
                color={config.color}
                isDark={isDark}
                minH={Math.max(180, chartLabels.length * 38 + 40)}
              >
                <Box sx={{ width: '100%' }}>
                  <BarChart
                    series={[{ name: chartTitle, data: rawSeries }]}
                    categories={chartLabels}
                    colors={chartColors}
                    horizontal
                    height={Math.max(160, chartLabels.length * 38)}
                    lang={lang}
                  />
                </Box>
              </ChartContainer>
            ) : config.chartKind === 'gauge' ? (
              <ChartContainer title={chartTitle} color={config.color} isDark={isDark} minH={220}>
                {/* GaugeChart receives the module's own colour — no semantic override */}
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <GaugeChart value={gaugeVal} total={gaugeTot} label={chartTitle} color={config.color} height={200} lang={lang} />
                </Box>
              </ChartContainer>
            ) : null}
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default ExecutiveModuleSection
