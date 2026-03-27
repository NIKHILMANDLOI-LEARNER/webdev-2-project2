import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineExclamation, HiOutlineX } from 'react-icons/hi';

const ConfirmDialog = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="modal-overlay"
        onClick={onCancel}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="modal-content max-w-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-accent-red/20 flex items-center justify-center mb-4">
              <HiOutlineExclamation className="w-7 h-7 text-accent-red" />
            </div>
            <h3 className="text-lg font-semibold text-white">{title || 'Are you sure?'}</h3>
            <p className="text-sm text-white/50 mt-2">{message || 'This action cannot be undone.'}</p>
            <div className="flex gap-3 mt-6 w-full">
              <button onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
              <button onClick={onConfirm} className="btn-danger flex-1">Delete</button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ConfirmDialog;
