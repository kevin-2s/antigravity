import React, { useEffect, useCallback, useMemo, useRef } from 'react';
import { View, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, Animated, StatusBar, Image } from 'react-native';
import { useQuery, useRealm } from '@realm/react';
import { Task } from '../database/Task';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setFilter, setSyncStatus, incrementSkip, resetSkip, FilterStatus } from '../store/uiSlice';
import { syncTasks, toggleTaskStatus } from '../services/TaskService';
import { TaskItem } from '../components/TaskItem';
import LinearGradient from 'react-native-linear-gradient';

const FilterPill = ({ label, value, filter, dispatch }: { label: string; value: FilterStatus; filter: FilterStatus; dispatch: ReturnType<typeof useAppDispatch> }) => {
    const isActive = filter === value;
    const scaleAnim = useRef(new Animated.Value(isActive ? 1.05 : 1)).current;

    useEffect(() => {
        Animated.spring(scaleAnim, {
            toValue: isActive ? 1.05 : 1,
            useNativeDriver: true,
            speed: 20
        }).start();
    }, [isActive, scaleAnim]);

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => dispatch(setFilter(value))}
        >
            <Animated.View style={[
                styles.filterPill,
                isActive ? styles.filterPillActive : styles.filterPillInactive,
                { transform: [{ scale: scaleAnim }] }
            ]}>
                <Text style={[styles.filterText, isActive ? styles.filterTextActive : styles.filterTextInactive]}>
                    {label}
                </Text>
            </Animated.View>
        </TouchableOpacity>
    );
};

