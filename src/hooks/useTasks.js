import { useMemo, useCallback } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { isOverdue } from '../utils/helpers';

const useTasks = () => {
  const { state, dispatch } = useStudyContext();
  const { tasks } = state;

  const addTask = useCallback((task) => {
    dispatch({ type: 'ADD_TASK', payload: task });
  }, [dispatch]);

  const updateTask = useCallback((task) => {
    dispatch({ type: 'UPDATE_TASK', payload: task });
  }, [dispatch]);

  const deleteTask = useCallback((id) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  }, [dispatch]);

  const getFilteredTasks = useCallback(({ tab = 'All', search = '', subject = '', priority = '', status = '', sortBy = 'deadline' } = {}) => {
    let filtered = [...tasks];

    // Tab filtering
    switch (tab) {
      case 'Pending':
        filtered = filtered.filter(t => t.status === 'Pending' || t.status === 'In Progress');
        break;
      case 'Completed':
        filtered = filtered.filter(t => t.status === 'Completed');
        break;
      case 'Overdue':
        filtered = filtered.filter(t => t.status !== 'Completed' && isOverdue(t.deadline));
        break;
      case 'Revision': {
        const revTopicIds = state.revisionSchedules.filter(r => !r.completed).map(r => r.topicId);
        filtered = filtered.filter(t => revTopicIds.includes(t.topic));
        break;
      }
      default:
        break;
    }

    // Search
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.subject && t.subject.toLowerCase().includes(q))
      );
    }

    // Filters
    if (subject) filtered = filtered.filter(t => t.subject === subject);
    if (priority) filtered = filtered.filter(t => t.priority === priority);
    if (status) filtered = filtered.filter(t => t.status === status);

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          return new Date(a.deadline || '9999') - new Date(b.deadline || '9999');
        case 'priority': {
          const order = { High: 0, Medium: 1, Low: 2 };
          return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
        }
        case 'subject':
          return (a.subject || '').localeCompare(b.subject || '');
        default:
          return 0;
      }
    });

    return filtered;
  }, [tasks, state.revisionSchedules]);

  const taskCounts = useMemo(() => ({
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'Pending' || t.status === 'In Progress').length,
    completed: tasks.filter(t => t.status === 'Completed').length,
    overdue: tasks.filter(t => t.status !== 'Completed' && isOverdue(t.deadline)).length,
    revision: state.revisionSchedules.filter(r => !r.completed).length,
  }), [tasks, state.revisionSchedules]);

  return { tasks, addTask, updateTask, deleteTask, getFilteredTasks, taskCounts };
};

export default useTasks;
