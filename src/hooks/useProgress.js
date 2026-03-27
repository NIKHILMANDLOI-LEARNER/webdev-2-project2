import { useMemo } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { startOfWeek, endOfWeek, isWithinInterval, subWeeks, parseISO } from 'date-fns';

const useProgress = () => {
  const { state } = useStudyContext();
  const { tasks, subjects, topics } = state;

  const overallStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.filter(t => t.status === 'Pending' || t.status === 'In Progress').length;
    const revision = state.revisionSchedules.filter(r => !r.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, revision, percentage };
  }, [tasks, state.revisionSchedules]);

  const subjectProgress = useMemo(() => {
    return subjects.map(subject => {
      const subTopics = topics.filter(t => t.subjectId === subject.id);
      const total = subTopics.length;
      const completed = subTopics.filter(t => t.status === 'Completed').length;
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        name: subject.name,
        color: subject.color,
        total,
        completed,
        percentage,
      };
    });
  }, [subjects, topics]);

  const weeklyProductivity = useMemo(() => {
    const weeks = [];
    const now = new Date();
    for (let i = 3; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(now, i));
      const weekEnd = endOfWeek(subWeeks(now, i));
      const completedInWeek = tasks.filter(t => {
        if (t.status !== 'Completed' || !t.completedAt) return false;
        try {
          const d = parseISO(t.completedAt);
          return isWithinInterval(d, { start: weekStart, end: weekEnd });
        } catch {
          return false;
        }
      }).length;
      weeks.push({
        week: `Week ${4 - i}`,
        completed: completedInWeek,
      });
    }
    return weeks;
  }, [tasks]);

  return { overallStats, subjectProgress, weeklyProductivity };
};

export default useProgress;
