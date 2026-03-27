import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineCheck, HiOutlineTrash, HiOutlineClock } from 'react-icons/hi';
import { formatDate } from '../utils/helpers';

const RevisionList = ({ revisions, subjects, topics, onComplete, onDelete }) => {
  const getSubjectName = (subjectId) => {
    const subject = subjects?.find(s => s.id === subjectId);
    return subject?.name || 'Unknown';
  };

  const getSubjectColor = (subjectId) => {
    const subject = subjects?.find(s => s.id === subjectId);
    return subject?.color || '#6366f1';
  };

  const pending = revisions.filter(r => !r.completed);
  const completed = revisions.filter(r => r.completed);

  if (revisions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-white/30 text-sm">No revision sessions scheduled</p>
        <p className="text-white/20 text-xs mt-1">Complete a topic to auto-schedule revision</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pending.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Upcoming</h4>
          <AnimatePresence>
            {pending.map((rev) => {
              const color = getSubjectColor(rev.subjectId);
              return (
                <motion.div
                  key={rev.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass-card p-4 mb-2 flex items-center gap-3"
                >
                  <div
                    className="w-2 h-10 rounded-full flex-shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{rev.topicName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-white/40">{getSubjectName(rev.subjectId)}</span>
                      <span className="text-white/20">•</span>
                      <span className="text-xs text-white/40 flex items-center gap-1">
                        <HiOutlineClock className="w-3 h-3" />
                        {formatDate(rev.revisionDate)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => onComplete(rev.id)}
                      className="p-2 text-white/30 hover:text-accent-green hover:bg-accent-green/10 rounded-lg transition-all"
                      title="Mark as completed"
                    >
                      <HiOutlineCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(rev.id)}
                      className="p-2 text-white/30 hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-all"
                      title="Remove"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {completed.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Completed</h4>
          {completed.slice(0, 5).map((rev) => (
            <div key={rev.id} className="glass-card p-3 mb-2 opacity-50">
              <p className="text-sm text-white/40 line-through">{rev.topicName}</p>
              <p className="text-xs text-white/25 mt-0.5">{formatDate(rev.revisionDate)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RevisionList;
