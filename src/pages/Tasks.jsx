import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import {
  HiOutlinePlus, HiOutlineClipboardList, HiOutlineX,
  HiOutlineFilter, HiOutlineSortDescending,
} from 'react-icons/hi';
import useTasks from '../hooks/useTasks';
import useSubjects from '../hooks/useSubjects';
import useDebounce from '../hooks/useDebounce';
import TaskCard from '../components/TaskCard';
import SearchBar from '../components/SearchBar';
import ConfirmDialog from '../components/ConfirmDialog';
import { PRIORITIES, TASK_STATUSES } from '../utils/helpers';

const taskSchema = yup.object({
  title: yup.string().required('Task title is required').min(2, 'Min 2 characters'),
  subject: yup.string().required('Select a subject'),
  topic: yup.string(),
  deadline: yup.string().required('Set a deadline'),
  priority: yup.string().required('Select priority'),
  status: yup.string().required('Select status'),
});

const TABS = ['All', 'Pending', 'Completed', 'Overdue', 'Revision'];

const Tasks = () => {
  const { addTask, updateTask, deleteTask, getFilteredTasks, taskCounts } = useTasks();
  const { subjects, topics, getTopicsBySubject } = useSubjects();

  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [filterSubject, setFilterSubject] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('deadline');
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const {
    register, handleSubmit, reset, watch, formState: { errors },
  } = useForm({
    resolver: yupResolver(taskSchema),
    defaultValues: { priority: 'Medium', status: 'Pending' },
  });

  const watchedSubject = watch('subject');
  const availableTopics = useMemo(() => {
    if (!watchedSubject) return [];
    return getTopicsBySubject(watchedSubject);
  }, [watchedSubject, getTopicsBySubject]);

  const filteredTasks = useMemo(() => getFilteredTasks({
    tab: activeTab,
    search: debouncedSearch,
    subject: filterSubject,
    priority: filterPriority,
    status: filterStatus,
    sortBy,
  }), [activeTab, debouncedSearch, filterSubject, filterPriority, filterStatus, sortBy, getFilteredTasks]);

  const getSubjectName = (subjectId) => subjects.find(s => s.id === subjectId)?.name || '';

  const openAdd = () => {
    setEditingTask(null);
    reset({ title: '', subject: '', topic: '', deadline: '', priority: 'Medium', status: 'Pending' });
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    reset({
      title: task.title,
      subject: task.subject,
      topic: task.topic || '',
      deadline: task.deadline?.split('T')[0] || '',
      priority: task.priority,
      status: task.status,
    });
    setShowModal(true);
  };

  const onSubmit = (data) => {
    const taskData = {
      ...data,
      deadline: new Date(data.deadline).toISOString(),
    };

    if (editingTask) {
      updateTask({ ...editingTask, ...taskData });
      toast.success('Task updated!');
    } else {
      addTask(taskData);
      toast.success('Task created!');
    }
    setShowModal(false);
  };

  const handleStatusChange = (task, newStatus) => {
    const updated = {
      ...task,
      status: newStatus,
      ...(newStatus === 'Completed' ? { completedAt: new Date().toISOString() } : { completedAt: null }),
    };
    updateTask(updated);
    toast.success(newStatus === 'Completed' ? 'Task completed! 🎉' : 'Task reopened');
  };

  const tabBadge = (tab) => {
    const map = { All: taskCounts.all, Pending: taskCounts.pending, Completed: taskCounts.completed, Overdue: taskCounts.overdue, Revision: taskCounts.revision };
    return map[tab] || 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <HiOutlineClipboardList className="w-8 h-8 text-accent-cyan" />
            Tasks
          </h1>
          <p className="text-sm text-white/40 mt-1">Manage your study tasks</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={activeTab === tab ? 'tab-btn-active' : 'tab-btn-inactive'}
          >
            {tab}
            <span className="ml-1.5 text-xs opacity-60">({tabBadge(tab)})</span>
          </button>
        ))}
      </div>

      {/* Search + filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary flex items-center gap-2 ${showFilters ? 'border-accent-blue/30 text-accent-blue' : ''}`}
        >
          <HiOutlineFilter className="w-4 h-4" /> Filters
        </button>
      </div>

      {/* Filters panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card p-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-white/40 mb-1 block">Subject</label>
                <div className="select-wrapper">
                  <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} className="select-field text-sm">
                    <option value="">All Subjects</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1 block">Priority</label>
                <div className="select-wrapper">
                  <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="select-field text-sm">
                    <option value="">All Priorities</option>
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1 block">Status</label>
                <div className="select-wrapper">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select-field text-sm">
                    <option value="">All Statuses</option>
                    {TASK_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-white/40 mb-1 block flex items-center gap-1">
                  <HiOutlineSortDescending className="w-3 h-3" /> Sort By
                </label>
                <div className="select-wrapper">
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select-field text-sm">
                    <option value="deadline">Due Date</option>
                    <option value="priority">Priority</option>
                    <option value="subject">Subject</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task list */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-12 text-center"
            >
              <HiOutlineClipboardList className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/40">No tasks found</p>
              <p className="text-white/25 text-sm mt-1">
                {activeTab !== 'All' ? 'Try a different tab or' : ''} Add a new task to get started
              </p>
            </motion.div>
          ) : (
            filteredTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                subjectName={getSubjectName(task.subject)}
                onEdit={openEdit}
                onDelete={(id) => setConfirmDelete(id)}
                onStatusChange={handleStatusChange}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="section-title">{editingTask ? 'Edit Task' : 'New Task'}</h3>
                <button onClick={() => setShowModal(false)} className="text-white/30 hover:text-white">
                  <HiOutlineX className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="text-xs text-white/50 font-medium mb-1.5 block">Task Title *</label>
                  <input {...register('title')} className="input-field" placeholder="e.g., Solve 10 binary tree problems" />
                  {errors.title && <p className="text-xs text-accent-red mt-1">{errors.title.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-white/50 font-medium mb-1.5 block">Subject *</label>
                    <div className="select-wrapper">
                      <select {...register('subject')} className="select-field">
                        <option value="">Select subject</option>
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    {errors.subject && <p className="text-xs text-accent-red mt-1">{errors.subject.message}</p>}
                  </div>
                  <div>
                    <label className="text-xs text-white/50 font-medium mb-1.5 block">Topic</label>
                    <div className="select-wrapper">
                      <select {...register('topic')} className="select-field">
                        <option value="">Select topic</option>
                        {availableTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-white/50 font-medium mb-1.5 block">Deadline *</label>
                    <input type="date" {...register('deadline')} className="input-field" />
                    {errors.deadline && <p className="text-xs text-accent-red mt-1">{errors.deadline.message}</p>}
                  </div>
                  <div>
                    <label className="text-xs text-white/50 font-medium mb-1.5 block">Priority *</label>
                    <div className="select-wrapper">
                      <select {...register('priority')} className="select-field">
                        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-white/50 font-medium mb-1.5 block">Status *</label>
                    <div className="select-wrapper">
                      <select {...register('status')} className="select-field">
                        {TASK_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" className="btn-primary flex-1">{editingTask ? 'Update' : 'Create'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task?"
        onConfirm={() => { deleteTask(confirmDelete); setConfirmDelete(null); toast.success('Task deleted'); }}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default Tasks;
