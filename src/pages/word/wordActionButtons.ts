export type WordActionId = 'finish' | 'reset' | 'demo' | 'quiz' | 'step' | 'replay';

export interface WordActionButton {
    id: WordActionId;
    label: string;
    icon: string;
}

export const WORD_ACTION_BUTTONS: WordActionButton[] = [
    {
        id: 'finish',
        label: '写好了',
        icon: '/static/images/word-actions/finish.png',
    },
    {
        id: 'reset',
        label: '重新开始',
        icon: '/static/images/word-actions/reset.png',
    },
    {
        id: 'demo',
        label: '笔画演示',
        icon: '/static/images/word-actions/demo.png',
    },
    {
        id: 'quiz',
        label: '笔画测试',
        icon: '/static/images/word-actions/quiz.png',
    },
    {
        id: 'step',
        label: '一笔一划',
        icon: '/static/images/word-actions/step.png',
    },
    {
        id: 'replay',
        label: '重复笔画',
        icon: '/static/images/word-actions/replay.png',
    },
];
