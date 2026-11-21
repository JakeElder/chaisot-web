import type { ComponentProps } from "react";

import css from "./SketchLine.module.css";

export const SketchLine = ({
  className,
  size = 20,
  style,
  ...props
}: ComponentProps<"hr"> & { size?: number | string }) => (
  <div
    className={`${css["root"]} ${className ?? ""}`}
    style={{ ...style, height: size }}
  >
    <hr {...props} className={css["line"]} />
  </div>
);
