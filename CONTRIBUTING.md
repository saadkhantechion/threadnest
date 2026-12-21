# Contributing to ThreadNest

You can help by reproducing a bug, improving a guide, testing a change, or sending a patch. Please follow our [Code of Conduct](CODE_OF_CONDUCT.md). For sensitive reports, use the [security policy](SECURITY.md).

## Start with a small example

Search [existing issues](https://github.com/saadkhantechion/threadnest/issues) before opening a [bug report, feature request or question](https://github.com/saadkhantechion/threadnest/issues/new/choose). For a larger change, describe the workflow and tradeoffs before investing time in a patch.

Use invented chat names and sample data. Public reports, screenshots and logs can reveal titles, conversation IDs, email addresses or browser tabs. Remove those details before sharing.

## Work locally

1. Fork ThreadNest on GitHub, then clone your fork. Substitute your GitHub username below.

   ```sh
   git clone https://github.com/YOUR-USERNAME/threadnest.git
   cd threadnest
   git switch -c fix/tag-counts
   ```

2. Follow the [unpacked installation instructions](README.md#install-from-source) using your clone. A separate Chrome profile with test chats keeps experiments away from personal data.
3. Edit the source directly. There is no build step. Reload the extension at `chrome://extensions`, then refresh each open ChatGPT tab.

## Design constraints

- Keep the extension in vanilla JavaScript, HTML and CSS with Manifest V3.
- Use the visible interface on chatgpt.com. Preserve native navigation and the message composer.
- Keep organizational metadata in local browser storage. Avoid message bodies, remote services, API keys and undocumented endpoints.
- Explain any proposed permission or storage format changes and how existing users' data will be preserved.

## Verify your change

Pick checks relevant to your patch and tell reviewers what you ran. For documentation changes, preview Markdown and follow the links.

- Star a test chat, assign two tags, refresh and check that both tags and the star remain.
- Filter titles in Dates and Tags, then clear the filter. Check folder counts and expansion state.
- Scroll the native sidebar, reload and search for an older indexed chat.
- Check the popup, drawer and native controls in narrow and wide windows. Check an unrelated site for accidental injection.

## Submit a pull request

Run `git diff --check`, commit the focused change, and push your branch to your fork. Open a pull request against `saadkhantechion/threadnest:main`. Link any relevant issue and describe the result, tests and remaining limitations.

Contributions are submitted under the [Apache License 2.0](LICENSE). Only contribute material you have the right to share.
