# ThreadNest privacy policy

Applies to ThreadNest 0.4.0.

## What the extension uses

On chatgpt.com, ThreadNest reads conversation links and titles from the rendered sidebar, the active chat path, the tab title and available creation dates. This lets it match a local profile and display, search and organize chats. It does not read message bodies to build the index.

Creating a profile starts local indexing and saves up to ten initial chat IDs as profile markers. ThreadNest stores chat IDs, paths, titles, available creation dates, favorites, tags, manual dates, folder choices and settings in Chrome extension local storage. Estimated dates are computed from IDs. Search text stays in the drawer or popup and is not saved. Settings shows total extension storage usage across profiles.

## Where data goes

ThreadNest has no application backend, analytics, ads or cloud sync. It does not send the index to the developer or sell it. Opening a chat navigates to ChatGPT. The popup privacy link opens this policy on GitHub. The organizer renders metadata in the page, where page scripts and other extensions with page access may be able to read it. Export creates a readable JSON file on your device.

## Shared devices and retention

ThreadNest uses matching sidebar IDs to group records. It does not authenticate people or encrypt the index. A shared chat can match the wrong profile. Anyone with access to the same Chrome profile may access saved information. Use separate Chrome profiles for sensitive accounts.

Saved records may outlast sign-out, archiving or chat deletion. Use **Settings and backups** to pause indexing, clear the index or erase a profile. Clearing the index preserves profile markers and separately saved organization data. Erase all ThreadNest data to remove all local records including older versions. Delete downloaded backups separately.

## Questions and reports

[Ask a general question](https://github.com/saadkhantechion/threadnest/issues/new?template=question.yml) without including private data, or [report a security concern privately](https://github.com/saadkhantechion/threadnest/security/advisories/new).
