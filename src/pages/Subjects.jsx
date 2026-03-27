import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import {
  HiOutlinePlus, HiOutlineBookOpen, HiOutlinePencil, HiOutlineTrash, HiOutlineX,
} from 'react-icons/hi';
import useSubjects from '../hooks/useSubjects';
import SubjectCard from '../components/SubjectCard';
import SearchBar from '../components/SearchBar';
import ConfirmDialog from '../components/ConfirmDialog';
import useDebounce from '../hooks/useDebounce';
import {
  SUBJECT_COLORS, TOPIC_STATUSES, DIFFICULTIES, getStatusColor, getDifficultyColor,
} from '../utils/helpers';

const subjectSchema = yup.object({
  name: yup.string().required('Subject name is required').min(2, 'Min 2 characters'),
  description: yup.string(),
  color: yup.string().required('Pick a color'),
});

const topicSchema = yup.object({
  name: yup.string().required('Topic name is required').min(2, 'Min 2 characters'),
  difficulty: yup.string().required('Select difficulty'),
  status: yup.string().required('Select status'),
  notes: yup.string(),
});

const Subjects = () => {
  const {
    subjects, addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic,
    getTopicsBySubject, subjectTopicCounts,
  } = useSubjects();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [expandedSubject, setExpandedSubject] = useState(null);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [topicSubjectId, setTopicSubjectId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const {
    register: regSubject,
    handleSubmit: handleSubjectSubmit,
    reset: resetSubject,
    setValue: setSubjectValue,
    watch: watchSubject,
    formState: { errors: subjectErrors },
  } = useForm({ resolver: yupResolver(subjectSchema), defaultValues: { color: SUBJECT_COLORS[0].value } });

  const selectedColor = watchSubject('color');

  const {
    register: regTopic,
    handleSubmit: handleTopicSubmit,
    reset: resetTopic,
    formState: { errors: topicErrors },
  } = useForm({ resolver: yupResolver(topicSchema), defaultValues: { status: 'Not Started', difficulty: 'Medium' } });

  const filteredSubjects = subjects.filter(s =>
    !debouncedSearch || s.name.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const openAddSubject = () => {
    setEditingSubject(null);
    resetSubject({ name: '', description: '', color: SUBJECT_COLORS[0].value });
    setShowSubjectModal(true);
  };

  const openEditSubject = (subject) => {
    setEditingSubject(subject);
    resetSubject({ name: subject.name, description: subject.description || '', color: subject.color });
    setShowSubjectModal(true);
  };

  const onSubjectSubmit = (data) => {
    if (editingSubject) {
      updateSubject({ ...editingSubject, ...data });
      toast.success('Subject updated!');
    } else {
      addSubject(data);
      toast.success('Subject added!');
    }
    setShowSubjectModal(false);
    resetSubject();
  };

  const openAddTopic = (subjectId) => {
    setEditingTopic(null);
    setTopicSubjectId(subjectId);
    resetTopic({ name: '', difficulty: 'Medium', status: 'Not Started', notes: '' });
    setShowTopicModal(true);
  };

  const openEditTopic = (topic) => {
    setEditingTopic(topic);
    setTopicSubjectId(topic.subjectId);
    resetTopic({ name: topic.name, difficulty: topic.difficulty, status: topic.status, notes: topic.notes || '' });
    setShowTopicModal(true);
  };

  const onTopicSubmit = (data) => {
    if (editingTopic) {
      updateTopic({ ...editingTopic, ...data });
      toast.success('Topic updated!');
    } else {
      addTopic({ ...data, subjectId: topicSubjectId });
      toast.success('Topic added!');
    }
    setShowTopicModal(false);
    resetTopic();
  };

  const handleDeleteConfirm = () => {
    if (!confirmDelete) return;
    if (confirmDelete.type === 'subject') {
      deleteSubject(confirmDelete.id);
      toast.success('Subject deleted');
    } else {
      deleteTopic(confirmDelete.id);
      toast.success('Topic deleted');
    }
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <HiOutlineBookOpen className="w-8 h-8 text-accent-purple" />
            Subjects
          </h1>
          <p className="text-sm text-white/40 mt-1">Organize your study subjects and topics</p>
        </div>
        <button onClick={openAddSubject} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-4 h-4" /> Add Subject
        </button>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <SearchBar value={search} onChange={setSearch} placeholder="Search subjects..." />
      </div>

      {/* Subject list */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredSubjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-12 text-center"
            >
              <HiOutlineBookOpen className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/40">No subjects yet</p>
              <p className="text-white/25 text-sm mt-1">Add your first subject to get started</p>
            </motion.div>
          ) : (
            filteredSubjects.map((subject) => (
              <div key={subject.id}>
                <SubjectCard
                  subject={subject}
                  topicCount={subjectTopicCounts[subject.id]}
                  expanded={expandedSubject === subject.id}
                  onToggle={() => setExpandedSubject(expandedSubject === subject.id ? null : subject.id)}
                  onEdit={openEditSubject}
                  onDelete={(id) => setConfirmDelete({ type: 'subject', id })}
                />

                {/* Topics panel */}
                <AnimatePresence>
                  {expandedSubject === subject.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="ml-4 lg:ml-8 mt-2 space-y-2 border-l-2 border-white/[0.06] pl-4 pb-2">
                        {getTopicsBySubject(subject.id).map((topic) => (
                          <motion.div
                            key={topic.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="glass-card p-4 flex items-center gap-3"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white">{topic.name}</p>
                              <div className="flex flex-wrap gap-2 mt-1.5">
                                <span className={`badge ${getStatusColor(topic.status)}`}>{topic.status}</span>
                                <span className={`badge ${getDifficultyColor(topic.difficulty)}`}>{topic.difficulty}</span>
                              </div>
                              {topic.notes && (
                                <p className="text-xs text-white/30 mt-1.5 line-clamp-2">{topic.notes}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                onClick={() => openEditTopic(topic)}
                                className="p-2 text-white/30 hover:text-accent-blue hover:bg-white/[0.06] rounded-lg transition-all"
                              >
                                <HiOutlinePencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setConfirmDelete({ type: 'topic', id: topic.id })}
                                className="p-2 text-white/30 hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-all"
                              >
                                <HiOutlineTrash className="w-4 h-4" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                        <button
                          onClick={() => openAddTopic(subject.id)}
                          className="btn-secondary text-sm flex items-center gap-2 w-full justify-center"
                        >
                          <HiOutlinePlus className="w-4 h-4" /> Add Topic
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Subject Modal */}
      <AnimatePresence>
        {showSubjectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowSubjectModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="section-title">{editingSubject ? 'Edit Subject' : 'Add Subject'}</h3>
                <button onClick={() => setShowSubjectModal(false)} className="text-white/30 hover:text-white">
                  <HiOutlineX className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubjectSubmit(onSubjectSubmit)} className="space-y-4">
                <div>
                  <label className="text-xs text-white/50 font-medium mb-1.5 block">Subject Name *</label>
                  <input {...regSubject('name')} className="input-field" placeholder="e.g., Mathematics" />
                  {subjectErrors.name && <p className="text-xs text-accent-red mt-1">{subjectErrors.name.message}</p>}
                </div>
                <div>
                  <label className="text-xs text-white/50 font-medium mb-1.5 block">Description</label>
                  <textarea {...regSubject('description')} className="input-field resize-none h-20" placeholder="Brief description..." />
                </div>
                <div>
                  <label className="text-xs text-white/50 font-medium mb-1.5 block">Color Label *</label>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECT_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setSubjectValue('color', c.value)}
                        className={`w-8 h-8 rounded-lg transition-all duration-200 ${
                          selectedColor === c.value ? 'ring-2 ring-white scale-110' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: c.value }}
                        title={c.name}
                      />
                    ))}
                  </div>
                  {subjectErrors.color && <p className="text-xs text-accent-red mt-1">{subjectErrors.color.message}</p>}
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowSubjectModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" className="btn-primary flex-1">{editingSubject ? 'Update' : 'Add'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Topic Modal */}
      <AnimatePresence>
        {showTopicModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowTopicModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="section-title">{editingTopic ? 'Edit Topic' : 'Add Topic'}</h3>
                <button onClick={() => setShowTopicModal(false)} className="text-white/30 hover:text-white">
                  <HiOutlineX className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleTopicSubmit(onTopicSubmit)} className="space-y-4">
                <div>
                  <label className="text-xs text-white/50 font-medium mb-1.5 block">Topic Name *</label>
                  <input {...regTopic('name')} className="input-field" placeholder="e.g., Binary Trees" />
                  {topicErrors.name && <p className="text-xs text-accent-red mt-1">{topicErrors.name.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-white/50 font-medium mb-1.5 block">Difficulty *</label>
                    <select {...regTopic('difficulty')} className="select-field">
                      {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-white/50 font-medium mb-1.5 block">Status *</label>
                    <select {...regTopic('status')} className="select-field">
                      {TOPIC_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-white/50 font-medium mb-1.5 block">Notes</label>
                  <textarea {...regTopic('notes')} className="input-field resize-none h-20" placeholder="Any notes..." />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowTopicModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" className="btn-primary flex-1">{editingTopic ? 'Update' : 'Add'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        title="Delete Confirmation"
        message={confirmDelete?.type === 'subject'
          ? 'This will delete the subject and all its topics and tasks.'
          : 'This will delete the topic and related tasks.'
        }
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default Subjects;
