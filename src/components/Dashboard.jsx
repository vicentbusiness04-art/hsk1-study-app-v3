import { motion } from 'framer-motion';
import {
    BookOpen, Layers, BrainCircuit, Music, BookType,
    Target, Flame, Star, TrendingUp, Zap, Award
} from 'lucide-react';
import { hsk1Words } from '../data/hsk1Words';

const quickActions = [
    { id: 'study', label: 'Vocabulario', icon: BookOpen, color: 'from-blue-500 to-blue-600', desc: 'Explora las 150+ palabras' },
    { id: 'tones', label: 'Tonos', icon: Music, color: 'from-purple-500 to-purple-600', desc: 'Practica pronunciación' },
    { id: 'flashcards', label: 'Flashcards', icon: Layers, color: 'from-jade-500 to-jade-600', desc: 'Memoriza con cartas' },
    { id: 'quiz', label: 'Quiz', icon: BrainCircuit, color: 'from-orange-500 to-orange-600', desc: 'Pon a prueba tu conocimiento' },
    { id: 'reading', label: 'Reading', icon: BookType, color: 'from-rose-500 to-rose-600', desc: 'Examen de lectura HSK1' },
];

export default function Dashboard({ stats, onNavigate }) {
    const totalWords = hsk1Words.length;
    const progressPercent = Math.round((stats.wordsStudied / totalWords) * 100);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            className="space-y-8"
            variants={container}
            initial="hidden"
            animate="show"
        >
            {/* Welcome Header */}
            <motion.div variants={item} className="text-center py-8">
                <motion.div
                    className="inline-flex items-center gap-2 badge-gold mb-4"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    <Zap className="w-4 h-4" />
                    <span>Versión 3.0 Premium</span>
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-display font-black mb-3">
                    <span className="gradient-text">¡Hola, estudiante!</span>
                </h1>
                <p className="text-lg text-gray-400 max-w-md mx-auto">
                    Continúa tu viaje hacia el dominio del chino mandarín HSK1
                </p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="premium-card p-5">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-jade-500/20 flex items-center justify-center">
                            <Target className="w-5 h-5 text-jade-400" />
                        </div>
                        <span className="text-sm text-gray-400">Progreso</span>
                    </div>
                    <div className="text-3xl font-display font-bold text-jade-400">{progressPercent}%</div>
                    <div className="progress-bar mt-2">
                        <motion.div
                            className="progress-bar-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 1, delay: 0.5 }}
                        />
                    </div>
                </div>

                <div className="premium-card p-5">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
                            <Flame className="w-5 h-5 text-orange-400" />
                        </div>
                        <span className="text-sm text-gray-400">Racha</span>
                    </div>
                    <div className="text-3xl font-display font-bold text-orange-400">{stats.streak}</div>
                    <div className="text-xs text-gray-500 mt-1">días seguidos</div>
                </div>

                <div className="premium-card p-5">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-gold-500/20 flex items-center justify-center">
                            <Star className="w-5 h-5 text-gold-400" />
                        </div>
                        <span className="text-sm text-gray-400">Favoritos</span>
                    </div>
                    <div className="text-3xl font-display font-bold text-gold-400">{stats.favoriteCount}</div>
                    <div className="text-xs text-gray-500 mt-1">palabras guardadas</div>
                </div>

                <div className="premium-card p-5">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-purple-400" />
                        </div>
                        <span className="text-sm text-gray-400">Precisión</span>
                    </div>
                    <div className="text-3xl font-display font-bold text-purple-400">{stats.quizAccuracy}%</div>
                    <div className="text-xs text-gray-500 mt-1">en quizzes</div>
                </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={item}>
                <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-jade-400" />
                    Secciones de Estudio
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quickActions.map((action, index) => (
                        <motion.button
                            key={action.id}
                            onClick={() => onNavigate(action.id)}
                            className="premium-card p-6 text-left group"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            variants={item}
                        >
                            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                                <action.icon className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-lg font-semibold mb-1 group-hover:text-jade-400 transition-colors">
                                {action.label}
                            </h3>
                            <p className="text-sm text-gray-500">{action.desc}</p>
                        </motion.button>
                    ))}
                </div>
            </motion.div>

            {/* Word of the Day */}
            <motion.div variants={item} className="premium-card p-8 text-center">
                <div className="badge mb-4">💡 Palabra del día</div>
                <div className="text-6xl font-chinese font-bold mb-4 hanzi-display">
                    {hsk1Words[Math.floor(Date.now() / 86400000) % hsk1Words.length].hanzi}
                </div>
                <div className="text-xl text-jade-400 font-semibold mb-2">
                    {hsk1Words[Math.floor(Date.now() / 86400000) % hsk1Words.length].pinyin}
                </div>
                <div className="text-gray-400">
                    {hsk1Words[Math.floor(Date.now() / 86400000) % hsk1Words.length].meaning}
                </div>
            </motion.div>
        </motion.div>
    );
}
