<template>
    <view class="page">
        <view class="page-shell">
            <view class="parent-panel surface-card">
                <view class="panel-heading">
                    <text class="panel-kicker">父母输入</text>
                    <text class="panel-title">写一句话</text>
                </view>

                <view class="input-wrapper surface-inset">
                    <input
                        v-model="sentenceInput"
                        class="sentence-input"
                        type="text"
                        placeholder="例如：妈妈我爱你"
                        confirm-type="done"
                        @confirm="handleGenerate"
                        @change="handleGenerate"
                    />
                    <view
                        v-if="sentenceInput"
                        class="btn-clear"
                        @click="clearInput"
                    ></view>
                    <view
                        class="btn-create pressable"
                        @click="handleGenerate"
                    >
                        生成
                    </view>
                </view>

                <view
                    v-if="history.length"
                    class="history-row"
                >
                    <text class="history-label">最近写过</text>
                    <scroll-view
                        class="history-scroll"
                        scroll-x
                        enable-flex
                    >
                        <view class="history-list">
                            <view
                                v-for="item in history"
                                :key="item"
                                class="history-item pressable"
                                @click="handleHistoryClick(item)"
                            >
                                {{ item }}
                            </view>
                        </view>
                    </scroll-view>
                </view>
            </view>

            <view
                v-if="canStart"
                class="sentence-panel surface-card"
            >
                <view class="sentence-meta">
                    <text class="sentence-meta__label">句子进度</text>
                    <text class="sentence-meta__value">
                        {{ completedCount }} / {{ chars.length }}
                    </text>
                </view>

                <view class="sentence-strip">
                    <view
                        v-for="(char, index) in chars"
                        :key="`${char}-${index}`"
                        class="sentence-char pressable"
                        :class="{
                            active: index === currentIndex,
                            done: completedIndexes.has(index),
                        }"
                        @click="selectIndex(index)"
                    >
                        <text>{{ char }}</text>
                        <text
                            v-if="completedIndexes.has(index)"
                            class="char-check"
                        >
                            ✓
                        </text>
                    </view>
                </view>
            </view>

            <view class="writing-panel surface-card">
                <view class="stage-heading">
                    <view>
                        <text class="stage-kicker">小朋友写字</text>
                        <text class="stage-title">第 {{ progressText }} 个字</text>
                    </view>
                    <view
                        v-if="canStart"
                        class="stage-badge"
                    >
                        {{ currentChar }}
                    </view>
                </view>

                <view class="pinyin-row">
                    <view
                        ref="pinyinSlideRef"
                        class="pinyin-slide"
                    >
                        <text class="pinyin-text">{{ currentPinyin }}</text>
                    </view>
                </view>

                <view class="word-wrapper">
                    <view
                        class="neighbor-card pressable"
                        :class="{ 'is-empty': !neighborChars.prev }"
                        :aria-label="neighborChars.prev ? `上一个字：${neighborChars.prev}` : ''"
                        @click="handlePrev"
                    >
                        <Transition
                            :name="neighborTransitionName"
                            mode="out-in"
                        >
                            <view
                                v-if="neighborChars.prev"
                                :key="`prev-${currentIndex}`"
                                class="neighbor-slide"
                            >
                                <text class="neighbor-char">{{ neighborChars.prev }}</text>
                                <image
                                    class="neighbor-arrow is-left"
                                    :src="switchIcon"
                                    mode="aspectFit"
                                ></image>
                            </view>
                        </Transition>
                    </view>

                    <view class="writer-card">
                        <view
                            ref="writerSlideRef"
                            class="writer-slide"
                        >
                            <div id="character-target-div"></div>
                        </view>
                        <view
                            v-if="!canStart"
                            class="writer-empty"
                        >
                            <text>先输入一句话</text>
                        </view>
                    </view>

                    <view
                        class="neighbor-card pressable"
                        :class="{ 'is-empty': !neighborChars.next }"
                        :aria-label="neighborChars.next ? `下一个字：${neighborChars.next}` : ''"
                        @click="handleNextChar"
                    >
                        <Transition
                            :name="neighborTransitionName"
                            mode="out-in"
                        >
                            <view
                                v-if="neighborChars.next"
                                :key="`next-${currentIndex}`"
                                class="neighbor-slide"
                            >
                                <text class="neighbor-char">{{ neighborChars.next }}</text>
                                <image
                                    class="neighbor-arrow"
                                    :src="switchIcon"
                                    mode="aspectFit"
                                ></image>
                            </view>
                        </Transition>
                    </view>
                </view>

                <view class="primary-actions">
                    <view
                        class="btn-reset pressable"
                        :class="{ disabled: !canStart }"
                        @click="resetSentenceProgress"
                    >
                        <image
                            :src="actionIconMap.reset"
                            class="action-icon"
                            mode="aspectFit"
                        ></image>
                        重新开始
                    </view>
                    <view
                        class="btn-finish pressable"
                        :class="{ disabled: !canStart }"
                        @click="handleCurrentDone"
                    >
                        <image
                            :src="actionIconMap.finish"
                            class="action-icon"
                            mode="aspectFit"
                        ></image>
                        写好了
                    </view>
                </view>

                <view class="tool-grid">
                    <view
                        class="tool-btn pressable"
                        :class="{ disabled: !canStart }"
                        @click="startAnimation"
                    >
                        <image
                            :src="actionIconMap.demo"
                            class="action-icon"
                            mode="aspectFit"
                        ></image>
                        笔画演示
                    </view>
                    <view
                        class="tool-btn pressable"
                        :class="{ disabled: !canStart }"
                        @click="handleStrokeNext"
                    >
                        <image
                            :src="actionIconMap.step"
                            class="action-icon"
                            mode="aspectFit"
                        ></image>
                        一笔一划
                    </view>
                    <view
                        class="tool-btn pressable"
                        :class="{ disabled: !canStart }"
                        @click="startTest"
                    >
                        <image
                            :src="actionIconMap.quiz"
                            class="action-icon"
                            mode="aspectFit"
                        ></image>
                        笔画测试
                    </view>
                    <view
                        class="tool-btn pressable"
                        :class="{ disabled: !canStart }"
                        @click="handleRePlay"
                    >
                        <image
                            :src="actionIconMap.replay"
                            class="action-icon"
                            mode="aspectFit"
                        ></image>
                        重复笔画
                    </view>
                </view>
            </view>

            <view
                v-if="isComplete"
                class="complete-panel surface-card"
            >
                <text class="complete-title">整句话写完啦</text>
                <text class="complete-sentence">{{ sentence }}</text>
            </view>
        </view>
    </view>
