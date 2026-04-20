/**
 * Controls Management page — Server Component.
 *
 * Fetches the first page of controls server-side (fan-out strategy).
 * ControlsListTable receives initialData and skips its own first fetch.
 * All subsequent filter/pagination interactions remain fully client-side.
 *
 * Falls back gracefully if the server fetch fails.
 */

import ControlsListTable from '@/views/smss/module6/controls/ControlsListTable'
import { fetchControls } from '@/server/queries/controlQueries'

const ControlsManagementPage = async () => {
  let initialData

  try {
    initialData = await fetchControls({ Page: 1, PageSize: 10 })
  } catch (err) {
    console.error('[ControlsManagementPage] Server-side prefetch failed:', err)
  }

  return <ControlsListTable initialData={initialData} />
}

export default ControlsManagementPage
