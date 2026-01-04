import { useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, Layers, BrainCircuit, BookType, Music,
    Sun, Moon, Sparkles, Home
} from 'lucide-react';
import { ThemeProvider, useTheme } from './hooks/useTheme';
import { useProgress } from './hooks/useProgress';

// Lazy load components for better performance
const Dashboard = lazy(() => import('./components/Dashboard'));
const StudyList = lazy(() => import('./components/StudyList'));
const Flashcards = lazy(() => import('./components/Flashcards'));
const Quiz = lazy(() => import('./components/Quiz'));
const TonePractice = lazy(() => import('./components/TonePractice'));
const ReadingSection = lazy(() => import('./components/ReadingSection'));

// Loading component
const LoadingSpinner = () => (
    <div className="flex items-center justify-center min-h-[60vh]">
        <div className="relative">
            <div className="w-16 h-16 border-4 border-jade-500/20 rounded-full" />
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-jade-500 rounded-full border-t-transparent animate-spin" />
        </div>
    </div>
);

const tabs = [
    { id: 'dashboard', label: 'Inicio', icon: Home, mobileLabel: 'Inicio' },
    { id: 'study', label: 'Vocabulario', icon: BookOpen, mobileLabel: 'Lista' },
    { id: 'tones', label: 'Tonos', icon: Music, mobileLabel: 'Tonos' },
    { id: 'flashcards', label: 'Flashcards', icon: Layers, mobileLabel: 'Cartas' },
    { id: 'quiz', label: 'Quiz', icon: BrainCircuit, mobileLabel: 'Quiz' },
    { id: 'reading', label: 'Lectura', icon: BookType, mobileLabel: 'Reading' },
];

function AppContent() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const { theme, toggleTheme } = useTheme();
    const { getStats, toggleFavorite, isFavorite, addQuizScore, addToneScore } = useProgress();

    const stats = getStats();

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <Dashboard stats={stats} onNavigate={setActiveTab} />;
            case 'study':
                return <StudyList toggleFavorite={toggleFavorite} isFavorite={isFavorite} />;
            case 'tones':
                return <TonePractice onScoreUpdate={addToneScore} />;
            case 'flashcards':
                return <Flashcards isFavorite={isFavorite} />;
            case 'quiz':
                return <Quiz onScoreUpdate={addQuizScore} />;
            case 'reading':
                return <ReadingSection />;
            default:
                return <Dashboard stats={stats} onNavigate={setActiveTab} />;
        }
    };

    return (
        <div className="min-h-screen pb-24 md:pb-0">
            {/* Header */}
            <header className="sticky top-0 z-40 glass-card rounded-none border-x-0 border-t-0">
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                    {/* Logo */}
                    <motion.div
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={() => setActiveTab('dashboard')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <div className="relative">
                            <div className="w-10 h-10 bg-gradient-to-br from-jade-500 to-jade-600 rounded-xl flex items-center justify-center text-white font-bold text-xl font-chinese shadow-lg glow-jade">
                                中
                            </div>
                            <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-gold-400" />
                        </div>
                        <div>
                            <h1 className="text-xl font-display font-bold gradient-text tracking-tight">
                                HSK1 Master
                            </h1>
                            <span className="text-[10px] text-jade-400 font-semibold tracking-widest uppercase">
                                V3 Premium
                            </span>
                        </div>
                    </motion.div>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-1">
                        {tabs.map((tab) => (
                            <motion.button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <tab.icon className="w-4 h-4 inline-block mr-2" />
                                {tab.label}
                            </motion.button>
                        ))}
                    </nav>

                    {/* Theme Toggle */}
                    <motion.button
                        onClick={toggleTheme}
                        className="p-2.5 rounded-xl glass-card border-0 hover:glow-jade transition-all"
                        whileHover={{ scale: 1.1, rotate: 15 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        {theme === 'dark' ? (
                            <Sun className="w-5 h-5 text-gold-400" />
                        ) : (
                            <Moon className="w-5 h-5 text-jade-500" />
                        )}
                    </motion.button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto py-6 px-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <Suspense fallback={<LoadingSpinner />}>
                            {renderContent()}
                        </Suspense>
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* Mobile Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 glass-card rounded-none border-x-0 border-b-0 lg:hidden z-50 pb-safe">
                <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
                    {tabs.slice(0, 5).map((tab) => (
                        <motion.button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${activeTab === tab.id
                                    ? 'text-jade-400'
                                    : 'text-gray-500'
                                }`}
                            whileTap={{ scale: 0.9 }}
                        >
                            <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'drop-shadow-[0_0_8px_rgba(26,205,125,0.5)]' : ''}`} />
                            <span className="text-[10px] font-semibold">{tab.mobileLabel}</span>
                            {activeTab === tab.id && (
                                <motion.div
                                    className="absolute bottom-1 w-1 h-1 rounded-full bg-jade-400"
                                    layoutId="activeTab"
                                />
                            )}
                        </motion.button>
                    ))}
                </div>
            </nav>
        </div>
    );
}

function App() {
    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}

export default App;
