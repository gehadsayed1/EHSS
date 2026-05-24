// Third-party Imports
import { configureStore } from '@reduxjs/toolkit'

// Slice Imports
import chatReducer from '@/redux-store/slices/chat'
import calendarReducer from '@/redux-store/slices/calendar'
import kanbanReducer from '@/redux-store/slices/kanban'
import emailReducer from '@/redux-store/slices/email'
import userReducer from '@/redux-store/slices/userSlice'
import notificationSliceReducer from '@/redux-store/slices/notification'
import incidentReducer from '@/redux-store/slices/incident'
import companyReducer from '@/redux-store/slices/companySlice'
import auditLogReducer from '@/views/audit-logs/state/auditLogSlice'

export const store = configureStore({
  reducer: {
    chatReducer,
    calendarReducer,
    kanbanReducer,
    emailReducer,
    user: userReducer,
    notifications: notificationSliceReducer,
    incident: incidentReducer,
    company: companyReducer,
    auditLog: auditLogReducer
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware({ serializableCheck: false })
})

export type AppStore = typeof store
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
