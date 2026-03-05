import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Switch, Platform } from 'react-native';
import { Task } from '../database/Task';
import { AvatarView } from './AvatarView';

interface TaskItemProps {
    task: Task;
    onToggle: (id: string, currentStatus: boolean) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle }) => {
    const handleToggle = useCallback(() => {
        onToggle(task._id, task.completed);
    }, [task._id, task.completed, onToggle]);

    return (
        <View style={styles.card}>
            <View style={styles.contentRow}>
                <AvatarView name={`User ${task.userId}`} style={styles.avatar} />
                <View style={styles.infoContainer}>
                    <Text style={[styles.title, task.completed && styles.titleCompleted]}>
                        {task.todo}
                    </Text>
                    <View style={styles.badgeContainer}>
                        <View style={[
                            styles.badge,
                            task.completed ? styles.badgeCompleted : styles.badgePending
                        ]}>
                            <Text style={[
                                styles.badgeText,
                                task.completed ? styles.badgeTextCompleted : styles.badgeTextPending
                            ]}>
                                {task.completed ? 'Completada' : 'Pendiente'}
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={styles.switchContainer}>
                    <Switch
                        value={task.completed}
                        onValueChange={handleToggle}
                        trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
                        thumbColor={Platform.OS === 'android' ? '#ffffff' : undefined}
                        accessibilityLabel={`Marcar tarea ${task.todo}`}
                    />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginRight: 14,
    },
    infoContainer: {
        flex: 1,
        marginRight: 12,
        justifyContent: 'center',
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 6,
        lineHeight: 22,
    },
    titleCompleted: {
        textDecorationLine: 'line-through',
        color: '#9CA3AF',
    },
    badgeContainer: {
        flexDirection: 'row',
    },
    badge: {
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 12,
    },
    badgePending: {
        backgroundColor: '#FEF3C7',
    },
    badgeCompleted: {
        backgroundColor: '#D1FAE5',
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
    },
    badgeTextPending: {
        color: '#D97706',
    },
    badgeTextCompleted: {
        color: '#059669',
    },
    switchContainer: {
        justifyContent: 'center',
        alignItems: 'flex-end',
    }
});
