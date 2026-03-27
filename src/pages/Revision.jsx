import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { HiOutlineCalendar } from 'react-icons/hi';
import { useStudyContext } from '../context/StudyContext';
import RevisionList from '../components/RevisionList';
import { format, isSameDay, parseISO } from 'date-fns';

const Revision = () => {
  const { state, dispatch } = useStudyContext();
  const { revisionSchedules, subjects, topics } = state;
  const [selectedDate, setSelectedDate] = useState(new Date());

  const revisionDates = useMemo(() => {
    return revisionSchedules
      .filter(r => !r.completed)
      .map(r => {
        try { return parseISO(r.revisionDate); } catch { return null; }
      })
      .filter(Boolean);
  }, [revisionSchedules]);

  const revisionsForDate = useMemo(() => {
    return revisionSchedules.filter(r => {
      try {
        return isSameDay(parseISO(r.revisionDate), selectedDate);
      } catch { return false; }
    });
  }, [revisionSchedules, selectedDate]);

  const pendingRevisions = revisionSchedules.filter(r => !r.completed);
  const completedRevisions = revisionSchedules.filter(r => r.completed);

  const tileClassName = ({ date, view }) => {
    if (view !== 'month') return '';
    const isRevision = revisionDates.some(rd => isSameDay(rd, date));
    return isRevision ? 'revision-date' : '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title flex items-center gap-3">
          <HiOutlineCalendar className="w-8 h-8 text-accent-orange" />
          Revision Planner
        </h1>
        <p className="text-sm text-white/40 mt-1">Plan and track topic revisions</p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
          <p className="text-2xl font-bold text-white">{pendingRevisions.length}</p>
          <p className="text-xs text-white/40">Pending Revisions</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card">
          <p className="text-2xl font-bold text-white">{completedRevisions.length}</p>
          <p className="text-xs text-white/40">Completed Revisions</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card col-span-2 lg:col-span-1">
          <p className="text-2xl font-bold text-accent-purple">{format(selectedDate, 'MMM dd')}</p>
          <p className="text-xs text-white/40">Selected Date</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-4"
        >
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileClassName={tileClassName}
          />

          {/* Selected date revisions */}
          {revisionsForDate.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/[0.06]">
              <h4 className="text-sm font-semibold text-white/60 mb-3">
                Revisions on {format(selectedDate, 'MMM dd, yyyy')}
              </h4>
              {revisionsForDate.map(rev => {
                const subject = subjects.find(s => s.id === rev.subjectId);
                return (
                  <div key={rev.id} className="flex items-center gap-3 p-3 bg-white/[0.03] rounded-xl mb-2">
                    <div
                      className="w-2 h-8 rounded-full"
                      style={{ backgroundColor: subject?.color || '#6366f1' }}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{rev.topicName}</p>
                      <p className="text-xs text-white/40">{subject?.name || 'Unknown subject'}</p>
                    </div>
                    <span className={`badge ${rev.completed ? 'bg-accent-green/20 text-green-400' : 'bg-accent-purple/20 text-purple-400'}`}>
                      {rev.completed ? 'Done' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Revision list */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h3 className="section-title mb-4">All Revisions</h3>
          <RevisionList
            revisions={revisionSchedules}
            subjects={subjects}
            topics={topics}
            onComplete={(id) => dispatch({ type: 'MARK_REVISION_DONE', payload: id })}
            onDelete={(id) => dispatch({ type: 'DELETE_REVISION', payload: id })}
          />
        </motion.div>
      </div>

      {/* Info card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-6"
      >
        <h3 className="section-title mb-2">How Revision Scheduling Works</h3>
        <div className="text-sm text-white/40 space-y-2">
          <p>📚 When you mark a topic as <span className="text-accent-green font-medium">"Completed"</span> on the Subjects page, a revision session is automatically scheduled <span className="text-accent-purple font-medium">3 days later</span>.</p>
          <p>📅 Revision dates appear as <span className="text-accent-purple font-medium">highlighted dots</span> on the calendar. Click a date to see scheduled revisions.</p>
          <p>✅ Mark revisions as complete once you've reviewed the topic, or dismiss them if not needed.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Revision;
