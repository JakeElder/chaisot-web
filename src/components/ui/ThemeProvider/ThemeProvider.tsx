import type { ReactNode } from "react";

import css from "./ThemeProvider.module.css";

type Props = {
  children: ReactNode;
};

const ThemeProvider = ({ children }: Props) => {
  return <div className={css["root"]}>{children}</div>;
};

export default ThemeProvider;
