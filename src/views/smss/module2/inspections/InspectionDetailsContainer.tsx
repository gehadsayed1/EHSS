'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import InspectionDetails from './InspectionDetails'

// Container Component - Manages domain state and event handling
const InspectionDetailsContainer = ({ id: inspectionId }: { id: string }) => {
  // State to trigger data refresh without page reload
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Event handler for successful operations - triggers refresh through explicit action
  const handleOperationSuccess = () => {
    // Increment refresh trigger to force data refetch
    setRefreshTrigger(prev => prev + 1)
  }

  // Pass operation success handler to child components
  return (
    <InspectionDetails 
      id={inspectionId} 
      refreshTrigger={refreshTrigger}
      onOperationSuccess={handleOperationSuccess}
    />
  )
}

export default InspectionDetailsContainer
