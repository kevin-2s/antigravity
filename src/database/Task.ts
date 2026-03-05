import Realm from 'realm';

export class Task extends Realm.Object<Task> {
    _id!: string;
    todo!: string;
    completed!: boolean;
    userId!: number;

    static schema = {
        name: 'Task',
        properties: {
            _id: 'string', // dummyjson ids are usually numbers, but we map to string for flexibility
            todo: 'string',
            completed: { type: 'bool' as const, default: false },
            userId: 'int',
        },
        primaryKey: '_id',
    };
}

export const realmConfig: Realm.Configuration = {
    schema: [Task],
    schemaVersion: 1,
};