</template>

<script setup lang="ts">
    import HanziWriter from 'hanzi-writer';
    import axios from 'axios';
    import { computed, onMounted, ref, watch } from 'vue';
    import { getSentencePinyin } from './pinyin';
    import { hanziDB } from './storage';
    import { useSentenceWriting } from './useSentenceWriting';
    import { WORD_ACTION_BUTTONS, type WordActionId } from './wordActionButtons';
    import {
        getNeighborChars,
        resolveSlideDirection,
        type SlideDirection,
        type SlideIntent,
    } from './wordCarousel';

    const HISTORY_STORAGE_KEY = 'wordSentenceHistory';
    const SWITCH_LOCK_TIMEOUT = 1500;
    const switchIcon = 'https://smallyangy.github.io/myImgs/docImgs/202510100851204.png';
    const actionIconMap = WORD_ACTION_BUTTONS.reduce(
        (map, item) => {
            map[item.id] = item.icon;
            return map;
        },
        {} as Record<WordActionId, string>,
    );

    const getStoredHistory = () => {
        try {
            const saved = uni.getStorageSync(HISTORY_STORAGE_KEY);
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            console.log(error);
            return [];
        }
    };

    const sentenceInput = ref('');
    const writer = ref<any>(null);
    const wordSize = ref(uni.upx2px(400));
    const isDraw = ref(false);
    const animationLoading = ref(false);
    const pinyinSlideRef = ref<HTMLElement | null>(null);
    const writerSlideRef = ref<HTMLElement | null>(null);
    const slideDirection = ref<SlideDirection>(0);
    const switching = ref(false);
    let wordDrawStep = -1;
    let pendingDirection: SlideDirection = 0;
    let switchToken = 0;
    let switchChain: Promise<unknown> = Promise.resolve();
    let switchLockTimer: ReturnType<typeof setTimeout> | null = null;

    const {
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
    } = useSentenceWriting({ initialHistory: getStoredHistory() });

    // 整句拼音只在句子变化时算一次，切换当前字时只取下标
    const sentencePinyin = computed(() => getSentencePinyin(sentence.value));
    const currentPinyin = computed(() => sentencePinyin.value[currentIndex.value] ?? '');
    const neighborChars = computed(() => getNeighborChars(chars.value, currentIndex.value));
    const neighborTransitionName = computed(() => {
        if (slideDirection.value > 0) return 'slide-next';
        if (slideDirection.value < 0) return 'slide-prev';
        return 'slide-none';
    });

    watch(
        history,
        nextHistory => {
            uni.setStorageSync(HISTORY_STORAGE_KEY, nextHistory);
        },
        { deep: true },
    );

    // 句子或当前字下标变化时统一重绘；重复字（妈妈）也要触发，所以按下标而不是按字符监听
    watch([sentence, currentIndex], () => {
        const direction = pendingDirection;
        pendingDirection = 0;
        drawCurrentCharacter(direction);
    });

    onMounted(async () => {
        uni.showLoading({
            title: '加载中',
            mask: true,
        });
        try {
            const hasCompleteLibrary = await hanziDB.get('hasCompleteLibrary');
            if (hasCompleteLibrary) {
                initWriter();
            } else {
                const [res1, res2] = await Promise.all([
                    axios.get('https://smallyangy.github.io/myImgs/docImgs/202510100856450.json'),
                    axios.get(
                        'https://imgcdn.huanjutang.com/internal/file/20250925/d3ags3uthvulbl9ptg0g.json',
                    ),
                ]);
                const fullDictionary = { ...res1.data, ...res2.data };
                await hanziDB.bulkSetChars(fullDictionary);
                await hanziDB.set('hasCompleteLibrary', true);
                initWriter();
            }
        } catch (err) {
            console.log(err);
            initWriter();
        } finally {
            uni.hideLoading();
        }
    });

    const initWriter = () => {
        writer.value = HanziWriter.create('character-target-div', currentChar.value, {
            width: wordSize.value,
            height: wordSize.value,
            padding: 5,
            outlineColor: '#dddddd',
            strokeAnimationSpeed: 1,
            delayBetweenStrokes: 500,
            showOutline: true,
            charDataLoader: async char => {
                if (!char) return;

                const cachedData = await hanziDB.getChar(char);
                if (cachedData) {
                    return cachedData;
                }

                uni.showLoading({
                    title: '检索中',
                    mask: true,
                });
                try {
                    const res = await axios.get(
                        `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${char}.json`,
                    );
                    await hanziDB.setChar(char, res.data);
                    return res.data;
                } catch (err) {
                    uni.showToast({
                        title: '检索失败，请重试',
                        icon: 'none',
                    });
                    console.log(err);
                } finally {
                    uni.hideLoading();
                }
            },
        });
        drawCurrentCharacter();
    };

    const lockSwitch = () => {
        switching.value = true;
        if (switchLockTimer) clearTimeout(switchLockTimer);
        switchLockTimer = setTimeout(() => {
            switching.value = false;
            switchLockTimer = null;
        }, SWITCH_LOCK_TIMEOUT);
    };

    const unlockSwitch = (token: number) => {
        if (token !== switchToken) return;
        switching.value = false;
        if (switchLockTimer) {
            clearTimeout(switchLockTimer);
            switchLockTimer = null;
        }
    };

    // uni-app 的 view 在 H5 下可能拿到组件实例而不是 DOM 节点，两种都兼容
    const resolveElement = (target: unknown): HTMLElement | null => {
        if (!target) return null;
        const el = (target as { $el?: unknown }).$el ?? target;
        return el instanceof HTMLElement ? el : null;
    };

    const playEnterAnimation = (target: unknown, direction: SlideDirection) => {
        const el = resolveElement(target);
        if (!el || !direction) return;

        try {
            el.classList.remove('slide-enter-next', 'slide-enter-prev');
            // 读一次布局强制重排，让同一个动画类可以重新播放
            el.getBoundingClientRect();
            el.classList.add(direction > 0 ? 'slide-enter-next' : 'slide-enter-prev');
        } catch (error) {
            // 动画只是锦上添花，出错也不能影响换字
            console.log(error);
        }
    };

    const drawCurrentCharacter = (direction: SlideDirection = 0) => {
        if (!writer.value) return;

        wordDrawStep = -1;
        animationLoading.value = false;
        slideDirection.value = direction;

        const char = currentChar.value;
        if (!char) {
            isDraw.value = false;
            switchToken += 1;
            switching.value = false;
            return;
        }

        const token = ++switchToken;
        lockSwitch();
        playEnterAnimation(pinyinSlideRef.value, direction);

        // 串行换字：旧字数据晚到也不会盖掉新字，被更新切换取代的请求直接跳过
        switchChain = switchChain
            .catch(() => undefined)
            .then(() => {
                if (token !== switchToken) return undefined;
                return Promise.resolve(writer.value.setCharacter(char)).then(() =>
                    writer.value.showCharacter(),
                );
            })
            .then(() => {
                if (token !== switchToken) return;
                isDraw.value = true;
                playEnterAnimation(writerSlideRef.value, direction);
                unlockSwitch(token);
            })
            .catch(error => {
                console.log(error);
                unlockSwitch(token);
            });
    };

    const handleGenerate = () => {
        const fromSentence = sentence.value;
        pendingDirection = 0;

        const ok = setSentence(sentenceInput.value);
        if (!ok) {
            uni.showToast({
                title: '请输入汉字',
                icon: 'none',
            });
            return;
        }
        sentenceInput.value = sentence.value;
        if (sentence.value === fromSentence) {
            drawCurrentCharacter(0);
        }
    };

    const clearInput = () => {
        pendingDirection = 0;
        sentenceInput.value = '';
        clearSentence();
        isDraw.value = false;
    };

    const handleHistoryClick = (item: string) => {
        const fromSentence = sentence.value;
        pendingDirection = 0;
        sentenceInput.value = item;
        loadFromHistory(item);
        if (sentence.value === fromSentence) {
            drawCurrentCharacter(0);
        }
    };

    // 方向来自点了什么；切换加载期间忽略新的切换，避免连点堆积
    const runSwitch = (action: () => void, intent: SlideIntent) => {
        if (switching.value) return false;

        const fromIndex = currentIndex.value;
        const fromSentence = sentence.value;
        action();
        pendingDirection =
            sentence.value === fromSentence
                ? resolveSlideDirection(intent, fromIndex, currentIndex.value)
                : 0;
        return true;
    };

    const selectIndex = (index: number) => {
        if (index === currentIndex.value) return;
        runSwitch(() => setCurrentIndex(index), 'jump');
    };

    const handlePrev = () => {
        runSwitch(goPrev, 'prev');
    };

    const handleNextChar = () => {
        runSwitch(goNext, 'next');
    };

    const handleCurrentDone = () => {
        if (!validCondition()) return;
        if (!runSwitch(markCurrentComplete, 'next')) return;
        if (isComplete.value) {
            uni.showToast({
                title: '整句话写完啦',
                icon: 'none',
            });
        }
    };

    const resetSentenceProgress = () => {
        if (!canStart.value) return;
        const fromIndex = currentIndex.value;
        pendingDirection = 0;
        resetProgress();
        if (currentIndex.value === fromIndex) {
            drawCurrentCharacter(0);
        }
    };

    const validCondition = () => {
        if (!writer.value || !currentChar.value) {
            uni.showToast({
                title: '请先生成句子',
                icon: 'none',
            });
            return false;
        }
        return true;
    };

    const startAnimation = () => {
        if (switching.value) return;
        if (validCondition()) {
            wordDrawStep = -1;
            writer.value.animateCharacter();
        }
    };

    const startTest = () => {
        if (switching.value) return;
        if (validCondition()) {
            wordDrawStep = -1;
            writer.value.quiz();
        }
    };

    const handleStrokeNext = () => {
        if (switching.value) return;
        if (!validCondition() || animationLoading.value) return;

        const strokeCount = writer.value?._character?.strokes?.length ?? 0;
        if (!strokeCount) {
            uni.showToast({
                title: '笔画还没加载好',
                icon: 'none',
            });
            return;
        }

        if (wordDrawStep === strokeCount - 1) {
            wordDrawStep = -1;
        }
        wordDrawStep += 1;
        animationLoading.value = true;
        if (wordDrawStep === 0) {
            writer.value.hideCharacter();
        }
        writer.value.animateStroke(wordDrawStep).then(() => {
            animationLoading.value = false;
        });
    };

    const handleRePlay = () => {
        if (switching.value) return;
        if (!validCondition() || animationLoading.value) return;
        if (wordDrawStep < 0) {
            uni.showToast({
                title: '先点一笔一划',
                icon: 'none',
            });
            return;
        }

        animationLoading.value = true;
        writer.value.animateStroke(wordDrawStep).then(() => {
            animationLoading.value = false;
        });
    };
