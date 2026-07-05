'use client'

import { useRef, useEffect } from 'react'

import { useParams } from 'next/navigation'

import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import { X } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { FirstAidBox, FirstAidItem } from '@/services/firstAidService'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

type Props = {
  open: boolean
  box: FirstAidBox | null
  onClose: () => void
}

const getItemStatus = (item: FirstAidItem, t: any) => {
  if (item.isExpired)      return { label: t.items.status.expired,       color: '#c62828', bg: '#fde8e8' }
  if (item.isExpiringSoon) return { label: t.items.status.expiring_soon, color: '#e65100', bg: '#fff3e0' }
  if (item.isLowStock)     return { label: t.items.status.low_stock,     color: '#e65100', bg: '#fff3e0' }

  return { label: t.items.status.ok, color: '#1e7e34', bg: '#e6f4ea' }
}

const alertTypeKeyMap: Record<number, 'LowStock' | 'Expiring' | 'Expired'> = {
  0: 'LowStock',
  1: 'Expiring',
  2: 'Expired'
}

/* ─── shared table styles (identical to BoxesList print) ─── */
const thBase: React.CSSProperties = {
  border: '1px solid #c7d2f0',
  padding: '12px 16px',
  fontWeight: 700,
  color: '#32475c',
  textAlign: 'inherit',
  wordBreak: 'break-word',
  fontSize: '15px'
}

const tdBase: React.CSSProperties = {
  border: '1px solid #e0e6f5',
  padding: '11px 16px',
  wordBreak: 'break-word',
  fontSize: '15px'
}

const alertThBase: React.CSSProperties = { ...thBase, border: '1px solid #f0c7c7' }
const alertTdBase: React.CSSProperties = { ...tdBase, border: '1px solid #f0e0e0' }

