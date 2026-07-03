import { computed, ref } from 'vue';

const DEFAULT_MAX_HISTORY = 6;

export const normalizeSentence = (input: string) => input.match(/[\u4e00-\u9fa5]/g)?.join('') ?? '';

interface SentenceWritingOptions {
    initialHistory?: string[];
    maxHistory?: number;
}

export const useSentenceWriting = (options: SentenceWritingOptions = {}) => {
    const maxHistory = options.maxHistory ?? DEFAULT_MAX_HISTORY;
    const sentence = ref('');
    const currentIndex = ref(0);
    const completedIndexes = ref<Set<number>>(new Set());
    const history = ref<string[]>(
        (options.initialHistory ?? []).map(normalizeSentence).filter(Boolean).slice(0, maxHistory),
    );

    const chars = computed(() => sentence.value.split(''));
    const currentChar = computed(() => chars.value[currentIndex.value] ?? '');
    const completedCount = computed(() => completedIndexes.value.size);
    const isComplete = computed(
        () => chars.value.length > 0 && completedIndexes.value.size === chars.value.length,
    );
    const canStart = computed(() => chars.value.length > 0);
    const progressText = computed(() =>
        chars.value.length ? `${currentIndex.value + 1} / ${chars.value.length}` : '0 / 0',
    );

    const saveToHistory = (nextSentence: string) => {
        history.value = [
            nextSentence,
            ...history.value.filter(item => item !== nextSentence),
        ].slice(0, maxHistory);
    };

    const resetProgress = () => {
        currentIndex.value = 0;
        completedIndexes.value = new Set();
    };

    const setSentence = (input: string) => {
        const nextSentence = normalizeSentence(input);
        if (!nextSentence) return false;

        sentence.value = nextSentence;
        resetProgress();
        saveToHistory(nextSentence);
        return true;
    };

    const clearSentence = () => {
        sentence.value = '';
        resetProgress();
    };

    const goPrev = () => {
        if (!chars.value.length) return;
        currentIndex.value =
            currentIndex.value > 0 ? currentIndex.value - 1 : chars.value.length - 1;
    };

    const goNext = () => {
        if (!chars.value.length) return;
        currentIndex.value =
            currentIndex.value < chars.value.length - 1 ? currentIndex.value + 1 : 0;
    };

    const setCurrentIndex = (index: number) => {
        if (!chars.value.length) return;
        if (index < 0 || index > chars.value.length - 1) return;
        currentIndex.value = index;
    };

    const markCurrentComplete = () => {
        if (!chars.value.length) return;

        completedIndexes.value = new Set([...completedIndexes.value, currentIndex.value]);
        if (currentIndex.value < chars.value.length - 1) {
            currentIndex.value += 1;
        }
    };

    const loadFromHistory = (item: string) => setSentence(item);

    return {
        sentence,
        chars,
        currentIndex,
        completedIndexes,
        history,
        currentChar,
        progressText,
        completedCount,
        isComplete,
        canStart,
        setSentence,
        clearSentence,
        goPrev,
        goNext,
        setCurrentIndex,
        markCurrentComplete,
        resetProgress,
        loadFromHistory,
    };
};
