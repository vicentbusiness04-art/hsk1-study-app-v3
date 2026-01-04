import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, X } from 'lucide-react';

export default function FeedbackModal({ isCorrect, explanation, onClose }) {
    return (
        <AnimatePresence>
            <motion.div
                className="modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
            >
                <motion.div
                    className="premium-card p-8 max-w-sm w-full mx-4 text-center relative"
                    initial={{ scale: 0.8, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 text-gray-500 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
                        className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${isCorrect
                                ? 'bg-jade-500/20'
                                : 'bg-rose-500/20'
                            }`}
                    >
                        {isCorrect ? (
                            <CheckCircle2 className="w-10 h-10 text-jade-400" />
                        ) : (
                            <XCircle className="w-10 h-10 text-rose-400" />
                        )}
                    </motion.div>

                    <h3 className={`text-2xl font-display font-bold mb-3 ${isCorrect ? 'text-jade-400' : 'text-rose-400'
                        }`}>
                        {isCorrect ? '¡Correcto!' : 'Incorrecto'}
                    </h3>

                    <p className="text-gray-400 mb-6 leading-relaxed">
                        {explanation}
                    </p>

                    <motion.button
                        onClick={onClose}
                        className="btn-primary w-full"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Continuar
                    </motion.button>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
