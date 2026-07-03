# Word Sentence Writing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `文字学习` from a single-character stroke tool into a parent-input sentence writing assistant.

**Architecture:** Add a focused composable for sentence state and history, then update `src/pages/word/index.vue` to render sentence progress, current-character writing controls, and completion feedback. Keep `hanzi-writer` and existing `hanziDB` cache.

**Tech Stack:** Vue 3 Composition API, UniApp APIs, TypeScript, Vitest, HanziWriter.

## Global Constraints

- Use UniApp-compatible APIs where possible.
- Keep edits scoped to `src/pages/word/**` and focused tests.
- Do not add new runtime dependencies.
- H5 remains the primary target.

---

### Task 1: Sentence State Composable

**Files:**
- Create: `src/pages/word/useSentenceWriting.ts`
- Create: `src/pages/word/__tests__/useSentenceWriting.test.ts`

**Interfaces:**
- Produces: `normalizeSentence(input: string): string`
- Produces: `useSentenceWriting(options?: { initialHistory?: string[]; maxHistory?: number })`
- Produces state and methods: `sentence`, `chars`, `currentIndex`, `completedIndexes`, `history`, `currentChar`, `progressText`, `completedCount`, `isComplete`, `canStart`, `setSentence`, `clearSentence`, `goPrev`, `goNext`, `markCurrentComplete`, `resetProgress`, `loadFromHistory`

- [x] **Step 1: Write failing tests**

Run: `npm test -- src/pages/word/__tests__/useSentenceWriting.test.ts`

- [x] **Step 2: Implement composable**

Implement sentence normalization, character navigation, completion tracking, and local history list behavior.

- [x] **Step 3: Run focused test**

Run: `npm test -- src/pages/word/__tests__/useSentenceWriting.test.ts`

Expected: PASS.

### Task 2: Page Flow

**Files:**
- Modify: `src/pages/word/index.vue`

**Interfaces:**
- Consumes: `useSentenceWriting`
- Keeps: `HanziWriter.create`, `hanziDB`, current char data loading

- [x] **Step 1: Convert UI to parent setup + child writing flow**

Render sentence display, current highlighted character, per-character completion chips, history buttons, and “写好了，下一个”.

- [x] **Step 2: Wire writer to sentence state**

When current character changes, call `writer.setCharacter(currentChar)` and reset one-stroke state.

- [x] **Step 3: Preserve stroke demo/test controls**

Keep “笔画演示 / 笔画测试 / 一笔一划 / 重复笔画”, but make them subordinate to the sentence-writing flow.

### Task 3: Verification

**Files:**
- No new files.

- [x] **Step 1: Run focused unit test**

Run: `npm test -- src/pages/word/__tests__/useSentenceWriting.test.ts`

- [x] **Step 2: Run type check**

Run: `npm run type-check`

- [x] **Step 3: Run lint if type check passes**

Run: `npm run lint`
