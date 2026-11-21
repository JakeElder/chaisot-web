"use client";

import { useState } from "react";

import { logoVariants } from "../../../assets/logo/variants";
import css from "./LogoLab.module.css";

/*
 * Preview toggle
 */

type PreviewMode = "light" | "frosted";

/*
 * Gallery
 */

export const LogoLab = () => {
  const [previewMode, setPreviewMode] = useState<PreviewMode>("light");
  const rootClass =
    previewMode === "frosted"
      ? `${css["root"]} ${css["root-frosted"]}`
      : css["root"];

  return (
    <main className={rootClass}>
      <header className={css["intro"]}>
        <div className={css["intro-header"]}>
          <div className={css["heading"]}>
            <span className={css["eyebrow"]}>Logo lab</span>
            <h1 className={css["title"]}>Charcoal mark traces</h1>
          </div>
          <div
            className={css["preview-toggle"]}
            role="group"
            aria-label="Preview mode"
          >
            {(["light", "frosted"] as const).map((mode) => (
              <button
                className={`${css["preview-button"]} ${
                  previewMode === mode ? css["preview-button-active"] : ""
                }`}
                type="button"
                aria-pressed={previewMode === mode}
                onClick={() => setPreviewMode(mode)}
                key={mode}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
        <p className={css["description"]}>
          {logoVariants.length} vector studies of the hand-drawn charcoal mark,
          comparing threshold, texture, curve, outline, and layered treatments.
        </p>
      </header>

      <section className={css["gallery"]} aria-label="Logo trace variants">
        <div className={css["grid"]}>
          {logoVariants.map((variant) => (
            <figure className={css["specimen"]} key={variant.id}>
              <div
                className={css["artwork"]}
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: variant.svg }}
              />
              <figcaption className={css["caption"]}>
                <code className={css["name"]}>
                  #{variant.id} {variant.name}
                </code>
                <span className={css["technique"]}>{variant.label}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
};
