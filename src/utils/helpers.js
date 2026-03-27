import { v4 as uuidv4 } from 'uuid';
import { format, isAfter, isBefore, isToday, addDays, parseISO } from 'date-fns';

export const generateId = () => uuidv4();

export const formatDate = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM dd, yyyy');
};

export const formatDateShort = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MM/dd/yyyy');
};

export const isOverdue = (deadline) => {
  if (!deadline) return false;
  const d = typeof deadline === 'string' ? parseISO(deadline) : deadline;
  return isBefore(d, new Date()) && !isToday(d);
};

export const getRevisionDate = (completionDate) => {
  const d = typeof completionDate === 'string' ? parseISO(completionDate) : completionDate;
  return addDays(d, 3);
};

export const SUBJECT_COLORS = [
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Green', value: '#10b981' },
  { name: 'Orange', value: '#f59e0b' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Rose', value: '#f43f5e' },
];

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];
export const TOPIC_STATUSES = ['Not Started', 'In Progress', 'Completed', 'Needs Revision'];
export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'High': return 'bg-accent-red/20 text-red-400 border border-accent-red/30';
    case 'Medium': return 'bg-accent-orange/20 text-orange-400 border border-accent-orange/30';
    case 'Low': return 'bg-accent-green/20 text-green-400 border border-accent-green/30';
    default: return 'bg-white/10 text-white/60';
  }
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'Completed': return 'bg-accent-green/20 text-green-400 border border-accent-green/30';
    case 'In Progress': return 'bg-accent-blue/20 text-blue-400 border border-accent-blue/30';
    case 'Pending': return 'bg-accent-orange/20 text-orange-400 border border-accent-orange/30';
    case 'Not Started': return 'bg-white/10 text-white/50 border border-white/10';
    case 'Needs Revision': return 'bg-accent-purple/20 text-purple-400 border border-accent-purple/30';
    default: return 'bg-white/10 text-white/60';
  }
};

export const getDifficultyColor = (difficulty) => {
  switch (difficulty) {
    case 'Hard': return 'bg-accent-red/20 text-red-400 border border-accent-red/30';
    case 'Medium': return 'bg-accent-orange/20 text-orange-400 border border-accent-orange/30';
    case 'Easy': return 'bg-accent-green/20 text-green-400 border border-accent-green/30';
    default: return 'bg-white/10 text-white/60';
  }
};
