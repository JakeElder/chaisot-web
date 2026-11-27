import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ChangeEvent, type SubmitEvent, useEffect, useState } from "react";

import logoUrl from "../../../assets/logo/variants/triple-light-grain@2x.png?url";
import videoUrl from "../../../assets/videos/loop.mp4?url&no-inline";
import { localeOptions } from "../../../lib/i18n/locale-options";
import { type Locale, messages } from "../../../lib/i18n/messages";
import { I18nProvider } from "../../I18nProvider";
import { Page, VideoLoop } from "..";
import type {
  ClientVerificationState,
  CollectorState,
  ServerFormError,
} from "../EmailCollector";
import * as EmailCollector from "../EmailCollector";
import { LanguageSelector } from "../LanguageSelector";

const noop = () => {};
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
  verifiedCount?: number;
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
  verifiedCount,
  emailInvalid,
  emailServer,
  codeInvalid,
  codeServer,
  resendInSeconds,
  resending,
  loading,
}: DefaultLayoutProps) => {
  const [draftEmail, setDraftEmail] = useState(emailValue);
  const [draftCode, setDraftCode] = useState(codeValue);
  const [draftState, setDraftState] = useState(state);
  const [draftVerificationState, setDraftVerificationState] =
    useState(verificationState);
  const [draftResending, setDraftResending] = useState(resending);
  const [debugBoxCount, setDebugBoxCount] = useState(0);
  useEffect(() => setDraftEmail(emailValue), [emailValue]);
  useEffect(() => setDraftCode(codeValue), [codeValue]);
  useEffect(() => setDraftState(state), [state]);
  useEffect(
    () => setDraftVerificationState(verificationState),
    [verificationState],
  );
  useEffect(() => setDraftResending(resending), [resending]);

  const submitEmail = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDraftState("sending");
    setDraftVerificationState("idle");
  };
  const verifyEmail = (event?: SubmitEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setDraftVerificationState("checking");
  };
  const requestCode = () => {
    setDraftResending(true);
    return Promise.resolve();
  };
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
          <VideoLoop src={videoUrl} />
          <Page.Content>
            <img
              src={logoUrl}
              alt="chaisot"
              width={640}
              height={606}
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
                  state={draftState}
                  address={draftEmail}
                  emailField={field("email", draftEmail, (next) =>
                    setDraftEmail(
                      typeof next === "string" ? next : next.target.value,
                    ),
                  )}
                  codeField={field("code", draftCode, (next) =>
                    setDraftCode(
                      typeof next === "string" ? next : next.target.value,
                    ),
                  )}
                  emailInvalid={emailInvalid}
                  emailServer={emailServer}
                  codeInvalid={codeInvalid}
                  codeServer={codeServer}
                  verificationState={draftVerificationState}
                  verifiedCount={verifiedCount}
                  resendInSeconds={resendInSeconds}
                  resending={draftResending}
                  onSubmit={submitEmail}
                  onVerify={verifyEmail}
                  onRequestCode={requestCode}
                  onEmailErrorClose={noop}
                  onVerificationErrorClose={noop}
                  loading={loading}
                />
              </EmailCollector.Root>
            </Page.EmailCollector>
            <Page.Hr />
            <Page.LanguageSelector>
              <LanguageSelector locale={locale} options={localeOptions} />
            </Page.LanguageSelector>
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
    verifiedCount: 128,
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

export const ResendReady: Story = {
  args: {
    state: "delivered",
    emailValue: "name@example.com",
    resendInSeconds: 0,
  },
};

export const Resending: Story = {
  args: {
    state: "delivered",
    emailValue: "name@example.com",
    resendInSeconds: 0,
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

export const Incorrect: Story = {
  args: {
    state: "sent",
    verificationState: "incorrect",
    emailValue: "name@example.com",
    codeValue: "123456",
    resendInSeconds: 20,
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

export const Locked: Story = {
  args: {
    state: "delivered",
    verificationState: "locked",
    emailValue: "name@example.com",
    codeValue: "123456",
    resendInSeconds: 0,
  },
};

export const InvalidEmail: Story = {
  args: {
    emailValue: "not-an-email",
    emailInvalid: true,
  },
};

export const SubmissionFailed: Story = {
  args: {
    state: "failed",
    emailValue: "name@example.com",
    emailServer: { type: "429" },
  },
};

export const InvalidCode: Story = {
  args: {
    state: "sent",
    emailValue: "name@example.com",
    codeValue: "123",
    codeInvalid: true,
  },
};

export const VerificationFailed: Story = {
  args: {
    state: "sent",
    emailValue: "name@example.com",
    codeValue: "123456",
    codeServer: { type: "network" },
  },
};

export default meta;
