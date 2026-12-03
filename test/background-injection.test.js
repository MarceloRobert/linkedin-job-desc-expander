const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const backgroundScript = fs.readFileSync(
  path.join(__dirname, "..", "background.js"),
  "utf8"
);

test("injects on www LinkedIn job URL updates but not other updates", async () => {
  let onUpdatedListener;
  const injections = [];
  const browser = {
    tabs: {
      onUpdated: {
        addListener(callback) {
          onUpdatedListener = callback;
        }
      }
    },
    scripting: {
      executeScript(details) {
        injections.push(details);
        return Promise.resolve();
      }
    }
  };

  vm.runInNewContext(backgroundScript, { browser, URL, console });
  onUpdatedListener(1, { status: "complete" });
  onUpdatedListener(2, { url: "https://www.linkedin.com/feed/" });
  onUpdatedListener(3, { url: "https://www.linkedin.com/jobs/view/123/" });
  onUpdatedListener(4, { url: "https://www.linkedin.com/comm/jobs/view/456/" });
  onUpdatedListener(5, { url: "https://linkedin.com/jobs/view/789/" });

  await Promise.resolve();
  assert.deepEqual(JSON.parse(JSON.stringify(injections)), [
    { target: { tabId: 3 }, files: ["content.js"] }
  ]);
});
