// Third-party Imports
import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'


import type { Incident } from '@/types/incidents'


interface IncidentState {
  incidents: Incident[]
  currentIncidentId: string | null
  loading: boolean
  error: string | null
}

const initialState: IncidentState = {
  incidents: [],
  currentIncidentId: null,
  loading: false,
  error: null
}

export const incidentSlice = createSlice({
  name: 'incident',
  initialState,
  reducers: {
    setIncidents: (state, action: PayloadAction<Incident[]>) => {
      state.incidents = action.payload
    },
    setCurrentIncident: (state, action: PayloadAction<string | null>) => {
      state.currentIncidentId = action.payload
    },

    addIncident: (state, action: PayloadAction<Incident>) => {
      state.incidents.unshift(action.payload)
    },
    updateIncident: (state, action: PayloadAction<Incident>) => {
      const index = state.incidents.findIndex(i => i.id === action.payload.id)

      if (index !== -1) {
        state.incidents[index] = action.payload
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    }
  }
})

export const {
  setIncidents,
  setCurrentIncident,
  addIncident,
  updateIncident,
  setLoading,
  setError
} = incidentSlice.actions

export default incidentSlice.reducer
