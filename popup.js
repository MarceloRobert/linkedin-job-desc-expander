const scrollToggle = document.querySelector("#restore-scroll");
const debugToggle = document.querySelector("#jobDescDebug");
const enabledToggle = document.querySelector("#extensionEnable")
const statusMessage = document.querySelector("#status");

let lastSavedScrollValue = scrollToggle.checked;
let lastSavedDebugValue = debugToggle.checked;
let lastSavedEnabledValue = enabledToggle.checked;

async function loadSetting() {
  try {
    const scrollSettings = await browser.storage.local.get("restoreScrollPosition");
    if (typeof scrollSettings.restoreScrollPosition === "boolean") {
      scrollToggle.checked = scrollSettings.restoreScrollPosition;
      lastSavedScrollValue = scrollToggle.checked;
    }

    const debugSettings = await browser.storage.local.get("jobDescDebug");
    if (typeof debugSettings.jobDescDebug === "boolean") {
      debugToggle.checked = debugSettings.jobDescDebug;
      lastSavedDebugValue = debugToggle.checked;
    }

    const enabledSettings = await browser.storage.local.get("jobDescEnabled");
    if (typeof enabledSettings.jobDescEnabled === "boolean") {
      enabledToggle.checked = enabledSettings.jobDescEnabled;
      lastSavedEnabledValue = enabledToggle.checked;
    }
  // TODO: make separate error messages
  } catch (error) {
    scrollToggle.disabled = true;
    debugToggle.disabled = true;
    enabledToggle.disabled = true;
    statusMessage.textContent = `Could not load setting: ${error.message}`;
    statusMessage.classList.remove("none");
  }
}

// TODO: lower repetition
scrollToggle.addEventListener("change", async () => {
  const selectedValue = scrollToggle.checked;
  scrollToggle.disabled = true;
  statusMessage.textContent = "";
  if (!statusMessage.classList.contains("none")) {
    statusMessage.classList.add("none");
  }

  try {
    await browser.storage.local.set({
      restoreScrollPosition: selectedValue
    });
    lastSavedScrollValue = selectedValue;
  } catch (error) {
    scrollToggle.checked = lastSavedScrollValue;
    statusMessage.textContent = `Could not save setting: ${error.message}`;
    statusMessage.classList.remove("none");
  } finally {
    scrollToggle.disabled = false;
  }
});

// TODO: lower repetition
debugToggle.addEventListener("change", async () => {
  const selectedValue = debugToggle.checked;
  debugToggle.disabled = true;
  statusMessage.textContent = "";
  if (!statusMessage.classList.contains("none")) {
    statusMessage.classList.add("none");
  }

  try {
    await browser.storage.local.set({
      jobDescDebug: selectedValue
    });
    lastSavedDebugValue = selectedValue;
  } catch (error) {
    debugToggle.checked = lastSavedDebugValue;
    statusMessage.textContent = `Could not save setting: ${error.message}`;
    statusMessage.classList.remove("none");
  } finally {
    debugToggle.disabled = false;
  }
});

// TODO: lower repetition
enabledToggle.addEventListener("change", async () => {
  const selectedValue = enabledToggle.checked;
  enabledToggle.disabled = true;
  statusMessage.textContent = "";
  if (!statusMessage.classList.contains("none")) {
    statusMessage.classList.add("none");
  }

  try {
    await browser.storage.local.set({
      jobDescEnabled: selectedValue
    });
    lastSavedEnabledValue = selectedValue;
  } catch (error) {
    enabledToggle.checked = lastSavedEnabledValue;
    statusMessage.textContent = `Could not save setting: ${error.message}`;
    statusMessage.classList.remove("none");
  } finally {
    enabledToggle.disabled = false;
  }
});

loadSetting();
