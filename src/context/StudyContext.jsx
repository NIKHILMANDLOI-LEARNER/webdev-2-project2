import { createContext, useContext, useReducer, useEffect } from 'react';
import { generateId, getRevisionDate } from '../utils/helpers';

const StudyContext = createContext();

const STORAGE_KEY = 'study-companion-data';

const initialState = {
  subjects: [],
  topics: [],
  tasks: [],
  revisionSchedules: [],
};

const loadFromStorage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : initialState;
  } catch {
    return initialState;
  }
};

const studyReducer = (state, action) => {
  switch (action.type) {
    // Subjects
    case 'ADD_SUBJECT':
      return { ...state, subjects: [...state.subjects, { ...action.payload, id: generateId() }] };
    case 'UPDATE_SUBJECT':
      return { ...state, subjects: state.subjects.map(s => s.id === action.payload.id ? action.payload : s) };
    case 'DELETE_SUBJECT': {
      const subjectId = action.payload;
      const topicIds = state.topics.filter(t => t.subjectId === subjectId).map(t => t.id);
      return {
        ...state,
        subjects: state.subjects.filter(s => s.id !== subjectId),
        topics: state.topics.filter(t => t.subjectId !== subjectId),
        tasks: state.tasks.filter(t => !topicIds.includes(t.topic) && t.subject !== subjectId),
        revisionSchedules: state.revisionSchedules.filter(r => !topicIds.includes(r.topicId)),
      };
    }

    // Topics
    case 'ADD_TOPIC':
      return { ...state, topics: [...state.topics, { ...action.payload, id: generateId() }] };
    case 'UPDATE_TOPIC': {
      const oldTopic = state.topics.find(t => t.id === action.payload.id);
      let newRevisions = [...state.revisionSchedules];
      if (action.payload.status === 'Completed' && oldTopic?.status !== 'Completed') {
        const revisionDate = getRevisionDate(new Date());
        newRevisions.push({
          id: generateId(),
          topicId: action.payload.id,
          subjectId: action.payload.subjectId,
          topicName: action.payload.name,
          revisionDate: revisionDate.toISOString(),
          completed: false,
          createdAt: new Date().toISOString(),
        });
      }
      return {
        ...state,
        topics: state.topics.map(t => t.id === action.payload.id ? action.payload : t),
        revisionSchedules: newRevisions,
      };
    }
    case 'DELETE_TOPIC':
      return {
        ...state,
        topics: state.topics.filter(t => t.id !== action.payload),
        tasks: state.tasks.filter(t => t.topic !== action.payload),
        revisionSchedules: state.revisionSchedules.filter(r => r.topicId !== action.payload),
      };

    // Tasks
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, { ...action.payload, id: generateId() }] };
    case 'UPDATE_TASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };

    // Revisions
    case 'ADD_REVISION':
      return { ...state, revisionSchedules: [...state.revisionSchedules, { ...action.payload, id: generateId() }] };
    case 'MARK_REVISION_DONE':
      return {
        ...state,
        revisionSchedules: state.revisionSchedules.map(r =>
          r.id === action.payload ? { ...r, completed: true } : r
        ),
      };
    case 'DELETE_REVISION':
      return { ...state, revisionSchedules: state.revisionSchedules.filter(r => r.id !== action.payload) };

    default:
      return state;
  }
};

export const StudyProvider = ({ children }) => {
  const [state, dispatch] = useReducer(studyReducer, null, loadFromStorage);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  return (
    <StudyContext.Provider value={{ state, dispatch }}>
      {children}
    </StudyContext.Provider>
  );
};

export const useStudyContext = () => {
  const context = useContext(StudyContext);
  if (!context) throw new Error('useStudyContext must be used within StudyProvider');
  return context;
};

export default StudyContext;
