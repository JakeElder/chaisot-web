import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";

import { Counter } from "./HitCounter";

const TickingCounter = () => {
  const [value, setValue] = useState(1245132);

  useEffect(() => {
    const timer = setInterval(
      () =>
        setValue((count) => count + Math.floor(Math.random() * 500_000) + 1),
      5000,
    );
    return () => clearInterval(timer);
  }, []);

  return <Counter value={value} />;
};

/** Crosses 999,999 to 1,000,000 with 300ms updates interrupting 2,500ms scrolls,
 * exercising wheel rollover and new digit/comma mounts. */
const RolloverCounter = () => {
  const [value, setValue] = useState(999_993);

  useEffect(() => {
    const timer = setInterval(() => setValue((count) => count + 7), 300);
    return () => clearInterval(timer);
  }, []);

  return <Counter value={value} />;
};

/** Story-only controls trigger individual reviewed transitions on demand. */
const ControlledCounter = () => {
  const [value, setValue] = useState(1_245_132);

  const rollover = () => {
    setValue((count) => Math.floor(count / 10) * 10 + 9);
    setTimeout(() => setValue((count) => count + 1), 600);
  };
  const mountBoundary = () => {
    setValue(999_999);
    setTimeout(() => setValue(1_000_000), 800);
  };
  const rapidUpdates = () => {
    for (let i = 1; i <= 6; i++) {
      setTimeout(() => setValue((count) => count + 1), i * 120);
    }
  };
  // One state update per click creates a large jump, not many small increments.
  const jump = (amount: number) => () => setValue((count) => count + amount);

  return (
    <div>
      <Counter value={value} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <button type="button" onClick={() => setValue((count) => count + 1)}>
          increment +1
        </button>
        <button type="button" onClick={jump(1_000)}>
          +1,000
        </button>
        <button type="button" onClick={jump(10_000)}>
          +10,000
        </button>
        <button type="button" onClick={jump(1_000_000)}>
          +1,000,000
        </button>
        <button type="button" onClick={jump(10_000_000)}>
          +10,000,000
        </button>
        <button type="button" onClick={rollover}>
          9 -&gt; 0 rollover
        </button>
        <button type="button" onClick={mountBoundary}>
          999,999 -&gt; 1,000,000
        </button>
        <button type="button" onClick={rapidUpdates}>
          rapid updates
        </button>
        <button type="button" onClick={() => setValue(0)}>
          Reset to 0
        </button>
      </div>
    </div>
  );
};

const meta: Meta<typeof Counter> = {
  title: "Components/HitCounter",
  component: Counter,
};

type Story = StoryObj<typeof Counter>;

export const CounterTicker: Story = {
  render: () => <TickingCounter />,
};

export const CounterRollover: Story = {
  render: () => <RolloverCounter />,
};

export const CounterControls: Story = {
  render: () => <ControlledCounter />,
};

export default meta;
