import { Counter } from "../../lib/counter";
import { HitCounter as ClientHitCounter } from "../client/HitCounter";

export const HitCounter = async () => {
  const initialCounter = await Counter.get();
  return <ClientHitCounter initialCounter={initialCounter} />;
};
