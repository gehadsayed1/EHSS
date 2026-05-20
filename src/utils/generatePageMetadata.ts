/**
 * Shared metadata generator for SSMS pages.
 *
 * Usage in any page.tsx:
 *   export const generateMetadata = ({ params }) =>
 *     generatePageMetadata(params, 'Evacuations', 'الإخلاء')
 *
 * Produces:
 *   EN: "Evacuations | SSMS"
 *   AR: "الإخلاء | SSMS"
 */

import type { Metadata } from 'next'

const APP_NAME = 'SSMS'

export async function generatePageMetadata(
  params: Promise<{ lang: string }>,
  titleEn: string,
  titleAr: string,
  descriptionEn?: string,
  descriptionAr?: string
): Promise<Metadata> {
  const { lang } = await params
  const isAr = lang === 'ar'

  const title = isAr ? titleAr : titleEn
  const description = isAr
    ? (descriptionAr ?? `${titleAr} - نظام إدارة السلامة والأمن`)
    : (descriptionEn ?? `${titleEn} - Safety & Security Management System`)

  return {
    title: `${title} | ${APP_NAME}`,
    description,
    openGraph: {
      title: `${title} | ${APP_NAME}`,
      description,
      locale: isAr ? 'ar_SA' : 'en_US'
    }
  }
}
