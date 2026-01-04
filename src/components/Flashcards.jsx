import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, Volume2, Star, Shuffle } from 'lucide-react';
import { hsk1Words } from '../data/hsk1Words';
import { useSpeech } from '../hooks/useSpeech';

export default function Flashcards({ isFavorite }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [onlyFavorites, setOnlyFavorites] = useState(false);
    const [shuffledIndices, setShuffledIndices] = useState([]);
    const [direction, setDirection] = useState(0);
    const { speak } = useSpeech();

    const displayWords = useMemo(() => {
        if (onlyFavorites) {
            return hsk1Words.filter(w => isFavorite(w.id));
        }
        return hsk1Words;
    }, [onlyFavorites, isFavorite]);

    useEffect(() => {
        const indices = [...Array(displayWords.length).keys()];
        const shuffled = indices.sort(() => Math.random() - 0.5);
        setShuffledIndices(shuffled);
        setCurrentIndex(0);
        setIsFlipped(false);
    }, [displayWords]);

    const currentWord = displayWords[shuffledIndices[currentIndex]];

    const handleNext = () => {
        if (displayWords.length === 0) return;
        setDirection(1);
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % displayWords.length);
        }, 150);
    };

    const handlePrev = () => {
        if (displayWords.length === 0) return;
        setDirection(-1);
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev - 1 + displayWords.length) % displayWords.length);
        }, 150);
    };

    const handleShuffle = () => {
        if (displayWords.length === 0) return;
        setIsFlipped(false);
        const newIndices = [...shuffledIndices].sort(() => Math.random() - 0.5);
        setShuffledIndices(newIndices);
        setCurrentIndex(0);
    };

    const handleFlip = () => {
        setIsFlipped(!isFlipped);
        if (!isFlipped && currentWord) {
            speak(currentWord.hanzi);
        }
    };

    // Empty state for favorites
    if (onlyFavorites && displayWords.length === 0) {
        return (
            <motion.div
                className="flex flex-col items-center justify-center min-h-[60vh] p-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                <div className="premium-card p-10 text-center max-w-sm">
                    <div className="text-6xl mb-4">⭐</div>
                    <h3 className="text-xl font-display font-bold mb-2">Sin favoritos</h3>
                    <p className="text-gray-400 mb-6">
                        No has marcado ninguna palabra como favorita. Ve a la Lista para añadir las que quieras repasar.
                    </p>
                    <button
                        onClick={() => setOnlyFavorites(false)}
                        className="btn-primary"
                    >
                        Ver todas las palabras
                    </button>
                </div>
            </motion.div>
        );
    }

    const slideVariants = {
        enter: (direction) => ({
            x: direction > 0 ? 300 : -300,
            opacity: 0,
            scale: 0.8,
        }),
        center: {
            x: 0,
            opacity: 1,
            scale: 1,
        },
        exit: (direction) => ({
            x: direction < 0 ? 300 : -300,
            opacity: 0,
            scale: 0.8,
        }),
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
            {/* Mode Toggle */}
            <div className="flex gap-2 mb-8 p-1 rounded-2xl glass-card">
                <button
                    onClick={() => setOnlyFavorites(false)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${!onlyFavorites
                        ? 'bg-jade-500 text-white shadow-lg glow-jade'
                        : 'text-gray-400 hover:text-white'
                        }`}
                >
                    Todas ({hsk1Words.length})
                </button>
                <button
                    onClick={() => setOnlyFavorites(true)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${onlyFavorites
                        ? 'bg-gold-500 text-white shadow-lg glow-gold'
                        : 'text-gray-400 hover:text-white'
                        }`}
                >
                    <Star className={`w-4 h-4 ${onlyFavorites ? 'fill-white' : ''}`} />
                    Favoritos
                </button>
            </div>

            {/* Flashcard */}
            <div className="w-full max-w-md aspect-[4/3] cursor-pointer mb-8" onClick={handleFlip}>
                <AnimatePresence mode="wait">
                    {!isFlipped ? (
                        <motion.div
                            key="front"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="w-full h-full premium-card flex flex-col items-center justify-center p-8"
                        >
                            <div className="text-7xl mb-4">{currentWord?.icon}</div>
                            <span className="text-8xl font-chinese font-bold hanzi-display mb-4">
                                {currentWord?.hanzi}
                            </span>
                            <span className="text-gray-500 text-sm mt-4">
                                Toca para ver el significado
                            </span>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="back"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="w-full h-full premium-card flex flex-col items-center justify-center p-8 bg-gradient-to-br from-jade-900/50 to-jade-800/30"
                        >
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    speak(currentWord?.hanzi);
                                }}
                                className="absolute top-4 right-4 p-3 bg-jade-500/20 rounded-xl text-jade-400 hover:bg-jade-500/30 transition-all"
                            >
                                <Volume2 className="w-6 h-6" />
                            </button>

                            <span className="text-5xl font-chinese font-bold text-jade-400 mb-4">
                                {currentWord?.pinyin}
                            </span>
                            <span className="text-2xl text-center">
                                {currentWord?.meaning}
                            </span>
                            <span className="text-sm text-gray-500 mt-6">
                                Toca para volver
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center gap-6">
                <motion.button
                    onClick={handlePrev}
                    className="p-4 glass-card rounded-2xl hover:glow-jade transition-all"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                >
                    <ChevronLeft className="w-6 h-6" />
                </motion.button>

                <div className="text-center">
                    <span className="font-display font-bold text-2xl text-jade-400">
                        {currentIndex + 1}
                    </span>
                    <span className="text-gray-500 mx-2">/</span>
                    <span className="text-gray-400">{displayWords.length}</span>
                </div>

                <motion.button
                    onClick={handleNext}
                    className="p-4 glass-card rounded-2xl hover:glow-jade transition-all"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                >
                    <ChevronRight className="w-6 h-6" />
                </motion.button>
            </div>

            {/* Shuffle Button */}
            <motion.button
                onClick={handleShuffle}
                className="mt-8 flex items-center gap-2 text-gray-500 hover:text-jade-400 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                <Shuffle className="w-4 h-4" />
                <span className="text-sm font-medium">Barajar cartas</span>
            </motion.button>

            {/* Progress Bar */}
            <div className="w-full max-w-md mt-8">
                <div className="progress-bar">
                    <motion.div
                        className="progress-bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${((currentIndex + 1) / displayWords.length) * 100}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
