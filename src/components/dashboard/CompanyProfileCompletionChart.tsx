'use client'

import { useParams } from 'next/navigation'

import Link from 'next/link'

import { Card, CardHeader, CardContent, Button } from '@mui/material'

import AppReactApexCharts from '@/libs/styles/AppReactApexCharts'

import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  completedFields: number
  totalFields: number
}

const CompanyProfileCompletionChart = ({ completedFields, totalFields }: Props) => {
  const percentage = totalFields ? Math.round((completedFields / totalFields) * 100) : 0
  let dictionary = useDictionary()
  const params = useParams()

  const { lang: locale } = params

  let options: ApexCharts.ApexOptions = {
    series: [72],
    chart: {
      height: 350,
      type: 'radialBar',
      toolbar: {
        show: false
      },
      animations: { enabled: true }
    },
    plotOptions: {
      radialBar: {
        startAngle: 0,
        endAngle: 360,
        hollow: {
          margin: 0,
          size: '70%',
          background: 'transparent',
          image: undefined,
          imageOffsetX: 0,
          imageOffsetY: 0,
          position: 'front',
          dropShadow: {
            enabled: true,
            top: 3,
            left: 0,
            blur: 4,
            opacity: 0.5
          }
        },
        track: {
          background: '#fff',
          strokeWidth: '67%',
          margin: 0, // margin is in pixels
          dropShadow: {
            enabled: true,
            top: -3,
            left: 0,
            blur: 4,
            opacity: 0.2
          }
        },

        dataLabels: {
          show: true,
          name: {
            offsetY: -10,
            show: true,
            color: 'var(--mui-palette-text-secondary)',
            fontSize: '15px'
          },
          value: {
            offsetY: 5,
            show: true,
            color: 'var(--mui-palette-text-primary)',
            fontSize: '22px',
            fontWeight: 600,
            formatter: () => `${percentage}%`
          }
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'horizontal',
        shadeIntensity: 0.5,
        gradientToColors: ['#ABE5A1'],
        inverseColors: true,
        opacityFrom: 1,
        opacityTo: 1,
        stops: [0, 100]
      }
    },
    stroke: {
      lineCap: 'round'
    },
    labels: [dictionary['navigation'].dashboardComps.profile_completion]
  }

  return (
    <Card>
      <CardHeader
        title={dictionary['navigation'].dashboardComps.company_profile_completion}
        subheader={``}
        className='pbe-0'
        action={
          <Button
            component={Link}
            href={`/${locale}/master-data-compliance-management/company-info`}
            variant='contained'
            size='large'
            sx={{
              px: 4,
              borderRadius: 6,
              fontWeight: 600,
              fontSize: '14px',
              gap: 2
            }}
          >
            <span className='flex items-center gap-2'>
              <i style={{ fontSize: '20px', color: 'white' }} className='ri-profile-line'></i>{' '}
              {dictionary['navigation'].dashboardComps.Complete}
            </span>
          </Button>
        }
      />

      <CardContent>
        <AppReactApexCharts type='radialBar' height={320} options={options} series={[percentage]} />
      </CardContent>
    </Card>
  )
}

export default CompanyProfileCompletionChart