export const DashboardScreen: React.FC = () => {
    const realm = useRealm();
    const dispatch = useAppDispatch();
    const { filter, syncStatus, skip } = useAppSelector((state) => state.ui);

    // Read exclusively from Realm
    const tasks = useQuery(Task, (collection) => {
        // Enforce consistent sorting for offline usage
        return collection.sorted('_id', false);
    });

    const displayCount = useMemo(() => {
        if (filter === 'completed') return tasks.filtered('completed == true').length;
        if (filter === 'pending') return tasks.filtered('completed == false').length;
        return tasks.length;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tasks, filter, tasks.length]);

    const getSubtitleString = () => {
        if (filter === 'completed') return `${displayCount} ${displayCount === 1 ? 'tarea completada' : 'tareas completadas'}`;
        if (filter === 'pending') return `${displayCount} ${displayCount === 1 ? 'tarea pendiente' : 'tareas pendientes'}`;
        return `${displayCount} ${displayCount === 1 ? 'tarea registrada' : 'tareas registradas'}`;
    };

    const filteredTasks = useMemo(() => {
        let result = tasks;
        if (filter === 'completed') {
            result = tasks.filtered('completed == true');
        } else if (filter === 'pending') {
            result = tasks.filtered('completed == false');
        }

        const visibleLimit = 30 + skip;
        return result.slice(0, visibleLimit);
    }, [tasks, filter, skip]);

    const loadTasks = useCallback(async (isLoadMore = false) => {
        if (syncStatus === 'loading' || syncStatus === 'refreshing') return;

        let fetchLimit = 30;
        let fetchSkip = 0;

        if (isLoadMore) {
            dispatch(setSyncStatus('refreshing'));
            fetchLimit = 10;
            fetchSkip = 30 + skip;
            dispatch(incrementSkip(10));
        } else {
            dispatch(setSyncStatus('loading'));
            dispatch(resetSkip());
            fetchLimit = 30;
            fetchSkip = 0;
        }

        try {
            await syncTasks(realm, fetchLimit, fetchSkip);
            dispatch(setSyncStatus('idle'));
        } catch {
            // Manejo de Offline-First puro: Si ya tenemos datos, no mostrar error, solo seguir operando normal
            if (tasks.length > 0) {
                dispatch(setSyncStatus('idle'));
            } else {
                dispatch(setSyncStatus('error'));
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [realm, dispatch, skip, syncStatus, tasks.length]);

    useEffect(() => {
        // Initial sync
        loadTasks(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleToggleTaskStatus = useCallback((id: string, currentStatus: boolean) => {
        try {
            toggleTaskStatus(realm, id, currentStatus);
        } catch (e) {
            console.warn(e);
        }
    }, [realm]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />
            <LinearGradient
                colors={['#4F46E5', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerTextContainer}>
                    <Text style={styles.headerTitle}>Mis Tareas</Text>
                    <Text style={styles.headerSubtitle}>
                        {getSubtitleString()}
                    </Text>
                </View>
                <Image source={require('../assets/images/hero.png')} style={styles.heroImage} />
            </LinearGradient>

            <View style={styles.filterContainer}>
                <FilterPill label="Todas" value="all" filter={filter} dispatch={dispatch} />
                <FilterPill label="Pendientes" value="pending" filter={filter} dispatch={dispatch} />
                <FilterPill label="Completadas" value="completed" filter={filter} dispatch={dispatch} />
            </View>

            {syncStatus === 'error' && tasks.length === 0 && (
                <View style={styles.fullScreenError}>
                    <Text style={styles.errorIcon}>📡</Text>
                    <Text style={styles.errorTitle}>Sin conexión</Text>
                    <Text style={styles.errorMessage}>
                        Conéctate a internet para cargar tus tareas por primera vez.
                    </Text>
                    <TouchableOpacity style={styles.retryButton} onPress={() => loadTasks(false)}>
                        <Text style={styles.retryButtonText}>Reintentar</Text>
                    </TouchableOpacity>
                </View>
            )}

            {syncStatus === 'loading' && tasks.length === 0 ? (
                <View style={styles.center}>
                    <Text style={styles.loadingText}>Cargando...</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredTasks}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        <TaskItem task={item} onToggle={handleToggleTaskStatus} />
                    )}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={syncStatus === 'loading'}
                            onRefresh={() => loadTasks(false)}
                            colors={['#4F46E5']}
                            tintColor="#4F46E5"
                            title="Jalar para actualizar"
                        />
                    }
                    ListFooterComponent={() => (
                        <View style={styles.loadMoreContainer}>
                            <TouchableOpacity
                                style={styles.loadMoreButton}
                                onPress={() => loadTasks(true)}
                                disabled={syncStatus === 'refreshing'}
                            >
                                <Text style={styles.loadMoreText}>
                                    {syncStatus === 'refreshing' ? 'Cargando más...' : 'Cargar más tareas'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingBottom: 24,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        marginBottom: 16,
        shadowColor: '#7C3AED',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    headerTextContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#E0E7FF',
        fontWeight: '500',
    },
    heroImage: {
        width: 60,
        height: 60,
        resizeMode: 'contain',
        marginLeft: 16,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    loadingText: {
        color: '#6B7280',
        fontSize: 16,
    },
    fullScreenError: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    errorIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    errorTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 12,
    },
    errorMessage: {
        fontSize: 16,
        color: '#4B5563',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    retryButton: {
        backgroundColor: '#4F46E5',
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 30,
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 16,
        justifyContent: 'space-between',
    },
    filterPill: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 24,
        minWidth: 100,
        alignItems: 'center',
    },
    filterPillInactive: {
        backgroundColor: '#E5E7EB',
    },
    filterPillActive: {
        backgroundColor: '#4F46E5',
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    filterText: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    filterTextInactive: {
        color: '#4B5563',
    },
    filterTextActive: {
        color: '#FFFFFF',
    },
    listContent: {
        paddingBottom: 40,
    },
    loadMoreContainer: {
        padding: 20,
        alignItems: 'center',
    },
    loadMoreButton: {
        backgroundColor: '#E0E7FF',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 20,
    },
    loadMoreText: {
        color: '#4F46E5',
        fontWeight: 'bold',
    }
});
