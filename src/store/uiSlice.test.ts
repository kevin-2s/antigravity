import uiReducer, { setFilter, setSyncStatus, incrementSkip, resetSkip } from './uiSlice';

describe('uiSlice reducer', () => {
    it('should handle setFilter', () => {
        const initialState = { filter: 'all' as const, syncStatus: 'idle' as const, skip: 0 };
        const state = uiReducer(initialState, setFilter('completed'));
        expect(state.filter).toBe('completed');
    });

    it('should handle setSyncStatus', () => {
        const initialState = { filter: 'all' as const, syncStatus: 'idle' as const, skip: 0 };
        const state = uiReducer(initialState, setSyncStatus('refreshing'));
        expect(state.syncStatus).toBe('refreshing');
    });

    it('should handle incrementSkip', () => {
        const initialState = { filter: 'all' as const, syncStatus: 'idle' as const, skip: 0 };
        const state = uiReducer(initialState, incrementSkip(30));
        expect(state.skip).toBe(30);
    });

    it('should handle resetSkip', () => {
        const initialState = { filter: 'all' as const, syncStatus: 'idle' as const, skip: 30 };
        const state = uiReducer(initialState, resetSkip());
        expect(state.skip).toBe(0);
    });

    it('should return initial state when undefined state is passed', () => {
        const state = uiReducer(undefined, { type: 'unknown' });
        expect(state.filter).toBe('all');
        expect(state.syncStatus).toBe('idle');
        expect(state.skip).toBe(0);
    });
});
