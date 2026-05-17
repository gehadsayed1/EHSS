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

export const fetchUserData = createAsyncThunk('user/fetchUserData', async (userId: string) => {
  const response = await axiosInstance.get(`/Users/${userId}`)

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

      .addCase(fetchUserData.pending, state => {
        state.status = 'loading'
      })
      .addCase(fetchUserData.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchUserData.rejected, state => {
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
  // Support multiple structures just in case
  let perms: any[] = []

  if (Array.isArray(userData)) {
    perms = userData
  } else if (userData?.effectivePermissions) {
    perms = userData.effectivePermissions
  } else if (userData?.permissions) {
    perms = userData.permissions
  } else if (userData?.data?.permissions) {
    perms = userData.data.permissions
  }

  // Ensure it's an array of strings and clean them
  const cleanPerms = Array.isArray(perms)
    ? perms.filter(p => typeof p === 'string').map((p: string) => p.trim().toLowerCase())
    : []

  return new Set(cleanPerms)
})
