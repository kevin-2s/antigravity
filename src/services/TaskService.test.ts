import { syncTasks, toggleTaskStatus } from './TaskService';
import Realm from 'realm';

const mockObjectForPrimaryKey = jest.fn();
const mockCreate = jest.fn();
const mockWrite = jest.fn((callback: () => void) => callback());

const mockRealm = {
    write: mockWrite,
    objectForPrimaryKey: mockObjectForPrimaryKey,
    create: mockCreate,
} as unknown as Realm;

beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = jest.fn() as jest.Mock;
});

describe('TaskService', () => {
    it('should sync tasks and insert only new ones', async () => {
        const mockTasks = [
            { id: 1, todo: 'Task 1', completed: false, userId: 10 },
            { id: 2, todo: 'Task 2', completed: true, userId: 11 },
        ];
        (globalThis.fetch as jest.Mock).mockResolvedValue({
            json: jest.fn().mockResolvedValue({ todos: mockTasks, total: 2, skip: 0, limit: 30 })
        });

        mockObjectForPrimaryKey.mockImplementation((type: string, id: string) => {
            if (id === '2') return { _id: '2', todo: 'Task 2', completed: true };
            return null;
        });

        await syncTasks(mockRealm, 30, 0);

        expect(globalThis.fetch).toHaveBeenCalledWith('https://dummyjson.com/todos?limit=30&skip=0');
        expect(mockWrite).toHaveBeenCalled();
        expect(mockObjectForPrimaryKey).toHaveBeenCalledWith('Task', '1');
        expect(mockObjectForPrimaryKey).toHaveBeenCalledWith('Task', '2');
        expect(mockCreate).toHaveBeenCalledTimes(1);
        expect(mockCreate).toHaveBeenCalledWith('Task', {
            _id: '1',
            todo: 'Task 1',
            completed: false,
            userId: 10
        }, Realm.UpdateMode.Modified);
    });

    it('should generate offline fallback tasks if fetch fails', async () => {
        (globalThis.fetch as jest.Mock).mockRejectedValue(new Error('Network Error'));

        await syncTasks(mockRealm, 5, 0);

        expect(mockWrite).toHaveBeenCalled();
        expect(mockCreate).toHaveBeenCalledTimes(5);
    });

    it('should toggle task status', () => {
        const mockTask = { _id: '1', todo: 'Task 1', completed: false };
        mockObjectForPrimaryKey.mockReturnValue(mockTask);

        toggleTaskStatus(mockRealm, '1', false);

        expect(mockWrite).toHaveBeenCalled();
        expect(mockTask.completed).toBe(true);
    });

    it('should throw error when toggling non-existent task', () => {
        mockObjectForPrimaryKey.mockReturnValue(null);
        expect(() => toggleTaskStatus(mockRealm, '999', false)).toThrow('Task not found');
    });
});
