import { describe, expect, it } from 'vitest';
import { getNeighborChars, resolveSlideDirection } from '../wordCarousel';

describe('getNeighborChars', () => {
    it('没有句子时两侧都为空', () => {
        expect(getNeighborChars([], 0)).toEqual({ prev: '', next: '' });
    });

    it('只有 1 个字时两侧都为空，不把自己当邻居', () => {
        expect(getNeighborChars(['小'], 0)).toEqual({ prev: '', next: '' });
    });

    it('2 个字时两侧都是另一个字', () => {
        expect(getNeighborChars(['小', '大'], 0)).toEqual({ prev: '大', next: '大' });
    });

    it('第一个字的左边是最后一个字，最后一个字的右边是第一个字', () => {
        const chars = ['长', '大', '以', '后'];

        expect(getNeighborChars(chars, 0)).toEqual({ prev: '后', next: '大' });
        expect(getNeighborChars(chars, 3)).toEqual({ prev: '以', next: '长' });
    });

    it('中间的字左右各取相邻一个字', () => {
        expect(getNeighborChars(['长', '大', '以', '后'], 2)).toEqual({ prev: '大', next: '后' });
    });

    it('下标越界时两侧都为空', () => {
        expect(getNeighborChars(['长', '大'], -1)).toEqual({ prev: '', next: '' });
        expect(getNeighborChars(['长', '大'], 2)).toEqual({ prev: '', next: '' });
    });
});

describe('resolveSlideDirection', () => {
    it('点上一个字就向前滑，首尾循环也不反', () => {
        expect(resolveSlideDirection('prev', 2, 1)).toBe(-1);
        expect(resolveSlideDirection('prev', 0, 3)).toBe(-1);
    });

    it('点下一个字就向后滑，首尾循环也不反', () => {
        expect(resolveSlideDirection('next', 1, 2)).toBe(1);
        expect(resolveSlideDirection('next', 3, 0)).toBe(1);
    });

    it('句子条跳转按下标差决定方向', () => {
        expect(resolveSlideDirection('jump', 0, 3)).toBe(1);
        expect(resolveSlideDirection('jump', 3, 0)).toBe(-1);
    });

    it('重置类操作不滑动', () => {
        expect(resolveSlideDirection('reset', 3, 0)).toBe(0);
    });

    it('下标没变就不滑动', () => {
        expect(resolveSlideDirection('next', 2, 2)).toBe(0);
        expect(resolveSlideDirection('prev', 0, 0)).toBe(0);
        expect(resolveSlideDirection('jump', 1, 1)).toBe(0);
    });
});
