import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice, createSelector } from '@reduxjs/toolkit'

interface UserState {
  data: any | null
  permissions: string[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
}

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
    },

    setPermissions: (state, action: PayloadAction<string[]>) => {
      state.permissions = action.payload
      state.status = 'succeeded'
    },

    setStatusLoading: state => {
      state.status = 'loading'
    },

    clearUser: state => {
      state.data = null
      state.permissions = []
      state.status = 'idle'
    }
  }
})

export const { setUser, setPermissions, setStatusLoading, clearUser } = userSlice.actions
export default userSlice.reducer

export const selectCurrentUser = (state: any) => {
  return state.user?.data
}

export const selectCurrentUserRoles = createSelector(
  [(state: any) => state.user?.data?.roles],
  (roles): string[] => roles ?? []
)

export const selectCurrentUserPermissions = (state: any) => {
  return state.user?.permissions
}

export const selectPermissionsSet = createSelector([selectCurrentUserPermissions], (userData): Set<string> => {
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
