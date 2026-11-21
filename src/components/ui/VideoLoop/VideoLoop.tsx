"use client";

import css from "./VideoLoop.module.css";

export const VideoLoop = ({ src }: { src: string }) => (
  <div className={css["root"]} aria-hidden="true">
    <video
      className={css["video"]}
      src={src}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="auto"
      tabIndex={-1}
    />
    <div className={css["overlay"]} />
  </div>
);
