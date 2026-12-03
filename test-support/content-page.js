const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const contentScript = fs.readFileSync(
  path.join(__dirname, "..", "content.js"),
  "utf8"
);

function createPage({ initialButtonEllipsis, settings = {} } = {}) {
  const listeners = new Map();
  let listenerRegistrationCount = 0;
  const storageListeners = [];
  const timers = [];
  const buttons = [];
  const workspace = { scrollLeft: 0, scrollTop: 0 };
  let observerCallback;
  let observerCount = 0;
  let observerDisconnected = false;
  let windowRestoredPosition = null;

  class MockHTMLElement {
    constructor(tagName = "DIV") {
      this.tagName = tagName;
      this.children = [];
      this.textContent = "";
      this.blurCount = 0;
    }

    blur() {
      this.blurCount += 1;
      document.activeElement = document.body;
    }

    querySelectorAll(selector) {
      assert.equal(selector, "span");
      return this.descendantSpans ?? [];
    }
  }

  const body = new MockHTMLElement("BODY");
  const documentElement = new MockHTMLElement("HTML");
  const document = {
    body,
    documentElement,
    activeElement: body,
    querySelector(selector) {
      assert.equal(selector, "#workspace");
      return workspace;
    },
    querySelectorAll(selector) {
      assert.equal(selector, "button");
      return buttons;
    }
  };

  const window = {
    scrollX: 0,
    scrollY: 0,
    addEventListener(event, callback) {
      listenerRegistrationCount += 1;
      listeners.set(event, callback);
    },
    setTimeout(callback) {
      timers.push(callback);
      return timers.length;
    },
    scrollTo(x, y) {
      windowRestoredPosition = { x, y };
      this.scrollX = x;
      this.scrollY = y;
    }
  };

  class MockMutationObserver {
    constructor(callback) {
      observerCount += 1;
      observerCallback = callback;
    }

    observe() {}

    disconnect() {
      observerDisconnected = true;
    }
  }

  const browser = {
    storage: {
      local: {
        async get() {
          return settings;
        }
      },
      onChanged: {
        addListener(callback) {
          storageListeners.push(callback);
        }
      }
    }
  };

  const executionContext = {
    browser,
    document,
    location: { href: "https://www.linkedin.com/jobs/view/123/" },
    window,
    HTMLElement: MockHTMLElement,
    MutationObserver: MockMutationObserver
  };

  function makeButton(ellipsis = "…", moreText = " mais") {
    const ellipsisSpan = new MockHTMLElement("SPAN");
    ellipsisSpan.textContent = ellipsis;
    const moreSpan = new MockHTMLElement("SPAN");
    moreSpan.textContent = moreText;
    const labelSpan = new MockHTMLElement("SPAN");
    labelSpan.children = [ellipsisSpan, moreSpan];
    const outerSpan = new MockHTMLElement("SPAN");
    outerSpan.children = [labelSpan];
    const button = new MockHTMLElement("BUTTON");
    button.descendantSpans = [outerSpan, labelSpan, ellipsisSpan, moreSpan];
    button.dataset = {};
    button.matches = (selector) =>
      selector === 'button[data-testid="expandable-text-button"]' &&
      button.dataset.testid === "expandable-text-button";
    button.closest = (selector) =>
      selector === '[data-testid="expandable-text-box"]'
        ? { dataset: { testid: "expandable-text-box" } }
        : null;
    if (ellipsis === "…" && moreText.trim() === "mais") {
      button.dataset.testid = "expandable-text-button";
    }
    button.clickCount = 0;
    button.click = () => {
      button.clickCount += 1;
      document.activeElement = button;
    };
    return button;
  }

  const initialButton =
    initialButtonEllipsis === undefined ? null : makeButton(initialButtonEllipsis);
  if (initialButton) {
    buttons.push(initialButton);
  }

  vm.runInNewContext(contentScript, executionContext);

  function runNextTimer() {
    const callback = timers.shift();
    assert.ok(callback, "expected a scheduled timer");
    callback();
  }

  return {
    async waitForSettings() {
      await Promise.resolve();
    },
    addButton(button) {
      buttons.push(button);
      observerCallback();
    },
    addButtonWithoutMutation(button) {
      buttons.push(button);
    },
    replaceButtons(replacementButtons) {
      buttons.splice(0, buttons.length, ...replacementButtons);
    },
    document,
    initialButton,
    get observerDisconnected() {
      return observerDisconnected;
    },
    get restoredPosition() {
      return windowRestoredPosition ?? {
        x: workspace.scrollLeft,
        y: workspace.scrollTop
      };
    },
    listeners,
    reinject() {
      vm.runInNewContext(contentScript, executionContext);
    },
    get listenerRegistrationCount() {
      return listenerRegistrationCount;
    },
    makeButton,
    get observerCount() {
      return observerCount;
    },
    runNextTimer,
    setRestoreScrollEnabled(enabled) {
      for (const listener of storageListeners) {
        listener(
          { restoreScrollPosition: { newValue: enabled } },
          "local"
        );
      }
    },
    workspace,
    window
  };
}

module.exports = { createPage };
