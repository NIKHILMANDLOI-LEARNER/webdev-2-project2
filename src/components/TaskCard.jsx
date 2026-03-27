import { motion } from 'framer-motion';
import { HiOutlinePencil, HiOutlineTrash, HiOutlineClock, HiOutlineFlag } from 'react-icons/hi';
import { formatDate, getPriorityColor, getStatusColor, isOverdue } from '../utils/helpers';

const TaskCard = ({ task, subjectName, onEdit, onDelete, onStatusChange }) => {
  const overdue = task.status !== 'Completed' && isOverdue(task.deadline);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`glass-card p-4 transition-all duration-300 hover:border-white/[0.15] ${
        overdue ? 'border-accent-red/30' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Status checkbox */}
        <button
          onClick={() => onStatusChange && onStatusChange(task, task.status === 'Completed' ? 'Pending' : 'Completed')}
          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 cursor-pointer ${
            task.status === 'Completed'
              ? 'bg-accent-green border-accent-green'
              : 'border-white/20 hover:border-accent-blue'
          }`}
        >
          {task.status === 'Completed' && (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <h4 className={`font-medium ${task.status === 'Completed' ? 'text-white/40 line-through' : 'text-white'}`}>
            {task.title}
          </h4>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {subjectName && (
              <span className="badge bg-white/[0.06] text-white/50">{subjectName}</span>
            )}
            <span className={`badge ${getPriorityColor(task.priority)}`}>
              <HiOutlineFlag className="w-3 h-3 inline mr-1" />
              {task.priority}
            </span>
            <span className={`badge ${getStatusColor(task.status)}`}>{task.status}</span>
            {overdue && (
              <span className="badge bg-accent-red/20 text-red-400 border border-accent-red/30 animate-pulse">
                Overdue
              </span>
            )}
          </div>
          {task.deadline && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-white/40">
              <HiOutlineClock className="w-3.5 h-3.5" />
              <span>{formatDate(task.deadline)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-2 text-white/30 hover:text-accent-blue hover:bg-white/[0.06] rounded-lg transition-all"
          >
            <HiOutlinePencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-2 text-white/30 hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-all"
          >
            <HiOutlineTrash className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default TaskCard;
