import logoUrl from "../assets/logo/variants/triple-light-grain.svg?url";
import { LocaleSelector } from "../components/client/LocaleSelector";
import { EmailCollector } from "../components/server/EmailCollector";
import { HitCounter } from "../components/server/HitCounter";
import { Page, VideoLoop } from "../components/ui";
import { config } from "../lib/config";
import { getLocale } from "../lib/i18n/request";

/** Dynamic rendering streams the shell before email hydration resolves. */
export const getConfig = () => ({ render: "dynamic" as const });

export default async function HomePage() {
  const locale = getLocale();

  return (
    <Page.Root>
      <Page.Header />
      <Page.Body>
        <VideoLoop src="/videos/loop.mp4" />
        <Page.Content>
          <img src={logoUrl} alt="chaisot" />
          <Page.EmailCollector>
            <EmailCollector
              capApiEndpoint={
                config.CAP_SECRET ? config.CAP_API_ENDPOINT : undefined
              }
            />
          </Page.EmailCollector>
          <Page.Hr />
          <Page.LanguageSelector>
            <LocaleSelector locale={locale} />
          </Page.LanguageSelector>
          <Page.Hr />
          <Page.HitCounter>
            <HitCounter />
          </Page.HitCounter>
        </Page.Content>
      </Page.Body>
      <Page.Footer />
    </Page.Root>
  );
}
