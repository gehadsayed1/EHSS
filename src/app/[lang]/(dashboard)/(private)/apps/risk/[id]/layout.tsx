/**
 * Risk detail layout — Server Component.
 *
 * NOTE: SSR prefetch is disabled because the Next.js server process cannot
 * reach the backend API directly. All data fetching happens client-side
 * via RiskDetailLayout using the browser's axios instance.
 */

import RiskDetailLayout from '@/views/smss/module6/details/RiskDetailLayout'

type Props = {
  children: React.ReactNode
  params: Promise<{ id: string; lang: string }>
}

const RiskLayout = async ({ children, params }: Props) => {
  const { id } = await params

  // SSR prefetch intentionally skipped — server cannot reach the backend API.
  // RiskDetailLayout will fetch client-side on mount using axiosInstance.
  return <RiskDetailLayout id={id}>{children}</RiskDetailLayout>
}

export default RiskLayout