</script>

<style lang="scss">
    $primary: #ff85a1;
    $primary-dark: #a7435d;
    $primary-soft: #ffe4eb;
    $secondary: #ffbdc8;
    $bg: #fff2f6;
    $bg-end: #e9f6ff;
    $surface: #fff;
    $text-main: #321420;
    $text-sub: #7a4c5c;
    $green: #65c98e;
    $green-dark: #24764a;
    $blue: #75b7ee;
    $blue-dark: #27689c;
    $yellow: #ffd36a;
    $yellow-soft: #fff7dc;

    .page {
        min-height: 100vh;
        padding: 28rpx 24rpx 48rpx;
        background:
            linear-gradient(180deg, rgb(255 255 255 / 0.62), rgb(255 255 255 / 0)),
            linear-gradient(155deg, $bg 0%, $bg-end 100%);
        box-sizing: border-box;
        touch-action: manipulation;
        overscroll-behavior: contain;
    }

    .page-shell {
        width: 100%;
        max-width: 760rpx;
        margin: 0 auto;
    }

    .surface-card {
        background: rgb(255 255 255 / 0.94);
        border: 3rpx solid rgb(255 255 255 / 0.86);
        border-radius: 28rpx;
        box-shadow:
            inset 0 -4rpx 0 rgb(255 189 200 / 0.58),
            0 12rpx 28rpx rgb(39 104 156 / 0.12);
    }

    .surface-inset {
        background: #fff;
        border: 3rpx solid rgb(255 189 200 / 0.88);
        box-shadow: inset 0 3rpx 8rpx rgb(167 67 93 / 0.08);
    }

    .pressable {
        cursor: pointer;
        transition:
            transform 180ms ease-out,
            box-shadow 180ms ease-out,
            border-color 180ms ease-out,
            background-color 180ms ease-out;
    }

    .parent-panel {
        padding: 24rpx;
    }

    .panel-heading {
        display: flex;
        flex-direction: column;
        gap: 4rpx;
        margin-bottom: 20rpx;
    }

    .panel-kicker,
    .stage-kicker {
        color: $primary-dark;
        font-size: 22rpx;
        font-weight: 800;
        line-height: 1.3;
    }

    .panel-title,
    .stage-title {
        color: $text-main;
        font-size: 38rpx;
        font-weight: 900;
        line-height: 1.22;
    }

    .input-wrapper {
        display: flex;
        align-items: center;
        gap: 14rpx;
        position: relative;
        min-height: 92rpx;
        border-radius: 24rpx;
        padding: 0 10rpx 0 20rpx;
        box-sizing: border-box;
    }

    .sentence-input {
        height: 86rpx;
        min-width: 0;
        flex: 1;
        padding: 0 72rpx 0 0;
        background-color: transparent;
        border: 0;
        color: $text-main;
        font-size: 32rpx;
        line-height: 1.4;
        box-sizing: border-box;
    }

    .btn-clear {
        background: url('https://smallyangy.github.io/myImgs/docImgs/202510100906037.png') no-repeat
            center center / 58% 58%;
        position: absolute;
        top: 50%;
        right: 136rpx;
        transform: translateY(-50%);
        width: 72rpx;
        height: 72rpx;
        cursor: pointer;
    }

    .btn-create {
        height: 72rpx;
        min-width: 108rpx;
        padding: 0 26rpx;
        border-radius: 20rpx;
        background: linear-gradient(145deg, $primary 0%, $primary-dark 100%);
        color: #fff;
        font-size: 28rpx;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow:
            inset 0 3rpx 6rpx rgb(255 255 255 / 0.3),
            inset 0 -3rpx 6rpx rgb(97 30 48 / 0.14),
            0 8rpx 18rpx rgb(167 67 93 / 0.28);
    }

    .history-row {
        margin-top: 20rpx;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 12rpx;
        min-width: 0;
    }

    .history-label {
        color: $text-sub;
        font-size: 24rpx;
        font-weight: 700;
        line-height: 1.2;
    }

    .history-scroll {
        width: 100%;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
    }

    .history-list {
        display: inline-flex;
        gap: 12rpx;
        min-width: max-content;
    }

    .history-item {
        display: inline-flex;
        align-items: center;
        max-width: 430rpx;
        min-height: 56rpx;
        padding: 0 20rpx;
        border-radius: 18rpx;
        background: #eef7ff;
        border: 2rpx solid rgb(117 183 238 / 0.45);
        color: $blue-dark;
        font-size: 24rpx;
        font-weight: 700;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        box-sizing: border-box;
    }

    .sentence-panel {
        margin-top: 20rpx;
        padding: 22rpx;
        background: linear-gradient(180deg, #fff 0%, #f7fbff 100%);
    }

    .sentence-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 18rpx;
        margin-bottom: 18rpx;
    }

    .sentence-meta__label {
        color: $blue-dark;
        font-size: 24rpx;
        font-weight: 800;
    }

    .sentence-meta__value {
        min-width: 96rpx;
        height: 44rpx;
        padding: 0 16rpx;
        border-radius: 999rpx;
        background: #e8f4ff;
        color: $blue-dark;
        font-size: 24rpx;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2rpx solid rgb(117 183 238 / 0.4);
        box-sizing: border-box;
    }

    .sentence-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 14rpx;
    }

    .sentence-char {
        width: 66rpx;
        height: 74rpx;
        border-radius: 18rpx;
        background: $surface;
        border: 3rpx solid #dfeaf5;
        color: $text-main;
        font-size: 36rpx;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        box-sizing: border-box;
        box-shadow:
            inset 0 -3rpx 0 #e7eef7,
            0 4rpx 10rpx rgb(39 104 156 / 0.08);
    }

    .sentence-char.active {
        border-color: $primary;
        background: #fff8fa;
        box-shadow:
            inset 0 -3rpx 0 $secondary,
            0 8rpx 18rpx rgb(255 133 161 / 0.22);
    }

    .sentence-char.done {
        border-color: $green;
        background: #f0fff6;
        color: $green-dark;
        box-shadow:
            inset 0 -3rpx 0 rgb(101 201 142 / 0.24),
            0 4rpx 10rpx rgb(36 118 74 / 0.1);
    }

    .char-check {
        position: absolute;
        right: -8rpx;
        top: -10rpx;
        width: 30rpx;
        height: 30rpx;
        border-radius: 50%;
        background: $green;
        border: 2rpx solid #fff;
        color: #fff;
        font-size: 18rpx;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
    }

    .writing-panel {
        margin-top: 20rpx;
        padding: 24rpx 18rpx 28rpx;
        background: linear-gradient(180deg, #fff 0%, #fff8fb 100%);
    }

    .stage-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18rpx;
        padding: 0 8rpx 20rpx;
    }

    .stage-heading > view:first-child {
        display: flex;
        flex-direction: column;
        gap: 2rpx;
    }

    .stage-badge {
        width: 76rpx;
        height: 76rpx;
        border-radius: 22rpx;
        background: $yellow-soft;
        border: 3rpx solid rgb(255 211 106 / 0.9);
        color: $text-main;
        font-size: 44rpx;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow:
            inset 0 -3rpx 0 rgb(255 211 106 / 0.5),
            0 6rpx 14rpx rgb(138 101 48 / 0.12);
        box-sizing: border-box;
    }

    .pinyin-row {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 92rpx;
        margin-bottom: 8rpx;
    }

    .pinyin-slide {
        display: inline-block;
    }

    .pinyin-text {
        color: $text-main;
        font-size: 64rpx;
        font-weight: 800;
        line-height: 1.3;
        letter-spacing: 2rpx;
        text-align: center;
    }

    .word-wrapper {
        display: grid;
        grid-template-columns: 104rpx minmax(0, 420rpx) 104rpx;
        align-items: center;
        justify-content: center;
        gap: 14rpx;
    }

    .neighbor-card {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 104rpx;
        min-height: 140rpx;
        padding: 10rpx 0;
        border-radius: 22rpx;
        background-color: #fff;
        border: 3rpx solid $secondary;
        box-shadow:
            inset 0 -3rpx 0 rgb(255 189 200 / 0.7),
            0 5rpx 12rpx rgb(255 133 161 / 0.16);
        box-sizing: border-box;
        overflow: hidden;
    }

    .neighbor-card.is-empty {
        visibility: hidden;
    }

    .neighbor-slide {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6rpx;
    }

    .neighbor-char {
        color: $text-sub;
        font-family: 'Kaiti SC', STKaiti, KaiTi, serif;
        font-size: 52rpx;
        font-weight: 800;
        line-height: 1.2;
    }

    .neighbor-arrow {
        display: block;
        width: 26rpx;
        height: 26rpx;
        opacity: 0.75;
        pointer-events: none;
    }

    .neighbor-arrow.is-left {
        transform: rotate(180deg);
    }

    .neighbor-card.disabled,
    .btn-finish.disabled,
    .btn-reset.disabled,
    .tool-btn.disabled {
        opacity: 0.35;
        pointer-events: none;
    }

    .writer-card {
        position: relative;
        width: 420rpx;
        height: 420rpx;
        border-radius: 30rpx;
        padding: 10rpx;
        background: linear-gradient(145deg, #ffe9ef 0%, #eef8ff 100%);
        box-shadow:
            inset 0 4rpx 10rpx rgb(255 255 255 / 0.85),
            0 12rpx 26rpx rgb(167 67 93 / 0.14);
        box-sizing: border-box;
        overflow: hidden;
    }

    .writer-slide {
        width: 400rpx;
        height: 400rpx;
    }

    #character-target-div {
        width: 400rpx;
        height: 400rpx;
        border-radius: 24rpx;
        border: 4rpx dashed rgb(255 133 161 / 0.65);
        background-color: $surface;
        box-shadow: inset 0 3rpx 8rpx rgb(167 67 93 / 0.08);
        box-sizing: border-box;

        svg {
            display: block;
        }
    }

    .writer-empty {
        position: absolute;
        inset: 10rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        color: $text-sub;
        font-size: 28rpx;
        font-weight: 800;
        background: rgb(255 255 255 / 0.82);
        border-radius: 24rpx;
    }

    .primary-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14rpx;
        margin-top: 18rpx;
    }

    .btn-finish,
    .btn-reset,
    .tool-btn {
        min-height: 86rpx;
        border-radius: 22rpx;
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        gap: 12rpx;
        font-size: 26rpx;
        font-weight: 900;
        box-sizing: border-box;
        text-align: center;
        line-height: 1.2;
    }

    .btn-finish {
        color: #fff;
        background: linear-gradient(145deg, $green 0%, $green-dark 100%);
        box-shadow:
            inset 0 3rpx 6rpx rgb(255 255 255 / 0.28),
            inset 0 -3rpx 6rpx rgb(20 92 53 / 0.18),
            0 8rpx 18rpx rgb(36 118 74 / 0.24);
    }

    .btn-reset {
        color: $blue-dark;
        background: #eef7ff;
        border: 3rpx solid rgb(117 183 238 / 0.5);
        box-shadow: inset 0 -3rpx 0 rgb(117 183 238 / 0.2);
    }

    .tool-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14rpx;
        margin-top: 16rpx;
    }

    .tool-btn {
        min-height: 78rpx;
        background: #fff;
        border: 3rpx solid rgb(255 189 200 / 0.75);
        color: $primary-dark;
        font-size: 24rpx;
        box-shadow:
            inset 0 -3rpx 0 rgb(255 189 200 / 0.45),
            0 4rpx 10rpx rgb(255 133 161 / 0.1);
    }

    .action-icon {
        width: 46rpx;
        height: 46rpx;
        display: block;
        border-radius: 14rpx;
        flex-shrink: 0;
        box-shadow: 0 3rpx 8rpx rgb(50 20 32 / 0.08);
    }

    .action-icon--primary {
        width: 54rpx;
        height: 54rpx;
    }

    .complete-panel {
        margin-top: 20rpx;
        padding: 28rpx;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12rpx;
        background: linear-gradient(180deg, #f4fff8 0%, #e9fff2 100%);
        border-color: rgb(101 201 142 / 0.5);
        box-shadow:
            inset 0 -4rpx 0 rgb(101 201 142 / 0.22),
            0 10rpx 22rpx rgb(36 118 74 / 0.12);
    }

    .complete-title {
        color: $green-dark;
        font-size: 32rpx;
        font-weight: 900;
    }

    .complete-sentence {
        color: $text-main;
        font-size: 34rpx;
        font-weight: 900;
        text-align: center;
        line-height: 1.5;
        word-break: break-all;
    }

    .pressable:active {
        transform: scale(0.97);
    }

    .sentence-char:active,
    .history-item:active,
    .tool-btn:active,
    .btn-reset:active {
        box-shadow: none;
    }

    // 邻居字：旧字滑出、新字滑入
    .slide-next-enter-active,
    .slide-next-leave-active,
    .slide-prev-enter-active,
    .slide-prev-leave-active {
        transition:
            transform 140ms ease-out,
            opacity 140ms ease-out;
    }

    .slide-next-enter-from,
    .slide-prev-leave-to {
        opacity: 0;
        transform: translateX(30%);
    }

    .slide-next-leave-to,
    .slide-prev-enter-from {
        opacity: 0;
        transform: translateX(-30%);
    }

    // 当前字与拼音：等新字挂载好再从切换方向滑入
    @keyframes slide-enter-from-right {
        from {
            opacity: 0;
            transform: translateX(24%);
        }
    }

    @keyframes slide-enter-from-left {
        from {
            opacity: 0;
            transform: translateX(-24%);
        }
    }

    @keyframes writer-enter-from-right {
        from {
            opacity: 0;
            transform: translateX(6%);
        }
    }

    @keyframes writer-enter-from-left {
        from {
            opacity: 0;
            transform: translateX(-6%);
        }
    }

    .slide-enter-next {
        animation: slide-enter-from-right 260ms ease-out;
    }

    .slide-enter-prev {
        animation: slide-enter-from-left 260ms ease-out;
    }

    .writer-slide.slide-enter-next {
        animation-name: writer-enter-from-right;
    }

    .writer-slide.slide-enter-prev {
        animation-name: writer-enter-from-left;
    }

    @media (prefers-reduced-motion: reduce) {
        .pressable {
            transition: none;
        }

        .pressable:active {
            transform: none;
        }

        .slide-next-enter-active,
        .slide-next-leave-active,
        .slide-prev-enter-active,
        .slide-prev-leave-active {
            transition: none;
        }

        .slide-enter-next,
        .slide-enter-prev,
        .writer-slide.slide-enter-next,
        .writer-slide.slide-enter-prev {
            animation: none;
        }
    }
</style>
