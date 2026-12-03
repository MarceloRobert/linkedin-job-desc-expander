# LinkedIn Job Description Expander

## Description

LinkedIn collapses the job description on every tab switch. This add-on simply re-expands it automatically by finding the right button and clicking on it. It also detects LinkedIn job-page URL changes that happen without a full page reload and refreshes the content script for the new route.

More specifically, this add-on first looks for LinkedIn's `expandable-text-button` test ID. If that markup is unavailable, it falls back to a button inside an `expandable-text-box` whose nested text contains `...` or `…` and a localized "more" label (currently supports only English and Portuguese).

There's also a **Restore scroll position** feature to save the scroll of each job description page, so that it can both expand the description and also go back to the section you were reading. Use the add-on's toolbar configuration to toggle this option.

Scroll restoration is on by default and the setting is shared across tabs and persists across Firefox restarts. Turning it off does not disable text expansion.

This extension currently works only on an individual job listing page (`https://www.linkedin.com/jobs/view/*`).

**THIS ADD-ON IS NOT AN OFFICIAL LINKEDIN PRODUCT AND IS NOT AFFILIATED WITH LINKEDIN.**

## Permissions

- **Storage**: local storage is required to keep the add-on's options saved;
- **Scripting**: background scripting is required because of how LinkedIn reloads pages, meaning that the add-on has to run a background job to watch the url to know in which page the user is. The add-on only works on specific LinkedIn urls, not any url.

No job description is saved nor processed. No user data is required nor collected. No information is distributed externally.

## License

The code in this repository is under the license described in [LICENSE.txt](LICENSE.txt).

Disclaimer: most of the code was co-created with AI, specifically GPT-6 Luna.

**All code was reviewed by a human developer.**

## Using the add-on

To use this add-on, install it through Firefox extension store, enable it, then go to a LinkedIn job listing page (anything that matches `https://www.linkedin.com/jobs/view/*`) and watch as the job description is expanded even if you change tabs. **You might need to refresh the linkedin page for the add-on to work for the first time** if you have the page open while installing the add-on; afterwards it should work every time.

The add-on has been tested on LinkedIn while logged in. The logged-out job page appears to use different markup, so the button matcher may not work there.

### Test scenarios

Here are some test scenarios for this add-on. Consider this just for final manual testing purposes after development:

- Entering a job page from a new tab;
- Entering a job page from an email link;
- Entering a job page from LinkedIn's job listing page.

Scenarios where the add-on currently doesn't work because of different page layouts:

- Entering a job page while logged out;
- Seeing a job description from the job listing page.

## Development

### Dev Testing in Firefox

With the original code in hands,

1. Open `about:debugging#/runtime/this-firefox`;
2. Select "Load Temporary Add-on...";
3. Choose this folder's `manifest.json`.

### Run automated tests

The tests use Node.js built-ins and need no dependency installation:

```sh
node --test
```

The tests are grouped by area: content expansion and reinjection, scroll
restoration, popup preference persistence, and background script injection on
LinkedIn job URL updates.

### Making a finished zip file

Run the following command to create a zip file for the add-on:

```
zip -r -FS linkedin-job-desc-expander.zip \
  manifest.json background.js content.js popup.html popup.js LICENSE.txt README.md \
  icons/icon32.png icons/icon48.png icons/icon64.png \
  icons/icon72.png icons/icon96.png icons/icon128.png 
```

Remember to update the file selection in case any new file is added. Tests are not necessary.
