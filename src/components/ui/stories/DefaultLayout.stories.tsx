import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ChangeEvent, useEffect, useState } from "react";

import logoUrl from "../../../assets/logo/variants/triple-light-grain.svg?url";
import { type Locale, messages } from "../../../lib/i18n/messages";
import { I18nProvider } from "../../I18nProvider";
import { Page, VideoLoop } from "..";
import type {
  ClientVerificationState,
  CollectorState,
  ServerFormError,
} from "../EmailCollector";
import * as EmailCollector from "../EmailCollector";
import { Counter } from "../HitCounter";
import { LanguageSelector } from "../LanguageSelector";

const noop = () => {};
const noopAsync = async () => {};
const field = (
  name: string,
  value: string,
  onChange: (value: string | ChangeEvent<HTMLInputElement>) => void = noop,
) => ({
  name,
  value,
  onChange,
  onBlur: noop,
  ref: noop,
});

type DefaultLayoutProps = {
  locale: Locale;
  state: CollectorState;
  verificationState: ClientVerificationState;
  emailValue: string;
  codeValue: string;
  emailInvalid?: boolean;
  emailServer?: ServerFormError;
  codeInvalid?: boolean;
  codeServer?: ServerFormError;
  resendInSeconds?: number;
  resending?: boolean;
  loading?: boolean;
};

const DefaultLayout = ({
  locale,
  state,
  verificationState,
  emailValue,
  codeValue,
  emailInvalid,
  emailServer,
  codeInvalid,
  codeServer,
  resendInSeconds,
  resending,
  loading,
}: DefaultLayoutProps) => {
  const [draftEmail, setDraftEmail] = useState(emailValue);
  const [debugBoxCount, setDebugBoxCount] = useState(0);
  const [counter, setCounter] = useState(12345);
  useEffect(() => setDraftEmail(emailValue), [emailValue]);
  useEffect(() => {
    const timer = setInterval(() => {
      setCounter(
        (current) => current + Math.floor(Math.random() * 500_000) + 1,
      );
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const addDebugBox = () => setDebugBoxCount((count) => count + 1);

  return (
    <I18nProvider
      key={locale}
      locale={locale}
      resources={{ en: messages.en, [locale]: messages[locale] }}
    >
      <Page.Root>
        <Page.Header />
        <Page.Body>
          <VideoLoop src="/videos/loop.mp4" />
          <Page.Content>
            <img
              src={logoUrl}
              alt="chaisot"
              role="button"
              tabIndex={0}
              style={{ cursor: "pointer" }}
              onClick={addDebugBox}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  addDebugBox();
                }
              }}
            />
            <Page.EmailCollector>
              <EmailCollector.Root>
                <EmailCollector.Content
                  state={state}
                  address={draftEmail}
                  emailField={field("email", draftEmail, (next) =>
                    setDraftEmail(
                      typeof next === "string" ? next : next.target.value,
                    ),
                  )}
                  codeField={field("code", codeValue)}
                  emailInvalid={emailInvalid}
                  emailServer={emailServer}
                  codeInvalid={codeInvalid}
                  codeServer={codeServer}
                  verificationState={verificationState}
                  resendInSeconds={resendInSeconds}
                  resending={resending}
                  onSubmit={noop}
                  onVerify={noop}
                  onRequestCode={noopAsync}
                  onEmailErrorClose={noop}
                  onVerificationErrorClose={noop}
                  loading={loading}
                />
              </EmailCollector.Root>
            </Page.EmailCollector>
            <Page.Hr />
            <Page.LanguageSelector>
              <LanguageSelector defaultLanguage={locale} onSelect={noop} />
            </Page.LanguageSelector>
            <Page.Hr />
            <Page.HitCounter>
              <Counter value={counter} />
            </Page.HitCounter>
            {Array.from({ length: debugBoxCount }, (_, index) => (
              <div
                key={index}
                data-testid="debug-box"
                style={{
                  boxSizing: "border-box",
                  flexShrink: 0,
                  width: "100%",
                  height: 40,
                  border: "1px solid var(--overlay1)",
                }}
              />
            ))}
          </Page.Content>
        </Page.Body>
        <Page.Footer />
      </Page.Root>
    </I18nProvider>
  );
};

const meta = {
  title: "Layouts/DefaultLayout",
  component: DefaultLayout,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    locale: "en",
    state: "idle",
    verificationState: "idle",
    emailValue: "",
    codeValue: "",
    resendInSeconds: 60,
    resending: false,
    loading: false,
  },
  argTypes: {
    locale: {
      control: "select",
      options: ["en", "th"],
    },
    state: {
      control: "select",
      options: ["idle", "submitted", "sending", "sent", "delivered", "failed"],
    },
    verificationState: {
      control: "select",
      options: ["idle", "checking", "incorrect", "valid", "locked"],
    },
    resendInSeconds: {
      control: { type: "number", min: 0, max: 60, step: 1 },
    },
    emailServer: { table: { disable: true } },
    codeServer: { table: { disable: true } },
  },
} satisfies Meta<typeof DefaultLayout>;

type Story = StoryObj<typeof DefaultLayout>;

export const Loading: Story = {
  args: {
    loading: true,
  },
};

export const Idle: Story = {};

export const Error: Story = {
  args: {
    state: "failed",
    emailValue: "name@example.com",
    emailServer: { type: "delivery" },
  },
};

export const Sending: Story = {
  args: {
    state: "sending",
    emailValue: "name@example.com",
  },
};

export const Sent: Story = {
  args: {
    state: "sent",
    emailValue: "name@example.com",
  },
};

export const Delivered: Story = {
  args: {
    state: "delivered",
    emailValue: "name@example.com",
    resendInSeconds: 45,
  },
};

export const Resending: Story = {
  args: {
    state: "delivered",
    emailValue: "name@example.com",
    resending: true,
  },
};

export const Checking: Story = {
  args: {
    state: "sent",
    verificationState: "checking",
    emailValue: "name@example.com",
    codeValue: "123456",
  },
};

export const Success: Story = {
  args: {
    state: "delivered",
    verificationState: "valid",
    emailValue: "name@example.com",
    codeValue: "123456",
  },
};

export default meta;
