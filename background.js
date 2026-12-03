// Linkedin as a whole works by changing url and updating the current page, not by navigating to a different page.
// Since the add-on only injects itself when the page loads, this means that when the user starts in the homepage, the add-on won't load; then when the user navigates to the job page, the add-on won't be loaded and won't work.
// So instead of passively relying on page loads, we have to check the url in the background to know where we are.

function isLinkedInJobUrl(url) {
  let parsedUrl;

  try {
    parsedUrl = new URL(url);
  } catch {
    return false;
  }

  return (
    parsedUrl.protocol === "https:" &&
    parsedUrl.hostname === "www.linkedin.com" &&
    parsedUrl.pathname.startsWith("/jobs/view/")
  );
}

browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (typeof changeInfo.url !== "string" || !isLinkedInJobUrl(changeInfo.url)) {
    return;
  }

  browser.scripting
    .executeScript({
      target: { tabId },
      files: ["content.js"]
    })
    .catch((error) => {
      console.error("[Job Expander] could not inject the content script.", error);
    });
});
