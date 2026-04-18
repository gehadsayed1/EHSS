import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit'

import axiosInstance from '@/libs/axios'

interface UserState {
  data: any | null
  permissions: string[] | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
}

export const fetchUserWithPermissions = createAsyncThunk('user/fetchWithPermissions', async (userId: string) => {
  const response = await axiosInstance.get(`/UserPermissions/${userId}`)

  return response.data
})

const initialState: UserState = {
  data: null,
  permissions: [],
  status: 'idle'
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<any>) => {
      state.data = action.payload
      state.status = 'succeeded'
      console.log('user slice', state.data)
    },

    clearUser: state => {
      state.data = null
      state.status = 'idle'
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchUserWithPermissions.pending, state => {
        state.status = 'loading'
      })
      .addCase(fetchUserWithPermissions.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.permissions = action.payload
      })
      .addCase(fetchUserWithPermissions.rejected, state => {
        state.status = 'failed'
      })
  }
})

export const { setUser, clearUser } = userSlice.actions
export default userSlice.reducer

export const selectCurrentUser = (state: any) => {
  console.log('Full Redux State:', state)

  return state.user?.data
}

export const selectCurrentUserPermissions = (state: any) => {
  console.log('Full User Permissions:', state.user?.permissions)

  return state.user?.permissions
}

export const selectPermissionsSet = createSelector([selectCurrentUserPermissions], (userData): Set<string> => {
  const perms: string[] = userData?.effectivePermissions || []

  return new Set(perms.map((p: string) => p.toLowerCase()))
})
