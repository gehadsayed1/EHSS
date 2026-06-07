'use client'

import Link from 'next/link'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'

import { useDictionary } from '@/contexts/DictionaryContext'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import DonutChart from './components/DonutChart'
import BarChart from './components/BarChart'
import GaugeChart from './components/GaugeChart'
import type { ModuleConfigEntry } from './data/moduleConfig'
import { getStatIcon } from './data/moduleConfig'

interface ModuleData {
  [key: string]: unknown
}

interface ExecutiveModuleSectionProps {
  config: ModuleConfigEntry
  data: ModuleData | null
  lang: string
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

const ExecutiveModuleSection = ({ config, data, lang }: ExecutiveModuleSectionProps) => {
  const dictionary = useDictionary()
  const ed = dictionary['executiveDashboard']
  const mod = ed?.modules?.[config.key] ?? {}

  if (!data) return null

  const moduleColors = ['#FF4560', '#FEB019', '#008FFB', '#00E396', '#775DD0', '#FF6B6B', '#8C57FF', '#00B8A9', '#1E88E5']
  const labels = (mod.chartLabels ?? config.chartLabels) as string[]
  const chartTitle = mod.chartTitle ?? config.chartTitle

  const stats = config.statKeys.slice(0, 4).map((key, idx) => ({
    label: (mod.stats as string[])?.[idx] ?? config.statLabels[idx] ?? key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, s => s.toUpperCase())
      .replace(/Count$/, '')
      .trim(),
    value: n(data[key]),
    icon: getStatIcon(key),
    color: idx === 0 ? config.color : moduleColors[idx % moduleColors.length]
  }))

  const primaryChart = config.chartKind === 'donut'
    ? {
        chart: (
          <DonutChart
            series={config.chartSeriesKeys.map(k => n(data[k]))}
            labels={labels}
            colors={moduleColors.slice(0, config.chartSeriesKeys.length)}
            height={200}
          />
        )
      }
    : config.chartKind === 'bar'
      ? {
          chart: (
            <BarChart
              series={[{ name: chartTitle, data: config.chartSeriesKeys.map(k => n(data[k])) }]}
              categories={labels}
              colors={[config.color]}
              horizontal
              height={200}
            />
          )
        }
      : config.chartKind === 'gauge'
        ? {
            chart: (
              <GaugeChart
                value={config.chartSeriesKeys.length >= 1 ? n(data[config.chartSeriesKeys[0]]) : 0}
                total={config.chartSeriesKeys.length >= 2 ? n(data[config.chartSeriesKeys[1]]) : n(data[config.chartSeriesKeys[0]]) || 1}
                label={chartTitle}
                color={config.color}
                height={200}
              />
            )
          }
        : null

  const hasSecondaryChart = config.chartKind !== 'none' && stats.length >= 3

  const moduleHref = `/${lang}${config.href}`

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: `0 12px 32px ${config.color}14` }
      }}
    >
      <Box sx={{ height: 4, background: config.gradient }} />
      <Box sx={{ position: 'absolute', top: -4, right: -4, opacity: 0.04, pointerEvents: 'none' }}>
        <i className={config.icon} style={{ fontSize: 80, color: config.color }} />
      </Box>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              minWidth: 36,
              borderRadius: '8px',
              background: config.gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: `0 4px 12px ${config.color}30`
            }}
          >
            <i className={config.icon} style={{ fontSize: 18, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              lineHeight={1.2}
              sx={{ color: config.color, fontSize: '0.82rem', wordBreak: 'break-word' }}
            >
              {mod.title ?? config.title}
            </Typography>
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{ lineHeight: 1.3, wordBreak: 'break-word', display: 'block' }}
            >
              {mod.subtitle ?? config.subtitle}
            </Typography>
          </Box>
          <Link href={moduleHref} style={{ textDecoration: 'none', flexShrink: 0 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.25,
                color: config.color,
                fontWeight: 700,
                fontSize: '0.68rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                mt: 0.25,
                '&:hover': { opacity: 0.8 }
              }}
            >
              {ed?.view ?? 'View'}
              <i className={lang === 'ar' ? 'ri-arrow-left-s-line' : 'ri-arrow-right-s-line'} style={{ fontSize: 14 }} />
            </Box>
          </Link>
        </Box>

        <Grid container spacing={1} sx={{ mb: config.chartKind !== 'none' ? 1.5 : 0 }}>
          {stats.map(st => (
            <Grid key={st.label} size={{ xs: 6 }}>
              <ModuleStatCard
                label={st.label}
                value={st.value}
                icon={st.icon}
                color={st.color}
              />
            </Grid>
          ))}
        </Grid>

        {primaryChart && (
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, md: hasSecondaryChart ? 6 : 12 }}>
              <Box
                sx={{
                  borderRadius: 1.5,
                  p: 1,
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                  height: '100%'
                }}
              >
                <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 0.25 }}>
                  {chartTitle}
                </Typography>
                {primaryChart.chart}
              </Box>
            </Grid>
            {hasSecondaryChart && (
              <Grid size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    borderRadius: 1.5,
                    p: 1,
                    bgcolor: 'action.hover',
                    border: '1px solid',
                    borderColor: 'divider',
                    height: '100%'
                  }}
                >
                  <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 0.25 }}>
                    {stats[0]?.label ?? ''}
                  </Typography>
                  <BarChart
                    series={[{
                      name: stats[0]?.label ?? '',
                      data: stats.slice(1).map(s => s.value)
                    }]}
                    categories={stats.slice(1).map(s => s.label)}
                    colors={[config.color]}
                    horizontal
                    height={180}
                  />
                </Box>
              </Grid>
            )}
          </Grid>
        )}
      </CardContent>
    </Card>
  )
}

export default ExecutiveModuleSection
