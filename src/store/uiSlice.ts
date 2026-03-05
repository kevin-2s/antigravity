import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type FilterStatus = 'all' | 'completed' | 'pending';

interface UiState {
    filter: FilterStatus;
    syncStatus: 'idle' | 'loading' | 'refreshing' | 'error';
    skip: number;
}

const initialState: UiState = {
    filter: 'all',
    syncStatus: 'idle',
    skip: 0,
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setFilter(state, action: PayloadAction<FilterStatus>) {
            state.filter = action.payload;
        },
        setSyncStatus(state, action: PayloadAction<UiState['syncStatus']>) {
            state.syncStatus = action.payload;
        },
        incrementSkip(state, action: PayloadAction<number>) {
            state.skip += action.payload;
        },
        resetSkip(state) {
            state.skip = 0;
        }
    },
});

export const { setFilter, setSyncStatus, incrementSkip, resetSkip } = uiSlice.actions;
export default uiSlice.reducer;
