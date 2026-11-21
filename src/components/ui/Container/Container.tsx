"use client";

import React from "react";

import css from "./Container.module.css";

/*
 * Root
 */

type RootProps = {
  children?: React.ReactNode;
};

export const Root = ({ children }: RootProps) => {
  return <div className={css["root"]}>{children}</div>;
};
