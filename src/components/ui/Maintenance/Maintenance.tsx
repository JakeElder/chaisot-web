import css from "./Maintenance.module.css";

export const Maintenance = () => (
  <main className={css["root"]} data-testid="maintenance">
    <div className={css["lockup"]} role="img" aria-label="Chaisot">
      <span className={css["logo"]} aria-hidden="true" />
      <span className={css["wordmark"]} aria-hidden="true" />
    </div>
  </main>
);
