import { useDispatch, useSelector, useStore } from 'react-redux'

import type { RootState, AppDispatch, AppStore } from '../../redux-store'

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector = <T>(selector: (state: RootState) => T) => useSelector(selector)
export const useAppStore = () => useStore<AppStore>()
