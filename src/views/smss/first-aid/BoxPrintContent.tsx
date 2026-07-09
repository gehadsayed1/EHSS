'use client'

import { forwardRef } from 'react'
import { Typography } from '@mui/material'

import type { FirstAidBox, FirstAidUsage, FirstAidAlert } from '@/services/firstAidService'
import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

interface Props {
  box: FirstAidBox | null
  usages: FirstAidUsage[]
  alerts: FirstAidAlert[]
  isAr: boolean
  base64Logo?: string
}

const BoxPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ box, usages, alerts, isAr, base64Logo }, ref) => {
    if (!box) return null

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تقرير صندوق إسعافات أولية' : 'First Aid Box Report'}
        subtitle={box.boxNumber}
        isRtl={isAr}
        base64Logo={base64Logo}
      >
        {/* Section 1: Box Overview */}
        <PrintSection title={isAr ? 'نظرة عامة على الصندوق' : 'Box Overview'} isRtl={isAr}>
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
                <td>{box.lastInspectionDate ? printFormatDate(box.lastInspectionDate, isAr ? 'ar' : 'en') : '\u2014'}</td>
                <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                <td>{printFormatDate(box.createdAt, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'عدد العناصر' : 'Items Count'}</td>
                <td>{box.items?.length ?? 0}</td>
                <td className='label'>{isAr ? 'عدد التنبيهات' : 'Alerts Count'}</td>
                <td>{alerts.length}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 2: Items */}
        <PrintSection title={isAr ? 'عناصر الصندوق' : 'Box Items'} isRtl={isAr}>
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
                    <td style={{ fontWeight: 400 }}>{printFormatDate(item.expiryDate, isAr ? 'ar' : 'en')}</td>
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
        </PrintSection>

        {/* Section 3: Usage History */}
        <PrintSection title={isAr ? 'سجل الاستخدام' : 'Usage History'} isRtl={isAr}>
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
                    <td style={{ fontWeight: 400 }}>{printFormatDate(usage.usageDate, isAr ? 'ar' : 'en')}</td>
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
                      ).join(', ') || '\u2014'}
                    </td>
                    <td style={{ fontWeight: 400 }}>{usage.notes || '\u2014'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </PrintSection>

        {/* Section 4: Alerts */}
        <PrintSection title={isAr ? 'التنبيهات' : 'Alerts'} isRtl={isAr}>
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
                          ? ({ 0: 'مخزون منخفض', 1: 'ينتهي قريباً', 2: 'منتهي' }[alert.alertType] || '\u2014')
                          : map[alert.alertType] || '\u2014'
                      })()}
                    </td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (alert.messageAr || alert.message) : (alert.message || alert.messageAr)}</td>
                    <td style={{ fontWeight: 400 }}>{printFormatDate(alert.createdAt, isAr ? 'ar' : 'en')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </PrintSection>
      </PrintContentWrapper>
    )
  }
)

BoxPrintContent.displayName = 'BoxPrintContent'
export default BoxPrintContent
