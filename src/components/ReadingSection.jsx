import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, RefreshCw, BookOpen } from 'lucide-react';
import { readingQuestions } from '../data/readingQuestions';
import FeedbackModal from './FeedbackModal';
import Part1TrueFalse from './Part1TrueFalse';
import Part2Matching from './Part2Matching';
import Part3MatchingText from './Part3MatchingText';
import Part4FillBlank from './Part4FillBlank';

const shuffleArray = (array) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
};

const partInfo = [
    { id: 1, title: "第一部分", subtitle: "Parte 1", desc: "¿El dibujo coincide con la palabra? (V/F)" },
    { id: 2, title: "第二部分", subtitle: "Parte 2", desc: "Relaciona cada frase con su imagen (A-F)" },
    { id: 3, title: "第三部分", subtitle: "Parte 3", desc: "Relaciona preguntas con respuestas" },
    { id: 4, title: "第四部分", subtitle: "Parte 4", desc: "Completa las frases con la palabra correcta" },
];

export default function ReadingSection() {
    const [activePart, setActivePart] = useState(1);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [score, setScore] = useState(0);
    const [isFinished, setIsFinished] = useState(false);
    const [totalPossibleScore, setTotalPossibleScore] = useState(0);
    const [examQuestions, setExamQuestions] = useState(null);

    const generateNewExam = () => {
        const p1 = shuffleArray(readingQuestions.filter(q => q.part === 1)).slice(0, 5);

        const getGroup = (part) => {
            const groups = readingQuestions.filter(q => q.part === part);
            const selected = { ...groups[Math.floor(Math.random() * groups.length)] };
            if (selected.sentences) selected.sentences = shuffleArray(selected.sentences);
            if (selected.questions) selected.questions = shuffleArray(selected.questions);
            return selected;
        };

        setExamQuestions({
            1: p1,
            2: [getGroup(2)],
            3: [getGroup(3)],
            4: [getGroup(4)]
        });

        setCurrentQuestionIndex(0);
        setScore(0);
        setTotalPossibleScore(0);
        setIsFinished(false);
        setFeedback(null);
    };

    useEffect(() => {
        generateNewExam();
    }, []);

    if (!examQuestions) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500 font-medium">Generando examen...</div>
            </div>
        );
    }

    const questionsForPart = examQuestions[activePart] || [];
    const currentQuestion = questionsForPart[currentQuestionIndex];

    const handleAnswer = (userAnswer) => {
        let correctCount = 0;
        let incrementTotal = 0;

        if (typeof userAnswer === 'object' && !Array.isArray(userAnswer)) {
            const subQuestions = currentQuestion.sentences || currentQuestion.questions;
            subQuestions.forEach(sq => {
                if (userAnswer[sq.id] === sq.answer) correctCount++;
            });
            incrementTotal = subQuestions.length;
        } else {
            if (userAnswer === currentQuestion.answer) correctCount = 1;
            incrementTotal = 1;
        }

        setScore(s => s + correctCount);
        setTotalPossibleScore(t => t + incrementTotal);

        let explanationMsg = "";

        if (incrementTotal === 1) {
            explanationMsg = currentQuestion.explanation || (correctCount > 0 ? "¡Correcto!" : "Incorrecto.");
        } else {
            explanationMsg = `Has acertado ${correctCount} de ${incrementTotal}.`;
            if (correctCount === incrementTotal) explanationMsg += " ¡Excelente trabajo!";
        }

        setFeedback({
            isCorrect: correctCount === incrementTotal,
            explanation: explanationMsg
        });
    };

    const closeFeedback = () => {
        setFeedback(null);
        if (currentQuestionIndex < questionsForPart.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            setIsFinished(true);
        }
    };

    const handleTabChange = (part) => {
        setActivePart(part);
        setCurrentQuestionIndex(0);
        setScore(0);
        setTotalPossibleScore(0);
        setIsFinished(false);
        setFeedback(null);
    };

    const restartPart = () => {
        setCurrentQuestionIndex(0);
        setScore(0);
        setTotalPossibleScore(0);
        setIsFinished(false);
    };

    return (
        <div className="flex flex-col items-center w-full">
            {/* Header */}
            <div className="w-full max-w-3xl flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-2xl font-display font-bold gradient-text">Lectura HSK1</h2>
                    <p className="text-gray-500 text-sm mt-1">Examen de comprensión lectora</p>
                </div>
                <motion.button
                    onClick={generateNewExam}
                    className="btn-secondary"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <RefreshCw className="w-4 h-4" />
                    Nuevo Examen
                </motion.button>
            </div>

            {/* Part Tabs */}
            <div className="flex gap-2 mb-8 p-1.5 rounded-2xl glass-card w-full max-w-xl overflow-x-auto">
                {partInfo.map((part) => (
                    <motion.button
                        key={part.id}
                        onClick={() => handleTabChange(part.id)}
                        className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all min-w-[80px] ${activePart === part.id
                                ? 'bg-jade-500 text-white shadow-lg glow-jade'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Parte {part.id}
                    </motion.button>
                ))}
            </div>

            {/* Completion State */}
            {isFinished ? (
                <motion.div
                    className="premium-card p-10 max-w-md w-full text-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    <div className="w-24 h-24 bg-jade-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-12 h-12 text-jade-400" />
                    </div>

                    <h2 className="text-2xl font-display font-bold mb-2">
                        ¡Parte {activePart} Completada!
                    </h2>

                    <div className="text-5xl font-display font-bold text-jade-400 my-6">
                        {score} / {totalPossibleScore}
                    </div>

                    <div className="flex flex-col gap-3 mt-8">
                        <motion.button
                            onClick={restartPart}
                            className="btn-primary w-full"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            Practicar esta parte otra vez
                        </motion.button>
                        <motion.button
                            onClick={generateNewExam}
                            className="btn-secondary w-full"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            Generar nuevo examen completo
                        </motion.button>
                    </div>
                </motion.div>
            ) : (
                questionsForPart.length > 0 ? (
                    <motion.div
                        className="w-full max-w-3xl flex flex-col items-center"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {/* Progress */}
                        <div className="w-full max-w-lg mb-6">
                            <div className="flex justify-between text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                                <span>Progreso Parte {activePart}</span>
                                <span>{currentQuestionIndex + 1} / {questionsForPart.length}</span>
                            </div>
                            <div className="progress-bar">
                                <motion.div
                                    className="progress-bar-fill"
                                    animate={{ width: `${((currentQuestionIndex + 1) / questionsForPart.length) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Part Info Header */}
                        <div className="mb-6 text-center premium-card p-4 w-full max-w-lg">
                            <div className="flex items-center justify-center gap-3">
                                <BookOpen className="w-5 h-5 text-jade-400" />
                                <h3 className="text-lg font-display font-bold text-jade-400">
                                    {partInfo[activePart - 1].title} — {partInfo[activePart - 1].subtitle}
                                </h3>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">{partInfo[activePart - 1].desc}</p>
                        </div>

                        {/* Question Components */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`${activePart}-${currentQuestionIndex}`}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="w-full"
                            >
                                {currentQuestion.type === 'true-false' && (
                                    <Part1TrueFalse question={currentQuestion} onAnswer={handleAnswer} />
                                )}
                                {currentQuestion.type === 'matching-image' && (
                                    <Part2Matching question={currentQuestion} onAnswer={handleAnswer} />
                                )}
                                {currentQuestion.type === 'matching-text' && (
                                    <Part3MatchingText question={currentQuestion} onAnswer={handleAnswer} />
                                )}
                                {currentQuestion.type === 'fill-blank-group' && (
                                    <Part4FillBlank question={currentQuestion} onAnswer={handleAnswer} />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    <div className="premium-card p-10 text-center">
                        <div className="text-gray-500">No hay preguntas disponibles para esta parte.</div>
                    </div>
                )
            )}

            {/* Feedback Modal */}
            {feedback && (
                <FeedbackModal
                    isCorrect={feedback.isCorrect}
                    explanation={feedback.explanation}
                    onClose={closeFeedback}
                />
            )}
        </div>
    );
}
