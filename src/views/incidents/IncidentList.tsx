import React from 'react'

import { Card, CardContent, Typography } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

const IncidentList = () => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  return (
    <Card>
      <CardContent>
        <Typography variant='h5' gutterBottom>
          {shared.IncidentList || 'Incidents List'}
        </Typography>
        <Typography variant='body2'>
          {shared.IncidentsListPlaceholder || 'Placeholder for the incidents list table.'}
        </Typography>
      </CardContent>
    </Card>
  )
}

export default IncidentList
