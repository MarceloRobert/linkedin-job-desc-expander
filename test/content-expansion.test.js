const assert = require("node:assert/strict");
const test = require("node:test");
const { createPage } = require("../test-support/content-page");

test("does not expand a description before loading a saved disabled setting", async () => {
  const page = createPage({
    initialButtonEllipsis: "...",
    settings: { jobDescEnabled: false }
  });

  assert.equal(page.initialButton.clickCount, 0);
  await page.waitForSettings();
  assert.equal(page.initialButton.clickCount, 0);
  assert.equal(page.observerDisconnected, false);
});

test("clicks an existing matching button and clears its focus", async () => {
  const page = createPage({ initialButtonEllipsis: "..." });
  await page.waitForSettings();

  assert.equal(page.initialButton.clickCount, 1);
  assert.equal(page.observerDisconnected, true);
  page.runNextTimer();
  assert.equal(page.initialButton.blurCount, 1);
});

test("refreshes the existing content script without duplicating page handlers", async () => {
  const page = createPage({ initialButtonEllipsis: "..." });
  await page.waitForSettings();
  const initialListenerRegistrationCount = page.listenerRegistrationCount;
  const initialObserverCount = page.observerCount;
  const nextRouteButton = page.makeButton();
  page.replaceButtons([nextRouteButton]);

  page.reinject();

  assert.equal(nextRouteButton.clickCount, 1);
  assert.equal(page.listenerRegistrationCount, initialListenerRegistrationCount);
  assert.equal(page.observerCount, initialObserverCount);
});
