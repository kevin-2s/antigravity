import { Task } from '../database/Task';
import Realm from 'realm';
import { translateTodo } from '../utils/translations';

interface DummyJsonTodo {
    id: number;
    todo: string;
    completed: boolean;
    userId: number;
}

interface DummyJsonResponse {
    todos: DummyJsonTodo[];
    total: number;
    skip: number;
    limit: number;
}

export const syncTasks = async (realm: Realm, limit: number = 30, skip: number = 0): Promise<void> => {
    try {
        const response = await fetch(`https://dummyjson.com/todos?limit=${limit}&skip=${skip}`);
        const data: DummyJsonResponse = await response.json();

        realm.write(() => {
            data.todos.forEach((todo) => {
                const existingTask = realm.objectForPrimaryKey<Task>('Task', todo.id.toString());
                if (!existingTask) {
                    realm.create<Task>('Task', {
                        _id: todo.id.toString(),
                        todo: translateTodo(todo.todo),
                        completed: todo.completed,
                        userId: todo.userId,
                    }, Realm.UpdateMode.Modified);
                }
            });
        });
    } catch (error) {
        console.warn('Network error, resorting to offline generation.', error);

        const OFFLINE_TASKS = [
            'Comprar leche y pan',
            'Llamar al médico',
            'Pagar la electricidad',
            'Hacer ejercicio',
            'Leer un libro',
            'Organizar correos',
            'Limpiar el escritorio',
            'Regar las plantas',
            'Copiar archivos de seguridad',
            'Hacer de cenar saludable',
            'Pasear a mi mascota',
            'Meditar',
            'Estudiar programación',
            'Lavar ropa de semana',
            'Comprar comida para la semana'
        ];

        realm.write(() => {
            Array.from({ length: limit }).forEach((_, i) => {
                const uniqueId = `offline_${Date.now()}_${skip + i}`;
                const existingTask = realm.objectForPrimaryKey<Task>('Task', uniqueId);

                if (!existingTask) {
                    realm.create<Task>('Task', {
                        _id: uniqueId,
                        todo: OFFLINE_TASKS[(skip + i) % OFFLINE_TASKS.length] + (skip > 0 ? ` (+$)` : ''),
                        completed: false,
                        userId: 999,
                    }, Realm.UpdateMode.Modified);
                }
            });
        });
    }
};

export const toggleTaskStatus = (realm: Realm, id: string, currentStatus: boolean) => {
    const taskToUpdate = realm.objectForPrimaryKey<Task>('Task', id);
    if (taskToUpdate) {
        realm.write(() => {
            taskToUpdate.completed = !currentStatus;
        });
    } else {
        throw new Error('Task not found');
    }
};
