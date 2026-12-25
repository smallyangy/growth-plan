import { pinyin } from 'pinyin-pro';

const HANZI_PATTERN = /[\u4e00-\u9fa5]/;

/**
 * 把拼音库返回的 token 序列对齐到字符序列。
 * 数量对不上、不是汉字、查不到拼音时统一给空串，保证返回长度和字数一致。
 */
export const alignPinyinTokens = (chars: string[], tokens: unknown): string[] => {
    if (!Array.isArray(tokens) || tokens.length !== chars.length) {
        return chars.map(() => '');
    }

    return chars.map((char, index) => {
        const token = tokens[index];
        if (!HANZI_PATTERN.test(char) || typeof token !== 'string' || !token || token === char) {
            return '';
        }
        return token;
    });
};

/**
 * 取整句每个字的带声调拼音，多音字按整句语境取音（长大读 zhǎng，不读单字默认的 cháng）。
 * 拼音库出错时返回等长空串，不影响写字功能。
 */
export const getSentencePinyin = (sentence: string): string[] => {
    const chars = Array.from(sentence);
    if (!chars.length) return [];

    try {
        return alignPinyinTokens(chars, pinyin(sentence, { type: 'array', toneSandhi: true }));
    } catch (error) {
        console.log(error);
        return chars.map(() => '');
    }
};
