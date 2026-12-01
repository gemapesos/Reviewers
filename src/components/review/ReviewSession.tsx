"use client";

import { useEffect, useRef, useState } from "react";
import { ged0047Deck, ged0047Ids } from "@/lib/flashcards/ged0047";
import {
  isDone,
  isReviewState,
  rate,
  roundProgress,
  startSession,
  type Grade,
  type ReviewState,
} from "@/lib/flashcards/session";

const STORAGE_KEY = "ged0047-review-v2";
const LEAVE_MS = 520;
const ENTER_MS = 560;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function loadState(): ReviewState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isReviewState(parsed, ged0047Ids)) return parsed;
    }
  } catch {
    // A bad stored round starts over.
  }
  return startSession(ged0047Ids);
}

export function ReviewSession() {
  const [state, setState] = useState<ReviewState | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [phase, setPhase] = useState<"idle" | "leaving" | "entering">("idle");
  const [leaveGrade, setLeaveGrade] = useState<Grade | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setState(loadState());
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!state) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  if (!state) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-8 sm:px-8">
        <div className="aspect-[16/10] w-full max-w-3xl rounded-3xl border border-rule bg-paper-deep" />
      </main>
    );
  }

  const done = isDone(state, ged0047Ids.length);
  const current = ged0047Deck.find((item) => item.id === state.queue[0]);
  const round = roundProgress(state, ged0047Ids);

  function commit(grade: Grade) {
    setFlipped(false);
    setLeaveGrade(null);
    setState((currentState) => {
      if (!currentState) return currentState;
      return rate(currentState, ged0047Ids, grade);
    });
    setPhase("entering");
    timer.current = window.setTimeout(() => setPhase("idle"), ENTER_MS);
  }

  function answer(grade: Grade) {
    if (phase === "leaving") return;
    if (prefersReducedMotion()) {
      commit(grade);
      return;
    }
    setLeaveGrade(grade);
    setPhase("leaving");
    timer.current = window.setTimeout(() => commit(grade), LEAVE_MS);
  }

  function restart() {
    setFlipped(false);
    setLeaveGrade(null);
    setPhase("entering");
    setState(startSession(ged0047Ids));
    timer.current = window.setTimeout(() => setPhase("idle"), ENTER_MS);
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-8 sm:px-8">
      {done ? (
        <div className="review-done flex aspect-[16/10] w-full max-w-3xl flex-col items-center justify-center gap-6 rounded-3xl border border-rule bg-paper-deep px-8 text-center sm:px-12">
          <p className="font-serif text-heading text-balance text-ink">
            This set is in memory for this session.
          </p>
          <button
            type="button"
            onClick={restart}
            className="font-serif text-lead text-ink underline decoration-rule underline-offset-4"
          >
            Restart
          </button>
        </div>
      ) : (
        <div className="review-stage" data-card-id={current?.id}>
          {phase === "leaving" ? (
            <div
              className={`review-sheet ${leaveGrade ? `is-leaving-${leaveGrade}` : ""}`}
              aria-hidden="true"
            >
              <span className="font-serif text-lead text-balance text-ink">
                {current?.back}
              </span>
            </div>
          ) : (
            <div
              className={`review-flip ${flipped ? "is-flipped" : ""} ${
                phase === "entering" ? "is-entering" : ""
              }`}
            >
              <button
                type="button"
                className="review-face review-face-front"
                onClick={() => setFlipped(true)}
                aria-label="Show the answer"
                tabIndex={flipped ? -1 : 0}
                aria-hidden={flipped}
              >
                <span className="font-serif text-title text-balance text-ink">
                  {current?.front}
                </span>
              </button>
              <button
                type="button"
                className="review-face review-face-back"
                onClick={() => setFlipped(false)}
                aria-label="Show the prompt"
                tabIndex={flipped ? 0 : -1}
                aria-hidden={!flipped}
              >
                <span className="font-serif text-lead text-balance text-ink">
                  {current?.back}
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {flipped && !done ? (
        <div className={`review-grades ${phase === "leaving" ? "is-dismissing" : ""}`}>
          <button
            type="button"
            onClick={() => answer("hard")}
            className="rounded-full border border-rule px-4 py-2.5 text-ui text-ink"
          >
            Hard
          </button>
          <button
            type="button"
            onClick={() => answer("okay")}
            className="rounded-full border border-rule px-4 py-2.5 text-ui text-ink"
          >
            Okay
          </button>
          <button
            type="button"
            onClick={() => answer("easy")}
            className="rounded-full border border-ink bg-ink px-4 py-2.5 text-ui text-paper"
          >
            Easy
          </button>
        </div>
      ) : null}

      <p className="mt-4 text-caption text-ink-faint" aria-live="polite">
        {round.held} of {round.size}
        <span className="px-2" aria-hidden="true">
          ·
        </span>
        {state.held.length} of {ged0047Ids.length} held
      </p>
    </main>
  );
}
