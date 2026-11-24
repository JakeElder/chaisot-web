import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import MaintenancePage from "../src/pages/maintenance";

describe("MaintenancePage", () => {
  test("renders the maintenance template", () => {
    const html = renderToStaticMarkup(<MaintenancePage />);
    expect(html).toContain('data-testid="maintenance"');
    expect(html).toContain('aria-label="Chaisot"');
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2);
  });
});
