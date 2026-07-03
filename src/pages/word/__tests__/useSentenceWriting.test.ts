import { describe, expect, it } from 'vitest';
import { normalizeSentence, useSentenceWriting } from '../useSentenceWriting';

describe('normalizeSentence', () => {
    it('只保留汉字并移除空格和标点', () => {
        expect(normalizeSentence('我 想写：妈妈，我爱你！123')).toBe('我想写妈妈我爱你');
    });
});

describe('useSentenceWriting', () => {
    it('设置句子后从第一个字开始，并生成进度文案', () => {
        const writing = useSentenceWriting();

        const ok = writing.setSentence('今天开心');

        expect(ok).toBe(true);
        expect(writing.sentence.value).toBe('今天开心');
        expect(writing.chars.value).toEqual(['今', '天', '开', '心']);
        expect(writing.currentIndex.value).toBe(0);
        expect(writing.currentChar.value).toBe('今');
        expect(writing.progressText.value).toBe('1 / 4');
        expect(writing.canStart.value).toBe(true);
    });

    it('标记当前字完成后自动前进，并在最后一个字完成整句', () => {
        const writing = useSentenceWriting();
        writing.setSentence('你好');

        writing.markCurrentComplete();

        expect(writing.completedCount.value).toBe(1);
        expect(writing.currentIndex.value).toBe(1);
        expect(writing.currentChar.value).toBe('好');
        expect(writing.isComplete.value).toBe(false);

        writing.markCurrentComplete();

        expect(writing.completedCount.value).toBe(2);
        expect(writing.currentIndex.value).toBe(1);
        expect(writing.isComplete.value).toBe(true);
    });

    it('历史句子去重并保留最近记录', () => {
        const writing = useSentenceWriting({
            initialHistory: ['旧句子', '今天开心'],
            maxHistory: 3,
        });

        writing.setSentence('今天开心');
        writing.setSentence('明天出去玩');
        writing.setSentence('我要喝水');

        expect(writing.history.value).toEqual(['我要喝水', '明天出去玩', '今天开心']);
    });

    it('清空句子会重置进度但保留历史', () => {
        const writing = useSentenceWriting({ initialHistory: ['今天开心'] });
        writing.setSentence('你好');

        writing.clearSentence();

        expect(writing.sentence.value).toBe('');
        expect(writing.currentChar.value).toBe('');
        expect(writing.completedCount.value).toBe(0);
        expect(writing.progressText.value).toBe('0 / 0');
        expect(writing.history.value).toEqual(['你好', '今天开心']);
    });

    it('可以跳到指定字，越界时保持当前字不变', () => {
        const writing = useSentenceWriting();
        writing.setSentence('我爱妈妈');

        writing.setCurrentIndex(2);
        expect(writing.currentChar.value).toBe('妈');

        writing.setCurrentIndex(9);
        expect(writing.currentIndex.value).toBe(2);
    });
});
