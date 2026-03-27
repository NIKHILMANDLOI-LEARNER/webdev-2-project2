import { useCallback, useMemo } from 'react';
import { useStudyContext } from '../context/StudyContext';

const useSubjects = () => {
  const { state, dispatch } = useStudyContext();
  const { subjects, topics } = state;

  const addSubject = useCallback((subject) => {
    dispatch({ type: 'ADD_SUBJECT', payload: subject });
  }, [dispatch]);

  const updateSubject = useCallback((subject) => {
    dispatch({ type: 'UPDATE_SUBJECT', payload: subject });
  }, [dispatch]);

  const deleteSubject = useCallback((id) => {
    dispatch({ type: 'DELETE_SUBJECT', payload: id });
  }, [dispatch]);

  const addTopic = useCallback((topic) => {
    dispatch({ type: 'ADD_TOPIC', payload: topic });
  }, [dispatch]);

  const updateTopic = useCallback((topic) => {
    dispatch({ type: 'UPDATE_TOPIC', payload: topic });
  }, [dispatch]);

  const deleteTopic = useCallback((id) => {
    dispatch({ type: 'DELETE_TOPIC', payload: id });
  }, [dispatch]);

  const getTopicsBySubject = useCallback((subjectId) => {
    return topics.filter(t => t.subjectId === subjectId);
  }, [topics]);

  const getSubjectById = useCallback((id) => {
    return subjects.find(s => s.id === id);
  }, [subjects]);

  const getTopicById = useCallback((id) => {
    return topics.find(t => t.id === id);
  }, [topics]);

  const subjectTopicCounts = useMemo(() => {
    const counts = {};
    subjects.forEach(s => {
      const subTopics = topics.filter(t => t.subjectId === s.id);
      counts[s.id] = {
        total: subTopics.length,
        completed: subTopics.filter(t => t.status === 'Completed').length,
        inProgress: subTopics.filter(t => t.status === 'In Progress').length,
        notStarted: subTopics.filter(t => t.status === 'Not Started').length,
        needsRevision: subTopics.filter(t => t.status === 'Needs Revision').length,
      };
    });
    return counts;
  }, [subjects, topics]);

  return {
    subjects, topics,
    addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic,
    getTopicsBySubject, getSubjectById, getTopicById,
    subjectTopicCounts,
  };
};

export default useSubjects;
