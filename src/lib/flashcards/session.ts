export const BATCH = 10;

export type Grade = "hard" | "okay" | "easy";

export type ReviewState = {
  introduced: number;
  held: string[];
  queue: string[];
  /** 0 learning, 1 recalled once, 2 due for one more look, 3 finished. */
  steps: Record<string, number>;
  /** Ids marked hard and not yet confirmed again. */
  lapses: string[];
  easyCount: number;
};

export function startSession(ids: string[]): ReviewState {
  const introduced = Math.min(BATCH, ids.length);
  return {
    introduced,
    held: [],
    queue: ids.slice(0, introduced),
    steps: {},
    lapses: [],
    easyCount: 0,
  };
}

export function roundBounds(introduced: number): { start: number; size: number } {
  if (introduced <= 0) return { start: 0, size: 0 };
  const remainder = introduced % BATCH;
  const start = remainder === 0 ? introduced - BATCH : introduced - remainder;
  return { start, size: introduced - start };
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function isReviewState(
  value: unknown,
  ids: string[],
): value is ReviewState {
  if (!value || typeof value !== "object") return false;
  const state = value as ReviewState;
  if (!Number.isInteger(state.introduced) || !Number.isInteger(state.easyCount)) return false;
  if (state.easyCount < 0 || ids.length === 0) return false;
  if (state.introduced < Math.min(BATCH, ids.length) || state.introduced > ids.length) {
    return false;
  }
  const remainder = state.introduced % BATCH;
  if (remainder !== 0 && state.introduced !== ids.length) return false;
  if (!isStringList(state.held) || !isStringList(state.queue) || !isStringList(state.lapses)) {
    return false;
  }
  if (!state.steps || typeof state.steps !== "object") return false;

  const known = new Set(ids.slice(0, state.introduced));
  const inPlay = new Set([...state.held, ...state.queue]);
  if ([...inPlay].some((id) => !known.has(id))) return false;
  if (state.lapses.some((id) => !known.has(id))) return false;
  if (new Set(state.queue).size !== state.queue.length) return false;
  if (new Set(state.held).size !== state.held.length) return false;
  for (const id of known) {
    if (!inPlay.has(id)) return false;
  }
  return Object.values(state.steps).every((step) => step === 0 || step === 1 || step === 2 || step === 3);
}

function place(rest: string[], id: string, gap: number): string[] {
  const cleaned = rest.filter((item) => item !== id);
  const index = Math.min(Math.max(gap, 1), cleaned.length);
  const next = [...cleaned];
  next.splice(index, 0, id);
  return next;
}

function hold(held: string[], id: string): string[] {
  return held.includes(id) ? held : [...held, id];
}

function openNextBatch(state: ReviewState, ids: string[]): ReviewState {
  if (state.queue.length > 0 || state.introduced >= ids.length) return state;
  const introduced = Math.min(state.introduced + BATCH, ids.length);
  return {
    ...state,
    introduced,
    queue: ids.slice(state.introduced, introduced),
  };
}

export function rate(state: ReviewState, ids: string[], grade: Grade): ReviewState {
  const [current, ...rest] = state.queue;
  if (!current) return state;

  const step = state.steps[current] ?? 0;
  const steps = { ...state.steps };
  let held = state.held.filter((id) => id !== current);
  let lapses = state.lapses.filter((id) => id !== current);
  let easyCount = state.easyCount;
  let queue: string[];

  if (grade === "hard") {
    steps[current] = 0;
    lapses = [...lapses, current];
    queue = rest.length === 0 ? [current] : place(rest, current, 1);
  } else if (step === 2) {
    steps[current] = 3;
    held = hold(state.held, current);
    queue = rest;
  } else if (grade === "okay") {
    if (step < 1) {
      steps[current] = 1;
      queue = rest.length === 0 ? [current] : place(rest, current, 4);
    } else {
      steps[current] = 2;
      held = hold(held, current);
      queue = rest.length === 0 ? rest : place(rest, current, 6);
    }
  } else if (state.lapses.includes(current)) {
    easyCount += 1;
    steps[current] = 2;
    held = hold(held, current);
    queue = rest.length === 0 ? rest : place(rest, current, 4);
  } else {
    easyCount += 1;
    const replay = easyCount % 3 === 0 && rest.length > 0;
    if (replay) {
      steps[current] = 2;
      held = hold(held, current);
      queue = place(rest, current, 6);
    } else {
      steps[current] = 3;
      held = hold(held, current);
      queue = rest;
    }
  }

  return openNextBatch(
    { ...state, held, queue, steps, lapses, easyCount },
    ids,
  );
}

export function isDone(state: ReviewState, total: number): boolean {
  return total > 0 && state.queue.length === 0 && state.introduced >= total;
}

export function roundProgress(state: ReviewState, ids: string[]) {
  const { start, size } = roundBounds(state.introduced);
  const round = new Set(ids.slice(start, state.introduced));
  return {
    held: state.held.filter((id) => round.has(id)).length,
    size,
  };
}
