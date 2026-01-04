import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'hsk1-progress-v3';

const defaultProgress = {
    favorites: [],
    studiedWords: [],
    quizScores: [],
    toneScores: [],
    readingScores: [],
    streak: 0,
    lastStudyDate: null,
    totalTimeSpent: 0,
    wordsMastered: 0,
};

export function useProgress() {
    const [progress, setProgress] = useState(defaultProgress);

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                setProgress(prev => ({ ...prev, ...parsed }));
            }

            // Also migrate favorites from v2 if they exist
            const v2Favorites = localStorage.getItem('hsk1-favorites');
            if (v2Favorites && !saved) {
                setProgress(prev => ({
                    ...prev,
                    favorites: JSON.parse(v2Favorites)
                }));
            }
        } catch (e) {
            console.error('Failed to load progress:', e);
        }
    }, []);

    // Save to localStorage whenever progress changes
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
            // Also keep v2 favorites in sync for backwards compatibility
            localStorage.setItem('hsk1-favorites', JSON.stringify(progress.favorites));
        } catch (e) {
            console.error('Failed to save progress:', e);
        }
    }, [progress]);

    const toggleFavorite = useCallback((wordId) => {
        setProgress(prev => ({
            ...prev,
            favorites: prev.favorites.includes(wordId)
                ? prev.favorites.filter(id => id !== wordId)
                : [...prev.favorites, wordId]
        }));
    }, []);

    const markWordStudied = useCallback((wordId) => {
        setProgress(prev => {
            if (prev.studiedWords.includes(wordId)) return prev;
            return {
                ...prev,
                studiedWords: [...prev.studiedWords, wordId]
            };
        });
    }, []);

    const addQuizScore = useCallback((correct, total) => {
        const today = new Date().toDateString();
        setProgress(prev => {
            const newStreak = prev.lastStudyDate === today
                ? prev.streak
                : (prev.lastStudyDate === new Date(Date.now() - 86400000).toDateString()
                    ? prev.streak + 1
                    : 1);

            return {
                ...prev,
                quizScores: [...prev.quizScores.slice(-49), { correct, total, date: today }],
                streak: newStreak,
                lastStudyDate: today,
            };
        });
    }, []);

    const addToneScore = useCallback((correct, total) => {
        const today = new Date().toDateString();
        setProgress(prev => ({
            ...prev,
            toneScores: [...prev.toneScores.slice(-49), { correct, total, date: today }],
            lastStudyDate: today,
        }));
    }, []);

    const getStats = useCallback(() => {
        const totalQuizzes = progress.quizScores.length;
        const totalQuizCorrect = progress.quizScores.reduce((a, s) => a + s.correct, 0);
        const totalQuizQuestions = progress.quizScores.reduce((a, s) => a + s.total, 0);

        const totalTones = progress.toneScores.length;
        const totalToneCorrect = progress.toneScores.reduce((a, s) => a + s.correct, 0);
        const totalToneQuestions = progress.toneScores.reduce((a, s) => a + s.total, 0);

        return {
            wordsStudied: progress.studiedWords.length,
            favoriteCount: progress.favorites.length,
            streak: progress.streak,
            quizAccuracy: totalQuizQuestions > 0 ? Math.round((totalQuizCorrect / totalQuizQuestions) * 100) : 0,
            toneAccuracy: totalToneQuestions > 0 ? Math.round((totalToneCorrect / totalToneQuestions) * 100) : 0,
            totalQuizzes,
            totalTones,
        };
    }, [progress]);

    return {
        progress,
        toggleFavorite,
        markWordStudied,
        addQuizScore,
        addToneScore,
        getStats,
        isFavorite: (id) => progress.favorites.includes(id),
    };
}