const BoxExportDialog = ({ open, box, onClose }: Props) => {
  const contentRef = useRef<HTMLDivElement>(null)
  const iframeRef  = useRef<HTMLIFrameElement>(null)
  const dictionary = useDictionary()
  const params = useParams()
  const { lang: locale } = params

  const t = dictionary['first_aid']
  const isRtl = locale === 'ar'
  const { base64: companyLogo } = useBase64Img()

  const activeAlerts = (box?.alerts ?? []).filter(a => a.status === 0)
  const items = box?.items ?? []

  /* Copy the hidden content div into the iframe so the browser renders
     Arabic text natively (avoiding html2canvas RTL limitations). */
  const syncIframe = () => {
    const iframe    = iframeRef.current
    const container = contentRef.current

    if (!iframe || !container || !iframe.contentDocument) return

    const doc = iframe.contentDocument
    const dir = isRtl ? 'rtl' : 'ltr'

    doc.open()
    doc.close()

    const style = doc.createElement('style')

    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
      * { box-sizing: border-box; }
      body {
        font-family: 'Cairo', sans-serif;
        direction: ${dir};
        text-align: ${isRtl ? 'right' : 'left'};
        padding: 20px;
        margin: 0;
        background: #fff;
        color: #000;
      }
      table { width: 100%; border-collapse: collapse; }
      img   { max-height: 50px; width: auto; }
      @media print { body { padding: 0; } }
    `

    doc.head.appendChild(style)
    doc.body.style.direction = dir
    doc.body.innerHTML = ''
    doc.body.appendChild(container.cloneNode(true))
  }

  useEffect(() => {
    if (open) setTimeout(syncIframe, 200)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, box])

  const handlePrint = () => {
    const iframe = iframeRef.current

    if (iframe?.contentWindow) {
      iframe.contentWindow.focus()
      iframe.contentWindow.print()
    }
  }

  return (
    <>
      {/* ══════════════════════════════════════════════════════════
          Hidden content div — cloned into the iframe for printing.
          Same pattern as BoxesList printRef.
      ══════════════════════════════════════════════════════════ */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, overflow: 'hidden', height: 0 }}>
        <div
          ref={contentRef}
          style={{ width: '100%', direction: isRtl ? 'rtl' : 'ltr', padding: '20px', fontFamily: 'Cairo, sans-serif', boxSizing: 'border-box' }}
        >
          <style>{`html, body { overflow-x: hidden !important; margin: 0 !important; padding: 0 !important; box-sizing: border-box; }`}</style>

          {/* ── Header: logo + brand + title ── */}
          <div style={{ marginBottom: '20px', paddingBottom: '14px', borderBottom: '2px solid #32475c', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src={companyLogo || '/images/logos/SSMS_Logo.png'} alt='Logo' style={{ height: '125px', width: 'auto' }} />
              <div style={{ width: '2px', height: '48px', background: '#32475c', margin: '0 4px' }} />
              <div>
                <p style={{ margin: 0, fontWeight: 900, color: '#32475c', fontSize: '18px', lineHeight: '1' }}>EHSS</p>
                <p style={{ margin: 0, color: '#666', fontSize: '12px', fontWeight: 600 }}>
                  {isRtl ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
                </p>
              </div>
            </div>
            <div style={{ textAlign: isRtl ? 'left' : 'right' }}>
              <p style={{ margin: 0, fontWeight: 800, color: '#000', fontSize: '15px' }}>
                {isRtl ? 'تقرير صندوق الإسعافات الأولية' : 'First Aid Box Report'}
              </p>
              <p style={{ margin: '4px 0 0', color: '#666', fontSize: '13px' }}>
                {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <p style={{ margin: '2px 0 0', color: '#888', fontSize: '12px' }}>{box?.boxNumber}</p>
            </div>
          </div>

          {/* ── Box Info ── */}
          <div style={{ marginBottom: '20px', padding: '14px 16px', background: '#f8faff', border: '1px solid #e0e6f5', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px' }}>
            {[
              { label: t.boxes.box_number,     value: box?.boxNumber },
              { label: t.boxes.location,        value: isRtl ? (box?.locationNameAr || box?.locationName) : box?.locationName },
              { label: t.boxes.responsible,     value: isRtl ? (box?.responsibleUserNameAr || box?.responsibleUserName) : box?.responsibleUserName },
              { label: t.boxes.last_inspection, value: box?.lastInspectionDate ? new Date(box.lastInspectionDate).toLocaleDateString() : '—' }
            ].map(({ label, value }) => (
              <div key={label}>
                <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>{label}</p>
                <p style={{ margin: '2px 0 0', fontWeight: 600, fontSize: '14px', color: '#000' }}>{value ?? '—'}</p>
              </div>
            ))}
            <div>
              <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>{t.boxes.status}</p>
              <span style={{ display: 'inline-block', marginTop: '4px', padding: '2px 12px', fontSize: '13px', fontWeight: 600, background: box?.isActive ? '#e6f4ea' : '#f1f1f1', color: box?.isActive ? '#1e7e34' : '#666' }}>
                {box?.isActive ? t.boxes.active : t.boxes.inactive}
              </span>
            </div>
            {activeAlerts.length > 0 && (
              <div>
                <p style={{ margin: 0, color: '#888', fontSize: '12px' }}>{t.boxes.alerts_count}</p>
                <span style={{ display: 'inline-block', marginTop: '4px', padding: '2px 12px', fontSize: '13px', fontWeight: 600, background: '#fde8e8', color: '#c62828' }}>
                  {activeAlerts.length}
                </span>
              </div>
            )}
          </div>

          {/* ── Items Table ── */}
          <p style={{ margin: '0 0 8px', fontWeight: 700, color: '#32475c', fontSize: '15px' }}>
            {t.items.list_title} ({items.length})
          </p>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px', tableLayout: 'fixed', marginBottom: '24px' }}>
            <thead>
              <tr style={{ background: '#eef2ff' }}>
                <th style={thBase}>{t.items.fields.name}</th>
                <th style={{ ...thBase, width: '110px', textAlign: 'center' }}>{t.items.fields.required_quantity}</th>
                <th style={{ ...thBase, width: '110px', textAlign: 'center' }}>{t.items.fields.available_quantity}</th>
                <th style={{ ...thBase, width: '130px' }}>{t.items.fields.expiry_date}</th>
                <th style={{ ...thBase, width: '140px' }}>{t.boxes.status}</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ ...tdBase, textAlign: 'center', color: '#888' }}>
                    {isRtl ? 'لا توجد مواد' : 'No items'}
                  </td>
                </tr>
              ) : (
                items.map((item, i) => {
                  const status = getItemStatus(item, t)

                  return (
                    <tr key={item.id} style={{ background: i % 2 === 0 ? '#fff' : '#f8faff' }}>
                      <td style={tdBase}>{isRtl ? (item.nameAr || item.name) : item.name}</td>
                      <td style={{ ...tdBase, textAlign: 'center' }}>{item.requiredQuantity}</td>
                      <td style={{ ...tdBase, textAlign: 'center' }}>{item.availableQuantity}</td>
                      <td style={tdBase}>{new Date(item.expiryDate).toLocaleDateString()}</td>
                      <td style={tdBase}>
                        <span style={{ display: 'inline-block', padding: '3px 10px', fontSize: '13px', fontWeight: 600, background: status.bg, color: status.color }}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>

          {/* ── Active Alerts Table ── */}
          {activeAlerts.length > 0 && (
            <>
              <p style={{ margin: '0 0 8px', fontWeight: 700, color: '#c62828', fontSize: '15px' }}>
                {isRtl ? `التنبيهات النشطة (${activeAlerts.length})` : `Active Alerts (${activeAlerts.length})`}
              </p>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px', tableLayout: 'fixed', marginBottom: '24px' }}>
                <thead>
                  <tr style={{ background: '#fff3f3' }}>
                    <th style={alertThBase}>{t.alerts.fields.item}</th>
                    <th style={{ ...alertThBase, width: '150px' }}>{t.alerts.fields.type}</th>
                    <th style={alertThBase}>{t.alerts.fields.message}</th>
                    <th style={{ ...alertThBase, width: '130px' }}>{t.alerts.fields.created_at}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeAlerts.map((alert, i) => {
                    const typeKey = alertTypeKeyMap[alert.alertType]

                    return (
                      <tr key={alert.id} style={{ background: i % 2 === 0 ? '#fff' : '#fff8f8' }}>
                        <td style={alertTdBase}>
                          {isRtl ? (alert.firstAidItemNameAr || alert.firstAidItemName) : alert.firstAidItemName}
                        </td>
                        <td style={alertTdBase}>
                          <span style={{ display: 'inline-block', padding: '3px 10px', fontSize: '13px', fontWeight: 600, background: typeKey === 'Expired' ? '#fde8e8' : '#fff3e0', color: typeKey === 'Expired' ? '#c62828' : '#e65100' }}>
                            {typeKey ? t.alerts.types[typeKey] : alert.alertTypeName}
                          </span>
                        </td>
                        <td style={{ ...alertTdBase, color: '#555' }}>
                          {isRtl ? (alert.messageAr || alert.message) : (alert.message || alert.messageAr)}
                        </td>
                        <td style={alertTdBase}>{new Date(alert.createdAt).toLocaleDateString()}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </>
          )}

          {/* ── Footer ── */}
          <div style={{ marginTop: '24px', paddingTop: '12px', borderTop: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ margin: 0, color: '#999', fontSize: '12px' }}>
              {isRtl ? 'تم إنشاؤه بواسطة نظام EHSS في: ' : 'Generated by EHSS System on: '}
              {new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US')}
            </p>
            <p style={{ margin: 0, color: '#999', fontSize: '12px' }}>{box?.boxNumber}</p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          Dialog — shows the iframe preview + print button
      ══════════════════════════════════════════════════════════ */}
      <Dialog open={open} onClose={onClose} maxWidth='lg' fullWidth
        sx={{ '& .MuiDialog-paper': { background: 'var(--c1-bg-color)' } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
          <Typography variant='h5' sx={{ fontWeight: 700 }}>
            {isRtl ? 'معاينة التصدير' : 'Export Preview'}
          </Typography>
          <IconButton onClick={onClose}><X /></IconButton>
        </Box>

        <DialogContent dividers sx={{ p: 2, overflow: 'hidden' }}>
          <iframe
            ref={iframeRef}
            style={{ width: '100%', height: '600px', border: '1px solid #e0e0e0', display: 'block' }}
          />
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handlePrint} variant='contained' startIcon={<i className='ri-printer-line' />}>
            {(dictionary['shared'] as any).Print ?? 'Print'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default BoxExportDialog
