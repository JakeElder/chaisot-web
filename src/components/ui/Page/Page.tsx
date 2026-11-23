"use client";

import React from "react";

import { ChaisotSign } from "../ChaisotSign";
import css from "./Page.module.css";

/*
 * Root
 */

type RootProps = {
  children?: React.ReactNode;
};

export const Root = ({ children }: RootProps) => {
  return <div className={css["root"]}>{children}</div>;
};

/*
 * Header
 */

type HeaderProps = {
  children?: React.ReactNode;
};

export const Header = ({ children }: HeaderProps) => {
  return (
    <header className={css["header"]}>
      {children}
      <span className={css["tear"]} aria-hidden="true">
        <span className={css["tear-background"]} />
      </span>
    </header>
  );
};

/*
 * Body
 */

type BodyProps = {
  children?: React.ReactNode;
};

export const Body = ({ children }: BodyProps) => {
  return <main className={css["body"]}>{children}</main>;
};

/*
 * Content
 */

export const Content = ({ children }: RootProps) => {
  return <div className={css["content"]}>{children}</div>;
};

/*
 * Email collector
 */

export const EmailCollector = ({ children }: RootProps) => {
  return <div className={css["email-collector"]}>{children}</div>;
};

/*
 * Horizontal rule
 */

export const Hr = () => {
  return (
    <div className={css["hr"]}>
      <hr className={css["hr-line"]} />
    </div>
  );
};

/*
 * Language selector
 */

export const LanguageSelector = ({ children }: RootProps) => {
  return <div className={css["language-selector"]}>{children}</div>;
};

/*
 * Hit counter
 */

export const HitCounter = ({ children }: RootProps) => {
  return <div className={css["hit-counter"]}>{children}</div>;
};

/*
 * Footer
 */

type FooterProps = {
  children?: React.ReactNode;
};

export const Footer = ({ children }: FooterProps) => {
  return (
    <footer className={css["footer"]}>
      {children}
      <ChaisotSign />
      <span className={css["tear"]} aria-hidden="true">
        <span className={css["tear-background"]} />
      </span>
    </footer>
  );
};
