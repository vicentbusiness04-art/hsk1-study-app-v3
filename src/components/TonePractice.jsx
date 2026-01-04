import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, CheckCircle2, XCircle, RefreshCcw, Info, ChevronRight } from 'lucide-react';
import { hsk1Words } from '../data/hsk1Words';
import { useSpeech } from '../hooks/useSpeech';

const tonesInfo = [
    { id: 1, name: "Primer Tono", symbol: "ā", desc: "Alto y plano", hint: "Voz de robot 🤖", example: "妈", color: "tone-1", bg: "tone-bg-1", line: "M10,20 L90,20" },
    { id: 2, name: "Segundo Tono", symbol: "á", desc: "Ascendente", hint: "¿Como pregunta? 🤔", example: "麻", color: "tone-2", bg: "tone-bg-2", line: "M10,80 L90,20" },
    { id: 3, name: "Tercer Tono", symbol: "ǎ", desc: "Baja y sube", hint: "Curva profunda 〰️", example: "马", color: "tone-3", bg: "tone-bg-3", line: "M10,40 L50,80 L90,20" },
    { id: 4, name: "Cuarto Tono", symbol: "à", desc: "Descendente", hint: "¡Como orden! 📢", example: "骂", color: "tone-4", bg: "tone-bg-4", line: "M10,20 L90,80" },
    { id: 5, name: "Tono Neutro", symbol: "a", desc: "Corto y ligero", hint: "Rebote suave 💨", example: "吗", color: "tone-5", bg: "tone-bg-5", line: "M40,50 L60,50" },
];

