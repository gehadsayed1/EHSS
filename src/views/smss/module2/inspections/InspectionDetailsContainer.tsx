'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import InspectionDetails from './InspectionDetails'

// Container Component - Manages domain state and event handling
const InspectionDetailsContainer = ({ id: inspectionId }: { id: string }) => {
  // Event handler for successful operations - triggers refresh through explicit action
  const handleOperationSuccess = () => {
    // Event emission ONLY - container decides to refresh
    window.location.reload() // Simple refresh for details page
  }

  // Pass operation success handler to child components
  return (
    <InspectionDetails 
      id={inspectionId} 
      onOperationSuccess={handleOperationSuccess}
    />
  )
}

export default InspectionDetailsContainer
