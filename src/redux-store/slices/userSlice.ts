import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'

interface UserState {
  data: any | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
}

const initialState: UserState = {
  data: null,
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
  }
})

export const { setUser, clearUser } = userSlice.actions
export default userSlice.reducer

export const selectCurrentUser = (state: any) => {
  console.log('Full Redux State:', state)

  return state.user?.data
}

export const selectUserStatus = (state: any) => state.user?.status
