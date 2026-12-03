(() => {
  const refreshKey = "__linkedinJobDescriptionExpanderRefresh";
  if (typeof window[refreshKey] === "function") {
    window[refreshKey]();
    return;
  }

  let enabled = false;
  let debugEnabled = false;
  let restoreScrollEnabled = true;

  browser.storage.local
    .get(["jobDescEnabled", "jobDescDebug", "restoreScrollPosition"])
    .then((settings) => {
      // Assume the add-on is disabled and only act if we know the user has kept the add-on enabled
      if (typeof settings.jobDescEnabled === "boolean") {
        enabled = settings.jobDescEnabled;
      } else {
        enabled = true;
      }
      if (typeof settings.jobDescDebug === "boolean") {
        debugEnabled = settings.jobDescDebug;
      }
      if (typeof settings.restoreScrollPosition === "boolean") {
        restoreScrollEnabled = settings.restoreScrollPosition;
      }

      if (enabled) {
        window[refreshKey]();
      }
    })
    .catch((error) => {
      console.error("LinkedIn Job Expander could not load its settings.", error);
      enabled = false;
    });

  function isPrimaryTargetButton(button) {
    return (
      button.dataset?.testid === "expandable-text-button" ||
      (typeof button.matches === "function" &&
        button.matches('button[data-testid="expandable-text-button"]'))
    );
  }

  // TODO: add other languages
  const i18nedMoreText = ["mais", "more"];

  function isFallbackTargetButton(button) {
    const isInsideExpandableText =
      typeof button.closest === "function" &&
      Boolean(button.closest('[data-testid="expandable-text-box"]'));

    if (!isInsideExpandableText) {
      return false;
    }

    return Array.from(button.querySelectorAll("span")).some((span) => {
      const childTexts = Array.from(span.children)
        .filter((child) => child.tagName === "SPAN")
        .map((child) => child.textContent.trim());

      const hasEllipsis = childTexts.includes("...") || childTexts.includes("…");
      return hasEllipsis && i18nedMoreText.some((moreText) => childTexts.includes(moreText));
    });
  }

  function isTargetButton(button) {
    if (isPrimaryTargetButton(button)) {
      if (debugEnabled) {
        console.info("[Job Expander] found primary target button", button);
      }
      return true;
    }

    if (isFallbackTargetButton(button)) {
      if (debugEnabled) {
        console.info("[Job Expander] found fallback target button", button);
      }
      return true;
    }
  }

  function getScrollTarget() {
    return document.querySelector("#workspace") ?? window;
  }

  function getScrollPosition(target) {
    return target === window
      ? { x: window.scrollX, y: window.scrollY }
      : { x: target.scrollLeft, y: target.scrollTop };
  }

  function restoreScrollPosition(position) {
    // Linkedin uses an inner scrollable element (<main>)
    // so we can't just use the page's scrollPosition, we must target the workspace id.
    const target = document.querySelector("#workspace") ?? position.target;
    if (target === window) {
      window.scrollTo(position.x, position.y);
      return;
    }

    target.scrollLeft = position.x;
    target.scrollTop = position.y;
  }

  // TODO: there's a fallback to scroll the window instead of the workspace in case the workspace doesn't exist. It is virtually impossible (I think) to save the workspace scroll and then apply that scroll to the window, but with the current code that is technically possible. Consider adding the "origin" of the saved scroll.
  let savedScrollPosition = null;

  function clickTargetButton() {
    if (!enabled) {
      return false;
    }

    const button = Array.from(document.querySelectorAll("button")).find(isTargetButton);

    if (!button) {
      return false;
    }

    const scrollPosition = savedScrollPosition;
    savedScrollPosition = null;
    button.click();

    // TODO: remove timeout, check for load instead
    window.setTimeout(() => {
      const activeElement = document.activeElement;
      if (
        activeElement instanceof HTMLElement &&
        activeElement !== document.body &&
        activeElement !== document.documentElement
      ) {
        activeElement.blur();
      }

      if (scrollPosition && restoreScrollEnabled) {
        restoreScrollPosition(scrollPosition);
      }
    }, 100);

    observer.disconnect();
    return true;
  }

  const observer = new MutationObserver(() => {
    clickTargetButton();
  });

  function watchForTargetButton() {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  window[refreshKey] = () => {
    if (!enabled) {
      return;
    }

    if (!clickTargetButton()) {
      watchForTargetButton();
    }
  };

  window.addEventListener("blur", () => {
    if (!enabled) {
      return;
    }
    const target = getScrollTarget();
    const { x, y } = getScrollPosition(target);
    savedScrollPosition = {
      target,
      x,
      y
    };
  });

  window.addEventListener("focus", () => {
    if (!enabled) {
      return;
    }
    // TODO: remove timeout, check for load instead
    window.setTimeout(() => {
      if (!clickTargetButton()) {
        watchForTargetButton();
      }
    }, 100);
  });

  browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local") {
      if (typeof changes.restoreScrollPosition?.newValue === "boolean") {
        restoreScrollEnabled = changes.restoreScrollPosition.newValue;
      }

      if (typeof changes.jobDescDebug?.newValue === "boolean") {
        debugEnabled = changes.jobDescDebug.newValue;
      }

      if (typeof changes.jobDescEnabled?.newValue === "boolean") {
        enabled = changes.jobDescEnabled.newValue;
        if (enabled) {
          window[refreshKey]();
        } else {
          savedScrollPosition = null;
          observer.disconnect();
        }
      }
    }
  });

  if (debugEnabled) {
    console.info("[Job Expander] injected on", location.href);
  }
})();
