const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const popupScript = fs.readFileSync(
  path.join(__dirname, "..", "popup.js"),
  "utf8"
);

test("popup loads and saves the scroll-restore preference", async () => {
  const listeners = new Map();
  function makeToggle(name) {
    return {
      checked: true,
      disabled: false,
      addEventListener(event, callback) {
        listeners.set(`${name}:${event}`, callback);
      }
    };
  }
  const scrollToggle = makeToggle("scroll");
  const debugToggle = makeToggle("debug");
  const enabledToggle = makeToggle("enabled");
  const status = {
    textContent: "",
    classList: {
      add() {},
      remove() {},
      contains() {
        return true;
      }
    }
  };
  const elements = new Map([
    ["#restore-scroll", scrollToggle],
    ["#jobDescDebug", debugToggle],
    ["#extensionEnable", enabledToggle],
    ["#status", status]
  ]);
  let savedSettings = null;
  const browser = {
    storage: {
      local: {
        async get() {
          return { restoreScrollPosition: false };
        },
        async set(settings) {
          savedSettings = settings;
        }
      }
    }
  };

  vm.runInNewContext(popupScript, {
    browser,
    document: {
      querySelector(selector) {
        return elements.get(selector);
      }
    }
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(scrollToggle.checked, false);

  scrollToggle.checked = true;
  await listeners.get("scroll:change")();
  assert.equal(savedSettings.restoreScrollPosition, true);
  assert.equal(scrollToggle.disabled, false);
});
