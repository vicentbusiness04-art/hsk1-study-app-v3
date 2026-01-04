import { useState, useEffect, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Volume2, Star, ChevronDown, ChevronRight, Filter, X } from 'lucide-react';
import { hsk1Words, unitNames } from '../data/hsk1Words';
import { useSpeech } from '../hooks/useSpeech';

// Memoized word card for performance
const WordCard = memo(({ word, isFavorite, onToggleFavorite, onSpeak }) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="premium-card p-5 relative group"
    >
        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
                onClick={() => onToggleFavorite(word.id)}
                className={`p-2 rounded-lg transition-all ${isFavorite ? 'text-gold-400 bg-gold-500/20' : 'text-gray-500 hover:text-gold-400 hover:bg-gold-500/10'
                    }`}
            >
                <Star className={`w-4 h-4 ${isFavorite ? 'fill-gold-400' : ''}`} />
            </button>
            <button
                onClick={() => onSpeak(word.hanzi)}
                className="p-2 text-gray-500 hover:text-jade-400 hover:bg-jade-500/10 rounded-lg transition-all"
            >
                <Volume2 className="w-4 h-4" />
            </button>
        </div>

        <div className="flex items-start gap-4">
            <div className="text-4xl">{word.icon}</div>
            <div className="flex-1 min-w-0">
                <div className="text-3xl font-chinese font-bold mb-1 hanzi-display">{word.hanzi}</div>
                <div className="text-jade-400 font-semibold mb-1">{word.pinyin}</div>
                <div className="text-sm text-gray-400 truncate">{word.meaning}</div>
            </div>
        </div>
    </motion.div>
));

WordCard.displayName = 'WordCard';

export default function StudyList({ toggleFavorite, isFavorite }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
    const [expandedUnits, setExpandedUnits] = useState([1]);
    const [selectedUnit, setSelectedUnit] = useState(null);
    const { speak } = useSpeech();

    const normalizeText = (text) => {
        if (!text) return "";
        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/ü/g, "v")
            .replace(/u:/g, "v")
            .replace(/[^a-z0-9]/g, "");
    };

    const filteredWords = useMemo(() => {
        return hsk1Words.filter(word => {
            const normalizedSearch = normalizeText(searchTerm);

            if (selectedUnit && word.unit !== selectedUnit) return false;
            if (showOnlyFavorites && !isFavorite(word.id)) return false;

            if (!normalizedSearch) return true;

            const matchesHanzi = word.hanzi.includes(searchTerm);
            const matchesPinyin = normalizeText(word.pinyin).includes(normalizedSearch);
            const matchesMeaning = normalizeText(word.meaning).includes(normalizedSearch);

            return matchesHanzi || matchesPinyin || matchesMeaning;
        });
    }, [searchTerm, showOnlyFavorites, selectedUnit, isFavorite]);

    const groupedWords = useMemo(() => {
        return filteredWords.reduce((acc, word) => {
            const unit = word.unit || 1;
            if (!acc[unit]) acc[unit] = [];
            acc[unit].push(word);
            return acc;
        }, {});
    }, [filteredWords]);

    const activeUnits = Object.keys(groupedWords).sort((a, b) => Number(a) - Number(b));

    const toggleUnit = (unitId) => {
        setExpandedUnits(prev =>
            prev.includes(unitId) ? prev.filter(id => id !== unitId) : [...prev, unitId]
        );
    };

    const units = Object.keys(unitNames).map(Number);

    return (
        <div className="space-y-6">
            {/* Search and Filters */}
            <div className="premium-card p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search Input */}
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Buscar por Hanzi, Pinyin o significado..."
                            className="input-premium pl-12 pr-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}
                    </div>

                    {/* Favorites Toggle */}
                    <motion.button
                        onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                        className={`btn-secondary ${showOnlyFavorites ? 'border-gold-500/50 bg-gold-500/10' : ''}`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <Star className={`w-5 h-5 ${showOnlyFavorites ? 'fill-gold-400 text-gold-400' : ''}`} />
                        <span className="hidden md:inline">{showOnlyFavorites ? 'Ver Todos' : 'Favoritos'}</span>
                    </motion.button>
                </div>

                {/* Unit Filter Pills */}
                <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
                    <button
                        onClick={() => setSelectedUnit(null)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedUnit === null
                                ? 'bg-jade-500 text-white'
                                : 'bg-gray-800/50 text-gray-400 hover:text-white'
                            }`}
                    >
                        Todas
                    </button>
                    {units.map(unit => (
                        <button
                            key={unit}
                            onClick={() => setSelectedUnit(selectedUnit === unit ? null : unit)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedUnit === unit
                                    ? 'bg-jade-500 text-white'
                                    : 'bg-gray-800/50 text-gray-400 hover:text-white'
                                }`}
                        >
                            U{unit}
                        </button>
                    ))}
                </div>
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                    {filteredWords.length} palabras encontradas
                </span>
            </div>

            {/* Words Grid by Unit */}
            <div className="space-y-6">
                <AnimatePresence>
                    {activeUnits.map((unitId) => (
                        <motion.div
                            key={unitId}
                            className="space-y-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <button
                                onClick={() => toggleUnit(Number(unitId))}
                                className="flex items-center gap-3 w-full text-left group"
                            >
                                <motion.div
                                    animate={{ rotate: expandedUnits.includes(Number(unitId)) ? 90 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronRight className="w-5 h-5 text-jade-500" />
                                </motion.div>
                                <h2 className="text-lg font-display font-bold group-hover:text-jade-400 transition-colors">
                                    {unitNames[unitId]}
                                </h2>
                                <span className="badge">
                                    {groupedWords[unitId].length}
                                </span>
                            </button>

                            <AnimatePresence>
                                {expandedUnits.includes(Number(unitId)) && (
                                    <motion.div
                                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {groupedWords[unitId].map((word) => (
                                            <WordCard
                                                key={word.id}
                                                word={word}
                                                isFavorite={isFavorite(word.id)}
                                                onToggleFavorite={toggleFavorite}
                                                onSpeak={speak}
                                            />
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Empty State */}
            {activeUnits.length === 0 && (
                <motion.div
                    className="premium-card p-12 text-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-xl font-semibold mb-2">No se encontraron palabras</h3>
                    <p className="text-gray-500">
                        {showOnlyFavorites
                            ? "No tienes palabras favoritas todavía"
                            : `No hay coincidencias para "${searchTerm}"`}
                    </p>
                </motion.div>
            )}
        </div>
    );
}
