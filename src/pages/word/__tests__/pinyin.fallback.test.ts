import { describe, expect, it, vi } from 'vitest';
import { getSentencePinyin } from '../pinyin';

vi.mock('pinyin-pro', () => ({
    pinyin: () => {
        throw new Error('pinyin failed');
    },
}));

describe('getSentencePinyin 兜底', () => {
    it('拼音库抛错时返回等长空串且不抛错', () => {
        const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

        expect(() => getSentencePinyin('小朋友')).not.toThrow();
        expect(getSentencePinyin('小朋友')).toEqual(['', '', '']);

        logSpy.mockRestore();
    });
});