export default function TonePractice({ onScoreUpdate }) {
    const { speak } = useSpeech();
    const [currentWord, setCurrentWord] = useState(null);
    const [selectedTone, setSelectedTone] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [score, setScore] = useState({ correct: 0, total: 0 });
    const [showTheory, setShowTheory] = useState(true);

    const getToneNumber = (pinyin) => {
        if (pinyin.match(/[āēīōūǖ]/)) return 1;
        if (pinyin.match(/[áéíóúǘ]/)) return 2;
        if (pinyin.match(/[ǎěǐǒǔǚ]/)) return 3;
        if (pinyin.match(/[àèìòùǜ]/)) return 4;
        return 5;
    };

    const removeTone = (pinyin) => {
        return pinyin
            .replace(/[āáǎà]/g, 'a')
            .replace(/[ēéěè]/g, 'e')
            .replace(/[īíǐì]/g, 'i')
            .replace(/[ōóǒò]/g, 'o')
            .replace(/[ūúǔù]/g, 'u')
            .replace(/[ǖǘǚǜ]/g, 'ü');
    };

    const generateQuestion = () => {
        const candidates = hsk1Words.filter(w => w.hanzi.length === 1 || (w.hanzi.length === 2 && !w.pinyin.includes(' ')));
        const randomWord = candidates[Math.floor(Math.random() * candidates.length)];

        setCurrentWord({
            ...randomWord,
            correctTone: getToneNumber(randomWord.pinyin)
        });
        setSelectedTone(null);
        setFeedback(null);
    };

    useEffect(() => {
        generateQuestion();
    }, []);

    const handleToneSelect = (toneNum) => {
        if (feedback) return;

        setSelectedTone(toneNum);
        const isCorrect = toneNum === currentWord.correctTone;

        setFeedback(isCorrect ? 'correct' : 'wrong');
        setScore(prev => ({
            correct: prev.correct + (isCorrect ? 1 : 0),
            total: prev.total + 1
        }));

        onScoreUpdate?.(isCorrect ? 1 : 0, 1);

        if (isCorrect) {
            speak(currentWord.hanzi);
        }
    };

    const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

    return (
        <motion.div
            className="max-w-4xl mx-auto space-y-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            {/* Header */}
            <div className="premium-card p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-display font-bold gradient-text">Práctica de Tonos</h2>
                        <p className="text-gray-400 mt-1">Domina la pronunciación y el reconocimiento tonal</p>
                    </div>
                    <motion.button
                        onClick={() => setShowTheory(!showTheory)}
                        className={`btn-secondary ${showTheory ? 'border-jade-500/50 bg-jade-500/10' : ''}`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <Info className="w-5 h-5" />
                        {showTheory ? 'Ocultar Teoría' : 'Ver Teoría'}
                    </motion.button>
                </div>
            </div>

            {/* Theory Section */}
            <AnimatePresence>
                {showTheory && (
                    <motion.div
                        className="premium-card p-6"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="font-display font-bold">Guía Visual de Tonos</h3>
                            <span className="text-sm text-gray-500 italic">Ejemplo con "ma"</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {tonesInfo.map((tone) => (
                                <motion.div
                                    key={tone.id}
                                    className={`${tone.bg} p-4 rounded-2xl border border-white/5 transition-all hover:scale-105`}
                                    whileHover={{ y: -4 }}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`text-4xl font-bold ${tone.color}`}>{tone.symbol}</span>
                                        <button
                                            onClick={() => speak(`${tone.example}, ${tone.example}`)}
                                            className="p-2 rounded-xl bg-white/10 text-gray-400 hover:text-jade-400 transition-colors"
                                        >
                                            <Volume2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="font-semibold text-sm mb-1">{tone.name}</div>
                                    <div className="text-[10px] text-gray-500 mb-1">
                                        Ej: {["mā", "má", "mǎ", "mà", "ma"][tone.id - 1]}
                                    </div>
                                    <div className="text-xs text-gray-400">{tone.desc}</div>
                                    <div className="text-[10px] font-medium text-jade-400 bg-jade-500/10 px-2 py-0.5 rounded-full mt-2 inline-block">
                                        {tone.hint}
                                    </div>
                                    <svg className="w-full h-10 mt-3" viewBox="0 0 100 100">
                                        <path
                                            d={tone.line}
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="6"
                                            strokeLinecap="round"
                                            className={tone.color}
                                        />
                                    </svg>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Practice Section */}
            <div className="premium-card p-8 text-center relative overflow-hidden">
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gray-800">
                    <motion.div
                        className="h-full bg-gradient-to-r from-jade-500 to-jade-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${accuracy}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>

                {/* Question */}
                <motion.div
                    className="mb-8"
                    key={currentWord?.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <span className="badge mb-6 inline-block">
                        🎯 Escucha e identifica el tono
                    </span>

                    <div className="flex flex-col items-center gap-4 mb-6">
                        <div className="text-8xl font-chinese font-bold hanzi-display bg-gray-800/50 w-36 h-36 flex items-center justify-center rounded-3xl border border-white/5">
                            {currentWord?.hanzi}
                        </div>
                        <div className="text-xl font-medium text-gray-500 tracking-wider h-8">
                            {currentWord?.pinyin && removeTone(currentWord.pinyin)}
                        </div>
                    </div>

                    <motion.button
                        onClick={() => speak(currentWord?.hanzi)}
                        className="h-20 w-20 inline-flex items-center justify-center rounded-full bg-gradient-to-br from-jade-500 to-jade-600 text-white shadow-lg glow-jade"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Volume2 className="w-10 h-10" />
                    </motion.button>
                </motion.div>

                {/* Tone Buttons */}
                <div className="grid grid-cols-3 md:grid-cols-5 gap-3 max-w-2xl mx-auto">
                    {tonesInfo.map((tone) => (
                        <motion.button
                            key={tone.id}
                            onClick={() => handleToneSelect(tone.id)}
                            disabled={feedback !== null}
                            className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${selectedTone === tone.id
                                ? (feedback === 'correct'
                                    ? 'border-jade-500 bg-jade-500/20'
                                    : 'border-rose-500 bg-rose-500/20')
                                : feedback && tone.id === currentWord?.correctTone
                                    ? 'border-jade-400 bg-jade-500/10'
                                    : 'border-gray-700 hover:border-jade-500/50 hover:bg-jade-500/5'
                                }`}
                            whileHover={!feedback ? { scale: 1.05 } : {}}
                            whileTap={!feedback ? { scale: 0.95 } : {}}
                        >
                            <div className={`text-3xl font-black ${tone.color}`}>
                                {tone.id}
                            </div>
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                {tone.id === 5 ? 'Neutro' : 'Tono'}
                            </span>
                            <svg className="w-full h-6" viewBox="0 0 100 100">
                                <path
                                    d={tone.line}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="10"
                                    strokeLinecap="round"
                                    className={tone.color}
                                />
                            </svg>
                        </motion.button>
                    ))}
                </div>

                {/* Feedback */}
                <AnimatePresence>
                    {feedback && (
                        <motion.div
                            className="mt-8 space-y-4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <div className={`flex items-center justify-center gap-2 font-display font-bold text-xl ${feedback === 'correct' ? 'text-jade-400' : 'text-rose-400'
                                }`}>
                                {feedback === 'correct' ? (
                                    <>
                                        <CheckCircle2 className="w-6 h-6" />
                                        ¡Correcto!
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="w-6 h-6" />
                                        Incorrecto
                                    </>
                                )}
                            </div>

                            <div className="text-gray-400">
                                Pinyin: <span className="font-semibold text-jade-400">{currentWord?.pinyin}</span>
                                <span className="text-gray-600 mx-2">•</span>
                                {currentWord?.meaning}
                            </div>

                            <motion.button
                                onClick={generateQuestion}
                                className="btn-primary mx-auto"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <RefreshCcw className="w-5 h-5" />
                                Siguiente Palabra
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Score Footer */}
                <div className="mt-10 pt-6 border-t border-gray-800 flex justify-between text-sm">
                    <span className="text-gray-500">
                        Puntuación: <span className="text-jade-400 font-semibold">{score.correct}</span> / {score.total}
                    </span>
                    <span className="text-gray-500">
                        Eficacia: <span className="text-jade-400 font-semibold">{accuracy}%</span>
                    </span>
                </div>
            </div>
        </motion.div>
    );
}
