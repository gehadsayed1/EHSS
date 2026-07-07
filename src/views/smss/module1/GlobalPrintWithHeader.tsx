'use client'

import React, { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

interface GlobalPrintWithHeaderProps {
  title: string
  isRtl: boolean
  children: React.ReactNode
  base64Logo?: string
}

const GlobalPrintWithHeader = forwardRef<HTMLDivElement, GlobalPrintWithHeaderProps>(
  ({ title, isRtl, children, base64Logo: propLogo }, ref) => {
    const { base64: hookLogo } = useBase64Img()
    const logoToUse = propLogo || hookLogo || '/images/logos/SSMS_Logo.png'

    return (
      <Box
        id='pdf-root'
        ref={ref}
        dir={isRtl ? 'rtl' : 'ltr'}
        sx={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: '210mm',
          minHeight: '297mm',
          bgcolor: '#fff',
          color: '#000',
          p: '25mm 20mm 25mm 20mm',
          zIndex: -1,
          overflow: 'visible',
          '& *:not(i):not([class^="ri-"]):not([class*=" ri-"])': {
            borderRadius: '0 !important',
            letterSpacing: '0 !important',
            wordSpacing: 'normal !important',
            textRendering: 'optimizeLegibility !important',
            fontFamily: "'Cairo', sans-serif !important"
          }
        }}
      >
        <style>
          {`
            #pdf-root * {
              border-radius: 0 !important;
              letter-spacing: 0 !important;
            }
            .prevent-split {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            @media print {
              body { background: #fff; }
            }
          `}
        </style>

        {/* هيدر الطباعة */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            {/* الجزء الأيسر: شعار الشركة وتفاصيل المستند */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <img src={logoToUse} alt='Logo' style={{ height: 125, width: 'auto', objectFit: 'contain' }} />
                <Box
                  sx={{
                    height: 45,
                    borderInlineStart: '2px solid #e0e0e0',
                    mx: 1
                  }}
                />
              </Box>

              <Box sx={{ textAlign: isRtl ? 'right' : 'left' }}>
                <Typography
                  variant='subtitle1'
                  sx={{
                    fontWeight: 800,
                    color: 'primary.main',
                    fontFamily: "'Cairo', sans-serif",
                    lineHeight: 1.2
                  }}
                >
                  {title}
                </Typography>
                <Typography variant='caption' sx={{ display: 'block', color: '#666', mt: 0.5 }}>
                  {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Typography>
              </Box>
            </Box>

            {/* الجزء الأيمن: شعار النظام الرئيسي ومعلومات النظام */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: isRtl ? 'row-reverse' : 'row' }}>
              <img
                src='/images/logos/SSMS_Logo.png'
                alt='System Main Logo'
                style={{ height: 50, width: 'auto', objectFit: 'contain' }}
              />
              <Box
                sx={{
                  height: 45,
                  borderInlineStart: '2px solid #e0e0e0',
                  mx: 1
                }}
              />
              <Box sx={{ textAlign: isRtl ? 'right' : 'left' }}>
                <Typography variant='h6' sx={{ fontWeight: 900, color: '#32475c', lineHeight: 1 }}>
                  EHSS
                </Typography>
                <Typography variant='caption' sx={{ color: '#666', fontWeight: 600 }}>
                  {isRtl ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Divider sx={{ borderBottomWidth: 2, borderColor: '#32475c', mb: 4 }} />
        </Box>

        <Box sx={{ px: 2 }}>{children}</Box>
      </Box>
    )
  }
)

GlobalPrintWithHeader.displayName = 'GlobalPrintWithHeader'

export default GlobalPrintWithHeader
