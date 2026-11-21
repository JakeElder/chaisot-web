"use client";

import { useCounter } from "../../lib/use-counter";
import { Counter } from "../ui/HitCounter";

export const HitCounter = ({ initialCounter }: { initialCounter: number }) => {
  const value = useCounter(initialCounter);
  return <Counter value={value} />;
};
