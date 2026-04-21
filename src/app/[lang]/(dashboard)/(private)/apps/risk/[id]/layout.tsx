/**
 * Risk detail layout — Server Component.
 *
 * Fetches the risk record once at the layout level so all tab pages
 * (overview, controls, assessments, reviews) receive it without each
 * triggering their own fetch.
 *
 * RiskDetailLayout receives initialRisk and skips its own client fetch.
 * The refreshRisk() context callback still works for post-mutation refreshes.
 *
 * Falls back gracefully if the server fetch fails — RiskDetailLayout
 * will fetch client-side as before.
 */

import RiskDetailLayout from '@/views/smss/module6/details/RiskDetailLayout'
import { fetchRiskById } from '@/server/queries/riskQueries'

type Props = {
  children: React.ReactNode
  params: Promise<{ id: string; lang: string }>
}

const RiskLayout = async ({ children, params }: Props) => {
  const { id } = await params

  let initialRisk

  try {
    initialRisk = await fetchRiskById(id)
  } catch (err) {
    // Server fetch failed — RiskDetailLayout will fall back to client-side fetch
    console.error('[RiskLayout] Server-side prefetch failed for id:', id, err)
  }

  return (
    <RiskDetailLayout id={id} initialRisk={initialRisk}>
      {children}
    </RiskDetailLayout>
  )
}

export default RiskLayout
