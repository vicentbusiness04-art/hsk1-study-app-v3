import { useCallback, useRef, useMemo } from 'react';
import { hsk1Words } from '../data/hsk1Words';

const YOUDAO_TTS = (text) => {
    const clean = text.trim();
    return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&le=zh`;
};

export function useSpeech() {
    const audioRef = useRef(null);
    const isStopped = useRef(false);
    const audioCache = useRef(new Map());

    const vocabularySet = useMemo(() => {
        const set = new Set();
        hsk1Words.forEach(w => {
            if (w.hanzi) set.add(w.hanzi);
        });
        set.add("一块儿"); set.add("一点儿"); set.add("哪儿");
        return set;
    }, []);

    const stop = useCallback(() => {
        isStopped.current = true;
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            audioRef.current = null;
        }
    }, []);

    const tokenize = (text) => {
        const tokens = [];
        let remaining = text.trim();

        while (remaining.length > 0) {
            let matched = false;
            for (let len = Math.min(4, remaining.length); len > 0; len--) {
                const sub = remaining.substring(0, len);
                if (vocabularySet.has(sub)) {
                    tokens.push(sub);
                    remaining = remaining.substring(len);
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                const char = remaining[0];
                if (char.trim()) tokens.push(char);
                remaining = remaining.substring(1);
            }
        }
        return tokens;
    };

    const getOrCreateAudio = (text) => {
        const url = YOUDAO_TTS(text);
        if (audioCache.current.has(url)) {
            const cached = audioCache.current.get(url);
            cached.currentTime = 0;
            return cached;
        }
        const audio = new Audio(url);
        audioCache.current.set(url, audio);
        return audio;
    };

    const playSequenceGapless = (texts) => {
        return new Promise((resolve) => {
            if (texts.length === 0) {
                resolve();
                return;
            }

            const audioQueue = texts.map(t => ({
                text: t,
                audio: getOrCreateAudio(t)
            }));

            let index = 0;

            const playNext = () => {
                if (isStopped.current || index >= audioQueue.length) {
                    resolve();
                    return;
                }

                const currentItem = audioQueue[index];
                const audio = currentItem.audio;

                audioRef.current = audio;

                const handleEnd = () => {
                    index++;
                    playNext();
                };

                audio.onended = handleEnd;

                audio.onerror = () => {
                    handleEnd();
                };

                const playPromise = audio.play();
                if (playPromise !== undefined) {
                    playPromise.catch(() => {
                        handleEnd();
                    });
                }
            };

            playNext();
        });
    };

    const playSegment = (text) => {
        return new Promise((resolve) => {
            if (isStopped.current || !text.trim()) {
                resolve();
                return;
            }

            const audio = getOrCreateAudio(text);
            audioRef.current = audio;

            let isDone = false;
            const finish = () => {
                if (!isDone) {
                    isDone = true;
                    clearTimeout(safetyTimeout);
                    resolve();
                }
            };

            const safetyTimeout = setTimeout(() => {
                finish();
            }, 4000);

            audio.onended = finish;

            audio.onerror = async () => {
                if (isDone) return;
                isDone = true;
                clearTimeout(safetyTimeout);

                if (text.length > 1) {
                    const tokens = tokenize(text);
                    const finalTokens = (tokens.length === 1 && tokens[0] === text)
                        ? text.split('')
                        : tokens;

                    await playSequenceGapless(finalTokens);
                    resolve();
                } else {
                    resolve();
                }
            };

            audio.play().catch(err => {
                if (err.name === "NotSupportedError" || err.message.includes("supported source")) {
                    audio.onerror(err);
                } else {
                    finish();
                }
            });
        });
    };

    const speak = useCallback(async (text) => {
        if (!text) return;
        stop();
        isStopped.current = false;

        const cleanText = text.replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s]/g, " ");
        const chunks = cleanText.split(/\s+/).filter(c => c.length > 0);
        const finalChunks = chunks.length > 0 ? chunks : [cleanText];

        for (const chunk of finalChunks) {
            if (isStopped.current) break;
            await playSegment(chunk);
        }
    }, [stop]);

    return { speak, stop };
}
