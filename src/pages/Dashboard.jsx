import { motion } from 'framer-motion';
import {
  HiOutlineClipboardList, HiOutlineCheck, HiOutlineClock,
  HiOutlineRefresh, HiOutlineAcademicCap, HiOutlineBookOpen,
} from 'react-icons/hi';
import useProgress from '../hooks/useProgress';
import { useStudyContext } from '../context/StudyContext';
import { CompletionPieChart, SubjectBarChart, WeeklyLineChart } from '../components/ProgressChart';
import RevisionList from '../components/RevisionList';

const statItems = [
  { key: 'total', label: 'Total Tasks', icon: HiOutlineClipboardList, gradient: 'from-accent-blue to-accent-cyan' },
  { key: 'completed', label: 'Completed', icon: HiOutlineCheck, gradient: 'from-accent-green to-emerald-400' },
  { key: 'pending', label: 'Pending', icon: HiOutlineClock, gradient: 'from-accent-orange to-amber-400' },
  { key: 'revision', label: 'Revision', icon: HiOutlineRefresh, gradient: 'from-accent-purple to-violet-400' },
];

const Dashboard = () => {
  const { overallStats, subjectProgress, weeklyProductivity } = useProgress();
  const { state, dispatch } = useStudyContext();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <HiOutlineAcademicCap className="w-8 h-8 text-accent-blue" />
            Dashboard
          </h1>
          <p className="text-sm text-white/40 mt-1">Track your study progress</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-card px-4 py-2 flex items-center gap-2">
            <HiOutlineBookOpen className="w-4 h-4 text-accent-purple" />
            <span className="text-sm text-white/60">{state.subjects.length} Subjects</span>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map(({ key, label, icon: Icon, gradient }, index) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="stat-card"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white mt-2">{overallStats[key]}</p>
            <p className="text-xs text-white/40">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Completion percentage */}
      {overallStats.total > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-3">
            <p className="section-title">Overall Completion</p>
            <span className="text-2xl font-bold bg-gradient-to-r from-accent-blue to-accent-purple bg-clip-text text-transparent">
              {overallStats.percentage}%
            </span>
          </div>
          <div className="h-3 bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple"
              initial={{ width: 0 }}
              animate={{ width: `${overallStats.percentage}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h3 className="section-title mb-4">Task Distribution</h3>
          <CompletionPieChart
            completed={overallStats.completed}
            pending={overallStats.pending}
            revision={overallStats.revision}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6"
        >
          <h3 className="section-title mb-4">Subject Progress</h3>
          <SubjectBarChart data={subjectProgress} />
        </motion.div>
      </div>

      {/* Weekly productivity + Revisions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-card p-6"
        >
          <h3 className="section-title mb-4">Weekly Productivity</h3>
          <WeeklyLineChart data={weeklyProductivity} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="glass-card p-6"
        >
          <h3 className="section-title mb-4">Upcoming Revisions</h3>
          <RevisionList
            revisions={state.revisionSchedules.filter(r => !r.completed).slice(0, 5)}
            subjects={state.subjects}
            topics={state.topics}
            onComplete={(id) => dispatch({ type: 'MARK_REVISION_DONE', payload: id })}
            onDelete={(id) => dispatch({ type: 'DELETE_REVISION', payload: id })}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
