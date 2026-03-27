import { motion } from 'framer-motion';
import { HiOutlinePencil, HiOutlineTrash, HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi';

const SubjectCard = ({ subject, topicCount, expanded, onToggle, onEdit, onDelete }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="glass-card-hover overflow-hidden"
    >
      <div className="p-5 flex items-center gap-4 cursor-pointer" onClick={onToggle}>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
          style={{ backgroundColor: subject.color + '25', border: `1px solid ${subject.color}40` }}
        >
          <span style={{ color: subject.color }}>{subject.name.charAt(0)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{subject.name}</h3>
          <p className="text-sm text-white/40 truncate">{subject.description || 'No description'}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="badge bg-white/[0.06] text-white/50">
            {topicCount?.total || 0} topics
          </span>
          {topicCount?.completed > 0 && (
            <span className="badge bg-accent-green/20 text-green-400">
              {topicCount.completed} done
            </span>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(subject); }}
            className="p-2 text-white/30 hover:text-accent-blue hover:bg-white/[0.06] rounded-lg transition-all"
          >
            <HiOutlinePencil className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(subject.id); }}
            className="p-2 text-white/30 hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-all"
          >
            <HiOutlineTrash className="w-4 h-4" />
          </button>
          {expanded ? (
            <HiOutlineChevronUp className="w-4 h-4 text-white/30" />
          ) : (
            <HiOutlineChevronDown className="w-4 h-4 text-white/30" />
          )}
        </div>
      </div>

      {/* Progress bar */}
      {topicCount?.total > 0 && (
        <div className="px-5 pb-3">
          <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: subject.color }}
              initial={{ width: 0 }}
              animate={{ width: `${(topicCount.completed / topicCount.total) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SubjectCard;
