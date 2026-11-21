"use client";

import React from "react";

import { type BackgroundAsset, backgroundAssets } from "./backgrounds";
import css from "./BgLab.module.css";

type SeamScores = {
  horizontal: number;
  vertical: number;
};

/*
 * measureSeams
 *
 * Mean absolute pixel difference between opposite edges, 0-255. Low scores
 * on both axes indicate the image can tile without a visible seam.
 */

const measureSeams = (image: HTMLImageElement): SeamScores => {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { horizontal: 255, vertical: 255 };
  }
  ctx.drawImage(image, 0, 0);

  const { width, height } = canvas;
  const left = ctx.getImageData(0, 0, 1, height).data;
  const right = ctx.getImageData(width - 1, 0, 1, height).data;
  const top = ctx.getImageData(0, 0, width, 1).data;
  const bottom = ctx.getImageData(0, height - 1, width, 1).data;

  const diff = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
    let sum = 0;
    for (let i = 0; i < a.length; i += 4) {
      sum +=
        (Math.abs(a[i] - b[i]) +
          Math.abs(a[i + 1] - b[i + 1]) +
          Math.abs(a[i + 2] - b[i + 2])) /
        3;
    }
    return sum / (a.length / 4);
  };

  return { horizontal: diff(left, right), vertical: diff(top, bottom) };
};

/*
 * Specimen
 */

type SpecimenProps = {
  asset: BackgroundAsset;
};

const Specimen = ({ asset }: SpecimenProps) => {
  const [seams, setSeams] = React.useState<SeamScores | null>(null);

  React.useEffect(() => {
    const image = new Image();
    image.onload = () => setSeams(measureSeams(image));
    image.src = asset.src;
  }, [asset.src]);

  const tileable = seams !== null && seams.horizontal < 8 && seams.vertical < 8;

  return (
    <figure className={css["specimen"]}>
      <div className={css["previews"]}>
        <div className={css["preview"]}>
          <img className={css["original"]} src={asset.src} alt={asset.name} />
          <figcaption className={css["caption"]}>original</figcaption>
        </div>
        <div className={css["preview"]}>
          <div
            className={css["tiled"]}
            style={{ backgroundImage: `url(${asset.src})` }}
            role="img"
            aria-label={`${asset.name} tiled 3 by 3`}
          />
          <figcaption className={css["caption"]}>tiled 3x3</figcaption>
        </div>
      </div>
      <div className={css["meta"]}>
        <code className={css["name"]}>{asset.name}</code>
        <span className={css["dims"]}>
          {asset.width}x{asset.height}
        </span>
        {seams ? (
          <span className={css["scores"]}>
            h-seam {seams.horizontal.toFixed(1)} / v-seam{" "}
            {seams.vertical.toFixed(1)}
            <span
              className={tileable ? css["verdict-pass"] : css["verdict-fail"]}
            >
              {tileable ? "tileable" : "seam visible"}
            </span>
          </span>
        ) : (
          <span className={css["scores"]}>measuring...</span>
        )}
      </div>
    </figure>
  );
};

/*
 * Root
 */

export const Root = () => {
  return (
    <div className={css["root"]}>
      <header className={css["header"]}>
        <h1>Background tileability lab</h1>
        <p>
          {backgroundAssets.length} assets. Seam scores are the mean absolute
          pixel difference (0-255) between opposite edges; both under 8 reads as
          tileable.
        </p>
      </header>
      <section className={css["gallery"]} aria-label="Background assets">
        {backgroundAssets.map((asset) => (
          <Specimen asset={asset} key={asset.name} />
        ))}
      </section>
    </div>
  );
};
