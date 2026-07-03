import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { WORD_ACTION_BUTTONS } from '../wordActionButtons';

describe('WORD_ACTION_BUTTONS', () => {
    it('提供 6 个给小朋友识别的操作图标', () => {
        expect(WORD_ACTION_BUTTONS).toHaveLength(6);
        expect(WORD_ACTION_BUTTONS.map(item => item.id)).toEqual([
            'finish',
            'reset',
            'demo',
            'quiz',
            'step',
            'replay',
        ]);
    });

    it('每个图标都使用本地静态图片', () => {
        for (const item of WORD_ACTION_BUTTONS) {
            expect(item.icon).toMatch(/^\/static\/images\/word-actions\/.+\.png$/);
            expect(
                existsSync(resolve(process.cwd(), `src${item.icon}`)),
                `${item.label} icon should exist`,
            ).toBe(true);
        }
    });
});
