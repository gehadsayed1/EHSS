import type { KPILevel } from '@/types/spi'

export const PRINT_COLORS = {
  accent: '#1B2A4A',
  muted: '#5A6C7D',
  border: '#D0D5DD',
  bg: '#F8F9FA',
  tableHeader: '#F0F2F5',
  success: '#1B8A3D',
  white: '#ffffff',
  divider: '#32475c'
}

export const PRINT_SPACING = {
  pageMargin: '25mm 20mm',
  headerPadding: 0,
  contentPadding: 2,
  sectionGap: 24,
  itemGap: 12,
  signatureHeight: 40
}

export const STATUS_LEVEL_COLORS: Record<KPILevel, string> = {
  EXCELLENT: '#56CA00',
  ACCEPTED: '#16B1FF',
  MEDIUM: '#FFB400',
  HIGH: '#FF8C00',
  DANGEROUS: '#FF4C51'
}

export const PRINT_CSS = `
  #pdf-root * {
    border-radius: 0 !important;
    letter-spacing: 0 !important;
    box-shadow: none !important;
  }
  .prevent-split {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
  .print-title {
    font-size: 16px;
    font-weight: 900;
    color: ${PRINT_COLORS.accent};
    line-height: 1.2;
  }
  .print-subtitle {
    font-size: 10px;
    color: ${PRINT_COLORS.muted};
  }
  .print-section-title {
    font-size: 14px;
    font-weight: 800;
    color: ${PRINT_COLORS.accent};
    border-bottom: 2px solid ${PRINT_COLORS.accent};
    padding-bottom: 6px;
    margin-bottom: 12px;
  }
  .print-label {
    font-size: 9px;
    color: ${PRINT_COLORS.muted};
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 4px;
  }
  .print-value {
    font-size: 12px;
    font-weight: 600;
    color: ${PRINT_COLORS.accent};
  }
  .print-muted { color: ${PRINT_COLORS.muted} !important; }
  .print-accent { color: ${PRINT_COLORS.accent} !important; }
  .print-accent-bg { background-color: ${PRINT_COLORS.accent} !important; color: #fff !important; }
  .print-border { border-color: ${PRINT_COLORS.border} !important; }
  .print-success { color: ${PRINT_COLORS.success} !important; }
  .print-table-header { background-color: ${PRINT_COLORS.tableHeader} !important; font-weight: 700 !important; font-size: 10px !important; color: ${PRINT_COLORS.accent} !important; text-transform: uppercase; }
  .print-card { background-color: ${PRINT_COLORS.bg}; border: 1px solid #E8ECF0; padding: 10px; }
  .print-card-title { font-size: 11px; font-weight: 700; color: ${PRINT_COLORS.accent}; margin-bottom: 4px; }
  .print-card-value { font-size: 13px; font-weight: 600; color: ${PRINT_COLORS.accent}; }
  .print-signature { height: 40px; object-fit: contain; display: block; }
  .print-image { max-height: 120px; max-width: 160px; border: 1px solid #ccc; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th, td { border: 1px solid ${PRINT_COLORS.border}; padding: 6px 8px; text-align: left; vertical-align: top; }
  tr { page-break-inside: avoid; }
  thead { display: table-header-group; }
  @media print {
    body { background: #fff; }
    @page { margin: 25mm 20mm; size: A4; }
  }
`
