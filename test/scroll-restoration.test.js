const assert = require("node:assert/strict");
const test = require("node:test");
const { createPage } = require("../test-support/content-page");

test("clicks a matching button inserted later and restores this page's scroll", async () => {
  const page = createPage();
  await page.waitForSettings();
  page.workspace.scrollLeft = 12;
  page.workspace.scrollTop = 640;
  page.listeners.get("blur")();
  page.listeners.get("focus")();

  page.runNextTimer();
  page.workspace.scrollLeft = 0;
  page.workspace.scrollTop = 0;
  const unrelatedButton = page.makeButton("…", " other");
  page.addButton(unrelatedButton);
  assert.equal(unrelatedButton.clickCount, 0);

  const button = page.makeButton();
  page.addButton(button);
  assert.equal(button.clickCount, 1);
  assert.equal(page.observerDisconnected, true);

  page.runNextTimer();
  assert.equal(button.blurCount, 1);
  assert.deepEqual(page.restoredPosition, { x: 12, y: 640 });
});

test("does not restore scroll when the setting is disabled", async () => {
  const page = createPage();
  await page.waitForSettings();
  page.workspace.scrollLeft = 12;
  page.workspace.scrollTop = 640;
  page.listeners.get("blur")();
  page.setRestoreScrollEnabled(false);
  page.listeners.get("focus")();

  page.runNextTimer();
  page.workspace.scrollLeft = 0;
  page.workspace.scrollTop = 0;
  const button = page.makeButton();
  page.addButton(button);
  page.runNextTimer();

  assert.equal(button.clickCount, 1);
  assert.deepEqual(page.restoredPosition, { x: 0, y: 0 });
});

test("keeps scroll positions independent between page instances", async () => {
  const firstPage = createPage();
  const secondPage = createPage();
  await Promise.all([firstPage.waitForSettings(), secondPage.waitForSettings()]);

  firstPage.workspace.scrollLeft = 5;
  firstPage.workspace.scrollTop = 300;
  firstPage.listeners.get("blur")();
  firstPage.listeners.get("focus")();
  firstPage.runNextTimer();

  secondPage.workspace.scrollLeft = 18;
  secondPage.workspace.scrollTop = 900;
  secondPage.listeners.get("blur")();
  secondPage.listeners.get("focus")();
  secondPage.runNextTimer();

  const firstButton = firstPage.makeButton();
  const secondButton = secondPage.makeButton("...");
  firstPage.addButton(firstButton);
  secondPage.addButton(secondButton);
  firstPage.runNextTimer();
  secondPage.runNextTimer();

  assert.deepEqual(firstPage.restoredPosition, { x: 5, y: 300 });
  assert.deepEqual(secondPage.restoredPosition, { x: 18, y: 900 });
});
