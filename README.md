<p align="center"><img src="icons/icon-128.png" width="88" alt=""></p>

# ThreadNest

[![License Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-216456)](LICENSE)
[![Version 0.2.1](https://img.shields.io/badge/version-0.2.1-2463a6)](https://github.com/saadkhantechion/threadnest/tree/v0.2.1)
[![Status pre-release](https://img.shields.io/badge/status-pre--release-b45309)](CHANGELOG.md)

Find a conversation you remember by topic, title, or date. ThreadNest adds a collapsible organizer to ChatGPT in Chrome and keeps a searchable index in your browser profile.

[Changelog](CHANGELOG.md) · [Report an issue](https://github.com/saadkhantechion/threadnest/issues/new/choose)

> **Shared browser profiles**
> Anyone using the same Chrome profile can see saved titles and tags, even after you sign out or switch ChatGPT accounts. Use separate Chrome profiles to keep accounts apart.

## Install from source

1. Download the [v0.2.1 source ZIP](https://github.com/saadkhantechion/threadnest/archive/refs/tags/v0.2.1.zip) and extract it, or clone this repository.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`. Keep that folder in place.
4. Open or refresh [ChatGPT](https://chatgpt.com/). Click **ThreadNest** on the right if the drawer is closed.

Already using the unpacked extension? Update the files in the same folder, click **Reload** on the extension card, and refresh each ChatGPT tab. Removing the extension clears its local storage.

## Find and organize chats

- **Build your index.** Scroll through ChatGPT’s sidebar once to load older chats. The indexed count shows how many ThreadNest remembers. The loaded count reflects the current sidebar.
- **Search by title.** Type a few words in the filter. Matching ignores capitalization. Press Escape in the field to clear it.
- **Save favorites.** Select ☆ beside a chat to keep it at the top of both views. Select ★ to remove it.
- **Browse by date.** Expand year, month and day folders. An ≈ marks an estimated date. Use the calendar to assign a date or clear your override.
- **Browse by tag.** Click **+ Tags** or **#**, enter comma-separated names such as `Research, Design`, and save. The chat appears in both groups. Named groups start collapsed and Untagged starts open.
- **Open a conversation.** Drawer links use the current tab. Pin ThreadNest in Chrome’s toolbar to open indexed chats in new tabs.

## Local data and limits

ThreadNest checks rendered sidebar links about every 1.5 seconds while the tab is visible, even with the drawer closed. It cannot discover chats that have never appeared there. Deleted and archived links can remain in the index.

The extension stores IDs, titles, paths, available creation dates, date overrides, favorites, tags and view preferences in `chrome.storage.local`. It does not save message bodies, send metadata to a server, or require an API key.

**Clear index** removes indexed records and pauses indexing across tabs. Loaded chats can still appear. Favorites, tags and date preferences remain. Choose **Resume indexing** to start again.

Date grouping uses your assigned date first, then explicit creation metadata. For some version 8 UUIDs, ThreadNest interprets the first eight hexadecimal characters as Unix seconds. This heuristic can be wrong. Dates use the local time zone. Remaining chats appear under **Unknown Date**.

## Development

Manifest V3, vanilla JavaScript, HTML and CSS. No build step or package installation.

| Component | Role |
| --- | --- |
| `content.js`, `content.css` | Sidebar discovery, local index and organizer |
| `background.js` | Enables the toolbar action on ChatGPT using `declarativeContent` |
| `popup.html`, `popup.js` | Toolbar conversation list |
| `manifest.json` | Limits injection to `https://chatgpt.com/*` and declares storage access |

After edits, reload the extension and refresh open ChatGPT tabs. Check that a starred, tagged chat survives a refresh, title filtering works in both views, and no drawer appears on unrelated websites. Please redact chat titles, URLs and personal information from issue reports.

## Contributing

Start with the [contribution guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md).
[Report a bug](https://github.com/saadkhantechion/threadnest/issues/new?template=bug_report.yml), [suggest a feature](https://github.com/saadkhantechion/threadnest/issues/new?template=feature_request.yml), or [ask a question](https://github.com/saadkhantechion/threadnest/issues/new?template=question.yml).

[Report security vulnerabilities privately](https://github.com/saadkhantechion/threadnest/security/advisories/new). See the [security policy](SECURITY.md) for what to include.

## License

[Apache License 2.0](LICENSE). ThreadNest is an independent project and is not affiliated with or endorsed by OpenAI.
