'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { FirstAidBox, FirstAidUsage, FirstAidAlert } from '@/services/firstAidService'

interface Props {
  box: FirstAidBox | null
  usages: FirstAidUsage[]
  alerts: FirstAidAlert[]
  isAr: boolean
  base64Logo?: string
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch { return dateStr }
}

const BoxPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ box, usages, alerts, isAr, base64Logo }, ref) => {
    if (!box) return null

    return (
      <Box
        ref={ref}
        id='pdf-root'
        dir={isAr ? 'rtl' : 'ltr'}
        sx={{
          position: 'fixed', left: '-10000px', top: 0,
          width: '210mm', minHeight: '297mm',
          bgcolor: '#ffffff', color: '#000000',
          px: 8, py: 6, zIndex: -1, overflow: 'visible',
          '& *': {
            color: '#000000 !important',
            borderRadius: '0 !important',
            letterSpacing: '0 !important',
            wordSpacing: 'normal !important',
            textRendering: 'optimizeLegibility !important',
            fontFamily: "'Cairo', 'Arial', sans-serif !important",
            boxSizing: 'border-box'
          }
        }}
      >
        <style>{`
          #pdf-root * { color: #000000 !important; }
          #pdf-root .prevent-split { page-break-inside: avoid; break-inside: avoid; }
          #pdf-root table { page-break-inside: auto; width: 100%; border-collapse: collapse; }
          #pdf-root th, #pdf-root td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 11px; vertical-align: top; }
          #pdf-root th { background-color: #f5f5f5; font-weight: 700; }
          #pdf-root td { font-weight: 700; }
          #pdf-root .label { font-weight: 600; background-color: #fafafa; }
          #pdf-root tr { page-break-inside: avoid; break-inside: avoid; }
          #pdf-root thead { display: table-header-group; }
          @page { margin: 15mm; size: A4; }
        `}</style>

        {/* HEADER */}
        <Box data-pdf-header sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {base64Logo && <img src={base64Logo} alt='Logo' style={{ height: 42, width: 'auto' }} />}
              <Box sx={{ width: '1px', height: 38, bgcolor: '#ccc', mx: 1 }} />
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: '15px' }}>
                  {isAr ? 'تقرير صندوق إسعافات أولية' : 'First Aid Box Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {box.boxNumber}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: isAr ? 'row' : 'row-reverse' }}>
              <Box sx={{ textAlign: isAr ? 'left' : 'right' }}>
                <Typography sx={{ fontWeight: 900, fontSize: '14px' }}>EHSS</Typography>
                <Typography sx={{ fontSize: '8px' }}>{isAr ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}</Typography>
              </Box>
              <Box sx={{ width: '1px', height: 36, bgcolor: '#ccc', mx: 1 }} />
              <img src='/images/logos/SSMS_Logo.png' alt='SSMS' style={{ height: 36, width: 'auto' }} />
            </Box>
          </Box>
          <Divider sx={{ borderBottomWidth: 2, borderColor: '#333 !important', mb: 3 }} />
        </Box>

        {/* CONTENT */}
        <Box data-pdf-content>
          {/* Section 1: Box Overview */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'نظرة عامة على الصندوق' : 'Box Overview'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم الصندوق' : 'Box Number'}</td>
                  <td style={{ width: '25%' }}>{box.boxNumber}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'الحالة' : 'Status'}</td>
                  <td style={{ width: '25%' }}>{box.isActive ? (isAr ? 'نشط' : 'Active') : (isAr ? 'غير نشط' : 'Inactive')}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                  <td>{isAr ? (box.locationNameAr || box.locationName) : box.locationName}</td>
                  <td className='label'>{isAr ? 'المسؤول' : 'Responsible'}</td>
                  <td>{isAr ? (box.responsibleUserNameAr || box.responsibleUserName) : box.responsibleUserName}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'آخر فحص' : 'Last Inspection'}</td>
                  <td>{box.lastInspectionDate ? formatDate(box.lastInspectionDate, isAr ? 'ar' : 'en') : '—'}</td>
                  <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                  <td>{formatDate(box.createdAt, isAr ? 'ar' : 'en')}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'عدد العناصر' : 'Items Count'}</td>
                  <td>{box.items?.length ?? 0}</td>
                  <td className='label'>{isAr ? 'عدد التنبيهات' : 'Alerts Count'}</td>
                  <td>{alerts.length}</td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 2: Items */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'عناصر الصندوق' : 'Box Items'}
            </Typography>
            {!box.items || box.items.length === 0 ? (
              <Typography sx={{ fontSize: '11px' }}>{isAr ? 'لا توجد عناصر' : 'No items'}</Typography>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'الاسم (عربي)' : 'Name (AR)'}</th>
                    <th>{isAr ? 'الاسم (إنجليزي)' : 'Name (EN)'}</th>
                    <th>{isAr ? 'المطلوب' : 'Required'}</th>
                    <th>{isAr ? 'المتوفر' : 'Available'}</th>
                    <th>{isAr ? 'تاريخ الانتهاء' : 'Expiry Date'}</th>
                    <th>{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {box.items.map((item, i) => (
                    <tr key={item.id || i}>
                      <td style={{ fontWeight: 400 }}>{item.nameAr || item.name}</td>
                      <td style={{ fontWeight: 400 }}>{item.name}</td>
                      <td style={{ fontWeight: 400, textAlign: 'center' }}>{item.requiredQuantity}</td>
                      <td style={{ fontWeight: 400, textAlign: 'center' }}>{item.availableQuantity}</td>
                      <td style={{ fontWeight: 400 }}>{formatDate(item.expiryDate, isAr ? 'ar' : 'en')}</td>
                      <td style={{ fontWeight: 400, textAlign: 'center' }}>
                        {item.isExpired
                          ? (isAr ? 'منتهي' : 'Expired')
                          : item.isExpiringSoon
                            ? (isAr ? 'ينتهي قريباً' : 'Expiring Soon')
                            : item.isLowStock
                              ? (isAr ? 'مخزون منخفض' : 'Low Stock')
                              : (isAr ? 'جيد' : 'OK')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>

          {/* Section 3: Usage History */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'سجل الاستخدام' : 'Usage History'}
            </Typography>
            {!usages || usages.length === 0 ? (
              <Typography sx={{ fontSize: '11px' }}>{isAr ? 'لا توجد استخدامات' : 'No usage records'}</Typography>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'التاريخ' : 'Date'}</th>
                    <th>{isAr ? 'المستخدم' : 'Used By'}</th>
                    <th>{isAr ? 'النوع' : 'Type'}</th>
                    <th>{isAr ? 'العناصر' : 'Items'}</th>
                    <th>{isAr ? 'ملاحظات' : 'Notes'}</th>
                  </tr>
                </thead>
                <tbody>
                  {usages.map((usage, i) => (
                    <tr key={usage.id || i}>
                      <td style={{ fontWeight: 400 }}>{formatDate(usage.usageDate, isAr ? 'ar' : 'en')}</td>
                      <td style={{ fontWeight: 400 }}>
                        {usage.isEmployee
                          ? (isAr ? (usage.employeeNameAr || usage.employeeName) : usage.employeeName)
                          : (isAr ? (usage.injuredPersonNameAr || usage.injuredPersonName) : usage.injuredPersonName)}
                      </td>
                      <td style={{ fontWeight: 400, textAlign: 'center' }}>
                        {usage.isEmployee ? (isAr ? 'موظف' : 'Employee') : (isAr ? 'خارجي' : 'External')}
                      </td>
                      <td style={{ fontWeight: 400 }}>
                        {usage.itemsUsed?.map(iu =>
                          `${isAr ? (iu.itemNameAr || iu.itemName) : iu.itemName} × ${iu.quantity}`
                        ).join(', ') || '—'}
                      </td>
                      <td style={{ fontWeight: 400 }}>{usage.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>

          {/* Section 4: Alerts */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'التنبيهات' : 'Alerts'}
            </Typography>
            {!alerts || alerts.length === 0 ? (
              <Typography sx={{ fontSize: '11px' }}>{isAr ? 'لا توجد تنبيهات' : 'No alerts'}</Typography>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'العنصر' : 'Item'}</th>
                    <th>{isAr ? 'النوع' : 'Type'}</th>
                    <th>{isAr ? 'الرسالة' : 'Message'}</th>
                    <th>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((alert, i) => (
                    <tr key={alert.id || i}>
                      <td style={{ fontWeight: 400 }}>
                        {isAr ? (alert.firstAidItemNameAr || alert.firstAidItemName) : alert.firstAidItemName}
                      </td>
                      <td style={{ fontWeight: 400, textAlign: 'center' }}>
                        {alert.alertTypeName || (() => {
                          const map: Record<number, string> = { 0: 'Low Stock', 1: 'Expiring', 2: 'Expired' }
                          return isAr
                            ? ({ 0: 'مخزون منخفض', 1: 'ينتهي قريباً', 2: 'منتهي' }[alert.alertType] || '—')
                            : map[alert.alertType] || '—'
                        })()}
                      </td>
                      <td style={{ fontWeight: 400 }}>{isAr ? (alert.messageAr || alert.message) : (alert.message || alert.messageAr)}</td>
                      <td style={{ fontWeight: 400 }}>{formatDate(alert.createdAt, isAr ? 'ar' : 'en')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>
        </Box>

        {/* FOOTER */}
        <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #ccc' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
            <span>{isAr ? 'تم إنشاؤه بواسطة نظام EHSS' : 'Generated by EHSS System'}</span>
            <span>{isAr ? 'جميع الحقوق محفوظة' : 'All rights reserved'}</span>
          </Box>
        </Box>
      </Box>
    )
  }
)

BoxPrintContent.displayName = 'BoxPrintContent'
export default BoxPrintContent
