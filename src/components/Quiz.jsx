import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Check, X, Volume2, Heart, Zap, Trophy } from 'lucide-react';
import { hsk1Words } from '../data/hsk1Words';
import { useSpeech } from '../hooks/useSpeech';

export default function Quiz({ onScoreUpdate }) {
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [options, setOptions] = useState([]);
    const [selectedOption, setSelectedOption] = useState(null);
    const [score, setScore] = useState({ correct: 0, total: 0 });
    const [showResult, setShowResult] = useState(false);
    const [streak, setStreak] = useState(0);
    const [lives, setLives] = useState(3);
    const [showCelebration, setShowCelebration] = useState(false);
    const { speak } = useSpeech();

    const generateQuestion = () => {
        const randomIndex = Math.floor(Math.random() * hsk1Words.length);
        const correctWord = hsk1Words[randomIndex];

        const wrongOptions = [];
        while (wrongOptions.length < 3) {
            const randomWrong = hsk1Words[Math.floor(Math.random() * hsk1Words.length)];
            if (randomWrong.id !== correctWord.id && !wrongOptions.find(w => w.id === randomWrong.id)) {
                wrongOptions.push(randomWrong);
            }
        }

        const allOptions = [...wrongOptions, correctWord].sort(() => Math.random() - 0.5);

        setCurrentQuestion(correctWord);
        setOptions(allOptions);
        setSelectedOption(null);
        setShowResult(false);
    };

    useEffect(() => {
        generateQuestion();
    }, []);

    const handleOptionClick = (option) => {
        if (showResult) return;

        setSelectedOption(option);
        setShowResult(true);

        const isCorrect = option.id === currentQuestion.id;

        if (isCorrect) {
            const newStreak = streak + 1;
            setStreak(newStreak);
            setScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }));
            speak(currentQuestion.hanzi);

            if (newStreak > 0 && newStreak % 5 === 0) {
                setShowCelebration(true);
                setTimeout(() => setShowCelebration(false), 2000);
            }
        } else {
            setStreak(0);
            setLives(prev => Math.max(0, prev - 1));
            setScore(prev => ({ ...prev, total: prev.total + 1 }));
        }

        onScoreUpdate?.(isCorrect ? 1 : 0, 1);
    };

    const resetGame = () => {
        setScore({ correct: 0, total: 0 });
        setStreak(0);
        setLives(3);
        generateQuestion();
    };

    const nextQuestion = () => {
        if (lives === 0) {
            resetGame();
        } else {
            generateQuestion();
        }
    };

    if (!currentQuestion) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-gray-500">Cargando...</div>
            </div>
        );
    }

    // Game Over State
    if (lives === 0 && showResult) {
        return (
            <motion.div
                className="max-w-md mx-auto p-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                <div className="premium-card p-8 text-center">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <Trophy className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-display font-bold mb-2">¡Juego Terminado!</h2>
                    <p className="text-gray-400 mb-6">Has completado esta ronda del quiz</p>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 rounded-2xl bg-jade-500/10">
                            <div className="text-3xl font-bold text-jade-400">{score.correct}</div>
                            <div className="text-sm text-gray-500">Correctas</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-purple-500/10">
                            <div className="text-3xl font-bold text-purple-400">
                                {score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0}%
                            </div>
                            <div className="text-sm text-gray-500">Precisión</div>
                        </div>
                    </div>

                    <button onClick={resetGame} className="btn-primary w-full">
                        <RefreshCw className="w-5 h-5" />
                        Jugar de nuevo
                    </button>
                </div>
            </motion.div>
        );
    }

    return (
        <div className="max-w-md mx-auto p-4">
            {/* Celebration Overlay */}
            <AnimatePresence>
                {showCelebration && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
                    >
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                            className="text-8xl"
                        >
                            🔥
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="premium-card p-6">
                {/* Header with Stats */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-1">
                        {[...Array(3)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={false}
                                animate={{ scale: i < lives ? 1 : 0.8, opacity: i < lives ? 1 : 0.3 }}
                            >
                                <Heart
                                    className={`w-6 h-6 ${i < lives ? 'text-rose-500 fill-rose-500' : 'text-gray-600'}`}
                                />
                            </motion.div>
                        ))}
                    </div>

                    <div className="flex items-center gap-4">
                        {streak > 0 && (
                            <motion.div
                                className="flex items-center gap-1 badge-gold"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                key={streak}
                            >
                                <Zap className="w-4 h-4" />
                                <span>{streak} racha</span>
                            </motion.div>
                        )}
                        <div className="badge">
                            {score.correct}/{score.total}
                        </div>
                    </div>
                </div>

                {/* Question */}
                <div className="text-center mb-8 relative">
                    <button
                        onClick={() => speak(currentQuestion.hanzi)}
                        className="absolute top-0 right-0 p-2 text-gray-500 hover:text-jade-400 transition-colors"
                    >
                        <Volume2 className="w-5 h-5" />
                    </button>

                    <div className="text-sm text-gray-500 mb-3">¿Qué significa este carácter?</div>

                    <motion.div
                        className="text-7xl font-chinese font-bold hanzi-display"
                        key={currentQuestion.id}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                    >
                        {currentQuestion.hanzi}
                    </motion.div>

                    <motion.div
                        className="text-xl text-jade-400 mt-3 font-semibold h-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {currentQuestion.pinyin}
                    </motion.div>
                </div>

                {/* Options */}
                <div className="space-y-3">
                    {options.map((option, index) => {
                        let styles = "w-full p-4 rounded-2xl text-left transition-all border-2 ";

                        if (showResult) {
                            if (option.id === currentQuestion.id) {
                                styles += "bg-jade-500/20 border-jade-500 text-jade-400";
                            } else if (option.id === selectedOption?.id) {
                                styles += "bg-rose-500/20 border-rose-500 text-rose-400";
                            } else {
                                styles += "bg-gray-800/30 border-transparent text-gray-600";
                            }
                        } else {
                            styles += "glass-card border-transparent hover:border-jade-500/30 hover:bg-jade-500/5";
                        }

                        return (
                            <motion.button
                                key={option.id}
                                onClick={() => handleOptionClick(option)}
                                disabled={showResult}
                                className={styles}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={!showResult ? { scale: 1.02 } : {}}
                                whileTap={!showResult ? { scale: 0.98 } : {}}
                            >
                                <div className="flex justify-between items-center">
                                    <span className="font-medium">{option.meaning}</span>
                                    {showResult && option.id === currentQuestion.id && (
                                        <Check className="w-5 h-5 text-jade-400" />
                                    )}
                                    {showResult && option.id === selectedOption?.id && option.id !== currentQuestion.id && (
                                        <X className="w-5 h-5 text-rose-400" />
                                    )}
                                </div>
                            </motion.button>
                        );
                    })}
                </div>

                {/* Next Button */}
                <AnimatePresence>
                    {showResult && (
                        <motion.button
                            onClick={nextQuestion}
                            className="btn-primary w-full mt-6"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <RefreshCw className="w-5 h-5" />
                            {lives === 0 ? 'Jugar de nuevo' : 'Siguiente Pregunta'}
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
