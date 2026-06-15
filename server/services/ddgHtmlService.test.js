import test from "node:test";
import assert from "node:assert/strict";

import { searchDuckDuckGoHtml } from "./ddgHtmlService.js";

test("searchDuckDuckGoHtml returns array for a basic query", async () => {
  const items = await searchDuckDuckGoHtml("react tutorial", { maxResults: 5 });
  assert.ok(Array.isArray(items));
});

