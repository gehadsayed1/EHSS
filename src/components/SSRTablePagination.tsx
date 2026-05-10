'use client'

import React, { useEffect, useState } from 'react'
import { TablePagination as MuiTablePagination, TablePaginationProps } from '@mui/material'

interface SSRTablePaginationProps extends Omit<TablePaginationProps, 'id'> {
  id?: string
}

const SSRTablePagination: React.FC<SSRTablePaginationProps> = (props) => {
  const { id, ...rest } = props
  const [isClient, setIsClient] = useState(false)
  
  // Create deterministic IDs for all internal elements that need them
  const deterministicId = id || 'table-pagination'
  
  useEffect(() => {
    setIsClient(true)
  }, [])
  
  // Only render the TablePagination on the client side to avoid hydration mismatches
  // On the server, render a placeholder with the same dimensions
  if (!isClient) {
    return (
      <div 
        className="border-t"
        style={{ 
          height: '52px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'flex-end',
          padding: '0 16px'
        }}
        suppressHydrationWarning
      >
        {/* Server-side placeholder */}
      </div>
    )
  }
  
  return (
    <MuiTablePagination
      {...rest}
      id={deterministicId}
      key={deterministicId}
      suppressHydrationWarning={true}
    />
  )
}

export default SSRTablePagination
