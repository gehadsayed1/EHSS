import ExcelJS from 'exceljs'
import { format } from 'date-fns'

import type { IncidentListItem } from '@/types/incidents'

const NAVY = 'FF1B2A4A'
const BORDER = 'FFD0D5DD'
const ROW_BORDER = 'FFE8ECF0'
const STRIPE = 'FFF8F9FA'
const WHITE = 'FFFFFFFF'

function addHeaderRow(ws: ExcelJS.Worksheet): void {
  const row = ws.getRow(1)
  row.height = 22
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: WHITE }, size: 11, name: 'Cairo' }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    cell.border = {
      top: { style: 'thin', color: { argb: BORDER } },
      bottom: { style: 'thin', color: { argb: BORDER } },
      left: { style: 'thin', color: { argb: BORDER } },
      right: { style: 'thin', color: { argb: BORDER } }
    }
  })
}

function addDataRow(ws: ExcelJS.Worksheet, inc: IncidentListItem, idx: number): void {
  const even = idx % 2 === 0
  const row = ws.addRow({
    index: idx + 1,
    incidentNumber: inc.incidentNumber,
    typeName: inc.typeName,
    statusName: inc.statusName,
    incidentDateTime: inc.incidentDateTime ? format(new Date(inc.incidentDateTime), 'yyyy-MM-dd HH:mm') : '-',
    location: inc.location || inc.locationAr || '-',
    reportedByName: inc.reportedByName || '-',
    reportedAt: inc.reportedAt ? format(new Date(inc.reportedAt), 'yyyy-MM-dd HH:mm') : '-',
    directOfficerName: inc.directOfficerName || '-',
    priorityName: inc.priorityName || '-'
  })

  row.eachCell((cell) => {
    cell.font = { size: 10, name: 'Cairo' }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    cell.border = {
      top: { style: 'thin', color: { argb: ROW_BORDER } },
      bottom: { style: 'thin', color: { argb: ROW_BORDER } },
      left: { style: 'thin', color: { argb: ROW_BORDER } },
      right: { style: 'thin', color: { argb: ROW_BORDER } }
    }
    if (even) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: STRIPE } }
    }
  })
}

export async function buildIncidentExcel(incidents: IncidentListItem[]): Promise<void> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'EHSS SSMS'
  workbook.created = new Date()

  const ws = workbook.addWorksheet('Incidents Report', {
    views: [{ rightToLeft: true }]
  })

  ws.columns = [
    { header: '#', key: 'index', width: 5 },
    { header: 'Incident Number', key: 'incidentNumber', width: 18 },
    { header: 'Type', key: 'typeName', width: 20 },
    { header: 'Status', key: 'statusName', width: 16 },
    { header: 'Date/Time', key: 'incidentDateTime', width: 22 },
    { header: 'Location', key: 'location', width: 25 },
    { header: 'Reported By', key: 'reportedByName', width: 20 },
    { header: 'Reported At', key: 'reportedAt', width: 22 },
    { header: 'Direct Officer', key: 'directOfficerName', width: 20 },
    { header: 'Priority', key: 'priorityName', width: 12 }
  ]

  addHeaderRow(ws)

  incidents.forEach((inc, idx) => addDataRow(ws, inc, idx))

  const buf = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.setAttribute('download', `Incidents-Report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
