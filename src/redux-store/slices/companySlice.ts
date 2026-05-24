import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { getCompany } from '@/services/(companyDataModule)/companyInfoService'
import type { Company } from '@/types/smss/companyDataModule/companyInfoTypes'
import type { RootState } from '@/redux-store'

interface CompanyState {
  data: Company | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: CompanyState = {
  data: null,
  status: 'idle',
  error: null
}

export const fetchCompany = createAsyncThunk('company/fetchCompany', async () => {
  const response = await getCompany()

  console.log(response)

  return response
})

export const companySlice = createSlice({
  name: 'company',
  initialState,
  reducers: {
    setCompany: (state, action: PayloadAction<Company | null>) => {
      state.data = action.payload
      state.status = action.payload ? 'succeeded' : 'idle'
      state.error = null
    },
    clearCompany: state => {
      state.data = null
      state.status = 'idle'
      state.error = null
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCompany.pending, state => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchCompany.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchCompany.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'Failed to load company data'
      })
  }
})

export const { setCompany, clearCompany } = companySlice.actions
export default companySlice.reducer

export const selectCompany = (state: RootState) => state.company?.data
export const selectCompanyLogoUrl = (state: RootState) =>
  state.company?.data?.logoUrl || state.company?.data?.companyLogo || null
