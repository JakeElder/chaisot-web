"use client";

import {
  animated,
  easings,
  useReducedMotion,
  useSpring,
  useSpringValue,
} from "@react-spring/web";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import css from "./HitCounter.module.css";

export const formatCounter = (value: number): string =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const COUNTER_TRANSITION_MS = 2500;

const COUNTER_TRANSITION_CONFIG = {
  duration: COUNTER_TRANSITION_MS,
  easing: easings.easeInOutSine,
};

/** Each digit box is a padlock wheel with three descending 9-0 cycles. Positions
 * only decrease, so one numeric step scrolls one adjacent row, including 9 to 0. */
export const COUNTER_REEL_DIGITS_PER_CYCLE = 10;
export const COUNTER_REEL_CYCLES = 3;
export const COUNTER_REEL_ROWS =
  COUNTER_REEL_CYCLES * COUNTER_REEL_DIGITS_PER_CYCLE;
export const COUNTER_REEL_DIGITS = "9876543210".repeat(COUNTER_REEL_CYCLES);

/** Must match --counter-digit-row, including the digit box's vertical padding. */
export const COUNTER_REEL_ROW_HEIGHT = 24;

/** Rests in the middle cycle, leaving a full cycle of lower-row headroom before
 * rebase. Row digits descend, hence 10 + (9 - digit). */
export const initialReelPosition = (digit: number): number =>
  COUNTER_REEL_DIGITS_PER_CYCLE + (COUNTER_REEL_DIGITS_PER_CYCLE - 1 - digit);

/** Shifts a bottom-cycle position up by whole cycles. Repeated digits make this
 * invisible while keeping positions bounded as the wheel advances downward. */
export const rebaseReelPosition = (position: number): number => {
  let rebased = position;
  while (rebased < COUNTER_REEL_DIGITS_PER_CYCLE) {
    rebased += COUNTER_REEL_DIGITS_PER_CYCLE;
  }
  return rebased;
};

const reelRowDigit = (row: number): number =>
  (((COUNTER_REEL_DIGITS_PER_CYCLE - 1 - row) % COUNTER_REEL_DIGITS_PER_CYCLE) +
    COUNTER_REEL_DIGITS_PER_CYCLE) %
  COUNTER_REEL_DIGITS_PER_CYCLE;

/** Finds the nearest preceding row showing `digit`, so each numeric step advances
 * one physical row. Call after rebase; unchanged digits would lap a full cycle. */
export const forwardReelTarget = (position: number, digit: number): number => {
  const nextRow = Math.ceil(position) - 1;
  const step =
    (((digit - reelRowDigit(nextRow)) % COUNTER_REEL_DIGITS_PER_CYCLE) +
      COUNTER_REEL_DIGITS_PER_CYCLE) %
    COUNTER_REEL_DIGITS_PER_CYCLE;
  return nextRow - step;
};

/** Shared by SSR and the client spring; decreasing positions move the strip down. */
export const reelTransform = (position: number): string =>
  `translateY(${position * -COUNTER_REEL_ROW_HEIGHT}px)`;

const useCounterFade = (animate: boolean, immediate: boolean) => {
  const { opacity } = useSpring({
    from: { opacity: animate ? 0 : 1 },
    to: { opacity: 1 },
    config: COUNTER_TRANSITION_CONFIG,
    immediate: immediate || !animate,
  });
  return opacity;
};

const CounterDigit = ({
  character,
  immediate,
}: {
  character: string;
  immediate: boolean;
}) => {
  const digit = Number(character);
  const reel = useSpringValue(initialReelPosition(digit));
  const displayed = useRef(digit);

  useEffect(() => {
    if (displayed.current === digit) {
      return;
    }
    displayed.current = digit;
    const current = reel.get();
    const rebased = rebaseReelPosition(current);
    if (rebased !== current) {
      reel.set(rebased);
    }
    reel.start({
      to: forwardReelTarget(rebased, digit),
      config: COUNTER_TRANSITION_CONFIG,
      immediate,
    });
  }, [digit, immediate, reel]);

  return (
    <span className={css["counter-number"]}>
      <span className={css["counter-digit-sizer"]}>{character}</span>
      <animated.span
        className={css["counter-reel"]}
        style={{ transform: reel.to(reelTransform) }}
      >
        {Array.from(COUNTER_REEL_DIGITS, (row, index) => (
          <span className={css["counter-reel-digit"]} key={index}>
            {row}
          </span>
        ))}
      </animated.span>
    </span>
  );
};

const CounterComma = ({
  animateMount,
  immediate,
}: {
  animateMount: boolean;
  immediate: boolean;
}) => {
  const opacity = useCounterFade(animateMount, immediate);
  return (
    <animated.span className={css["counter-comma"]} style={{ opacity }}>
      ,
    </animated.span>
  );
};

export const isSpawningCounterElement = (
  previousCharacters: string[],
  index: number,
  character: string,
): boolean =>
  index >= previousCharacters.length ||
  (previousCharacters[index] === ",") !== (character === ",");

const CounterDigits = ({
  value,
  immediate,
}: {
  value: number;
  immediate: boolean;
}) => {
  const characters = Array.from(formatCounter(value));
  const previous = useRef(characters);
  useEffect(() => {
    previous.current = characters;
  });

  return (
    <>
      {characters.map((character, index) => {
        const animateMount = isSpawningCounterElement(
          previous.current,
          index,
          character,
        );
        return character === "," ? (
          <CounterComma
            animateMount={animateMount}
            immediate={immediate}
            key={index}
          />
        ) : (
          <CounterDigit
            character={character}
            immediate={immediate}
            key={index}
          />
        );
      })}
    </>
  );
};

export const Counter = ({ value }: { value: number }) => {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();

  return (
    <span className={css["counter-container"]}>
      <span className={css["counter-icon"]} aria-hidden="true" />
      <code
        className={css["counter"]}
        aria-label={t("hit-counter.label")}
        aria-live="polite"
        aria-atomic="true"
      >
        <span className={css["counter-value"]}>{formatCounter(value)}</span>
        <span aria-hidden="true" className={css["counter-row"]}>
          <CounterDigits value={value} immediate={reducedMotion ?? false} />
        </span>
      </code>
      <span className={css["counter-label"]}>{t("hit-counter.label")}</span>
    </span>
  );
};
