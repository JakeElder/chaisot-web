import css from "./ChaisotSign.module.css";

export const ChaisotSign = () => {
  return (
    <span className={css["root"]} role="img" aria-label="chaisot">
      <span className={css["logo"]} aria-hidden="true" />
      <span className={css["wordmark"]} aria-hidden="true" />
    </span>
  );
};
