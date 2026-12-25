export type SlideDirection = -1 | 0 | 1;

export type SlideIntent = 'prev' | 'next' | 'jump' | 'reset';

export interface NeighborChars {
    prev: string;
    next: string;
}

const EMPTY_NEIGHBORS: NeighborChars = { prev: '', next: '' };

/**
 * 取当前字前后各一个邻居字，按循环取（第一个字的左边是最后一个字）。
 * 没有句子、只有 1 个字或下标越界时两侧都为空。
 */
export const getNeighborChars = (chars: string[], index: number): NeighborChars => {
    const total = chars.length;
    if (total < 2 || index < 0 || index >= total) {
        return { ...EMPTY_NEIGHBORS };
    }

    return {
        prev: chars[(index - 1 + total) % total],
        next: chars[(index + 1) % total],
    };
};

/**
 * 滑动方向只看点了什么，不看新旧下标差：
 * 首尾循环时下标差会反向，重置类操作不该滑动。
 * 1 表示向后（下一个字，内容从右边滑入），-1 表示向前，0 表示不滑动。
 */
export const resolveSlideDirection = (
    intent: SlideIntent,
    fromIndex: number,
    toIndex: number,
): SlideDirection => {
    if (intent === 'reset' || fromIndex === toIndex) return 0;
    if (intent === 'prev') return -1;
    if (intent === 'next') return 1;
    return toIndex > fromIndex ? 1 : -1;
};
