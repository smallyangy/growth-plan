import { describe, expect, it } from 'vitest';
import { alignPinyinTokens, getSentencePinyin } from '../pinyin';

describe('getSentencePinyin', () => {
    it('空句子返回空数组', () => {
        expect(getSentencePinyin('')).toEqual([]);
    });

    it('返回与字数等长的带声调拼音', () => {
        const result = getSentencePinyin('妈妈我爱你');

        expect(result).toHaveLength(5);
        expect(result[0]).toBe('mā');
        expect(result[2]).toBe('wǒ');
        expect(result[4]).toBe('nǐ');
    });

    it('多音字按整句语境取音，而不是单字默认读音', () => {
        expect(getSentencePinyin('长大以后')[0]).toBe('zhǎng');
        expect(getSentencePinyin('音乐真好听')[1]).toBe('yuè');
        expect(getSentencePinyin('长')[0]).toBe('cháng');
    });

    it('一和不按语流变调', () => {
        expect(getSentencePinyin('一个')).toEqual(['yí', 'gè']);
        expect(getSentencePinyin('不对')).toEqual(['bú', 'duì']);
    });

    it('非汉字返回空串但长度不变', () => {
        expect(getSentencePinyin('你好abc')).toEqual(['nǐ', 'hǎo', '', '', '']);
    });

    it('未收录的字符返回空串', () => {
        expect(getSentencePinyin('\u{20000}')).toEqual(['']);
    });
});

describe('alignPinyinTokens', () => {
    it('token 数量和字数对不上时全部给空串', () => {
        expect(alignPinyinTokens(['长', '大'], ['zhǎng'])).toEqual(['', '']);
    });

    it('token 不是数组时全部给空串', () => {
        expect(alignPinyinTokens(['小'], undefined)).toEqual(['']);
    });

    it('token 与原字符相同时视为查不到拼音', () => {
        expect(alignPinyinTokens(['小'], ['小'])).toEqual(['']);
    });
});
