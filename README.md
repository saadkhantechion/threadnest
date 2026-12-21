<p align="center"><img src="icons/icon-128.png" width="88" alt=""></p>

# ThreadNest

[![License Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-216456)](LICENSE)
[![Version 0.4.0](https://img.shields.io/badge/version-0.4.0-2463a6)](https://github.com/saadkhantechion/threadnest/blob/main/CHANGELOG.md)
[![Status pre-release](https://img.shields.io/badge/status-pre--release-b45309)](CHANGELOG.md)

Find a conversation you remember by topic, title, or date. ThreadNest adds a collapsible organizer to ChatGPT in Chrome and keeps a searchable index in your browser profile.

[Changelog](CHANGELOG.md) · [Report an issue](https://github.com/saadkhantechion/threadnest/issues/new/choose)

> **Upgrading from 0.2.x?** Keep your existing installation. Earlier records stay separate until you choose to import them. See [profiles and backups](#profiles-and-backups).

## Install from source

ThreadNest is available as source for personal testing and development. Chrome’s [unpacked installation](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) requires Developer mode. Only load code you trust. Updates are manual.

**Before indexing:** ThreadNest automatically reads rendered sidebar links and saves chat metadata after you opt in. [OpenAI’s Terms of Use](https://openai.com/policies/terms-of-use/) restrict automated or programmatic extraction. Whether this use is permitted remains unresolved. Check the terms applicable to your account before enabling indexing. Installing from source does not exempt anyone from those terms.

1. Download the [main branch ZIP](https://github.com/saadkhantechion/threadnest/archive/refs/heads/main.zip) and extract it, or clone this repository.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`. Keep that folder in place.
4. Open or refresh [ChatGPT](https://chatgpt.com/). Expand the native sidebar and make sure at least one conversation is visible.
5. Click **ThreadNest** in Chrome’s Extensions menu. Read the local data notice. Choose **Create profile and start indexing** if you want to enable it. Pin the toolbar icon for quick access to settings.

### Update an existing installation

1. Export a backup from **ThreadNest → Settings and backups** and keep it private.
2. Replace the source files in the original extension folder. For a clean Git clone tracking main, run `git pull --ff-only` there.
3. On `chrome://extensions`, click **Reload** on the existing ThreadNest card. Refresh every open ChatGPT tab.
4. Check your saved chats and tags. If your profile is missing, expand the sidebar and load a previously indexed conversation.

Keep the extension installed in the same directory. Removing it clears local storage. Loading another copy from a different folder may create a separate extension with empty storage.

## Profiles and backups

ThreadNest matches chat IDs in the visible native sidebar with saved profiles. A unique match opens the organizer. No matches or multiple matches keep it locked. If your usual profile is missing, load an older saved chat in the native sidebar before creating a new profile. A collapsed sidebar can lock the drawer.

**This is a convenience feature, not an identity check.** Shared chats can cause an incorrect match. Use separate Chrome profiles for different people or sensitive accounts. Read the [privacy policy](PRIVACY.md).

Open the toolbar popup and choose **Settings and backups**. The storage meter covers all local profiles and older data. Counts below it cover the matched profile only.

- **Upgrade:** Export old data first. If all old records belong to this account, choose **Import into this profile**. Check your favorites and tags before erasing old data. Leave mixed-account records separate.
- **Back up:** Export JSON and keep it private. Restore merges records and replaces matching keys. Load a chat from the backup first. Restore rejects conflicting profile IDs and does not transfer profile markers.
- **Control indexing:** Pause or resume discovery without removing saved entries. Start collapsed applies on the next page load.
- **Erase:** Clear the index, erase this profile, or erase all ThreadNest records including earlier versions. Browser downloads remain on disk.

## Find and organize chats

- **Build your index.** Scroll through ChatGPT’s sidebar once to load older chats. The indexed count shows how many ThreadNest remembers. The loaded count reflects the current sidebar.
- **Search by title.** Search the drawer or toolbar popup by title. Use **Show more** for longer lists. Matching ignores capitalization. Press Escape in the field to clear it.
- **Save favorites.** Select ☆ beside a chat to keep it at the top of both views. Select ★ to remove it.
- **Browse by date.** Expand year, month and day folders. An ≈ marks an estimated date. Use the calendar to assign a date or clear your override.
- **Browse by tag.** Click **+ Tags** or **#**, enter comma-separated names such as `Research, Design`, and save. The chat appears in both groups. Named groups start collapsed and Untagged starts open.
- **Open a conversation.** Drawer links use the current tab. Pin ThreadNest in Chrome’s toolbar to open indexed chats in new tabs.

## Local data and limits

ThreadNest checks sidebar changes and periodically verifies visible tabs, even with the drawer closed. It cannot discover chats that have never appeared there. Deleted and archived links can remain in the index.

The extension stores IDs, titles, paths, available creation dates, date overrides, favorites, tags and view preferences in `chrome.storage.local`. It does not save message bodies, send metadata to a server, or require an API key.

**Clear index** removes indexed records and pauses indexing across tabs. Loaded chats can still appear. Favorites, tags, date preferences and initial profile markers remain. Choose **Resume indexing** to start again.

Date grouping uses your assigned date first, then explicit creation metadata. For some version 8 UUIDs, ThreadNest interprets the first eight hexadecimal characters as Unix seconds. This heuristic can be wrong. Dates use the local time zone. Remaining chats appear under **Unknown Date**.

## Development

Manifest V3, vanilla JavaScript, HTML and CSS. No build step or package installation.

| Component | Role |
| --- | --- |
| `profiles.js`, `data.js` | Profile matching, scoped storage and backup validation |
| `settings.html`, `settings.js`, `settings.css` | Settings and local backups |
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
