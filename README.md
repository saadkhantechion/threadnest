# ChatGPT Conversation Organizer

Version 0.2.0 adds a collapsible right-side organizer. It opens automatically on
windows at least 1400 CSS pixels wide. On smaller windows click **Organizer**.
The drawer shows the current title and ID and scans rendered sidebar links every
1.5 seconds in a visible tab, even with the drawer collapsed.

## Local index

Refresh ChatGPT after upgrading. Scroll the native sidebar once to discover older
chats. Watch the indexed count grow, then refresh and search for an older title
before scrolling. The organizer and popup combine saved links with live rows.
New titles and paths update when rediscovered. Chats never loaded cannot be indexed.

Chrome local storage saves each ID, title, path and explicit creation day when
available. No message bodies are saved. All ChatGPT accounts in this Chrome
profile share the index. Titles can remain visible after logout, deletion or
archiving. Unloaded links may be stale. Use separate browser profiles for privacy.

Clear index removes those records and pauses indexing across tabs. Loaded rows
remain usable. Favorites, tags and date settings are independent. Resume indexing
to start saving visible sidebar links again.
No build step, account credentials, or dependencies are required.

## Filter by title

Type part of a title in the organizer. Matching ignores capitalization.
Try a title fragment, switch between Dates and Tags, and check the counts.
Matching date folders open temporarily. Tag groups keep their state. Clear with the search field’s × or press
Escape in the field to restore normal grouping. The query stays in this tab
until cleared or refreshed. Favorites and tagged links can match saved titles
when unloaded. Other chats can match once discovered.

## Tags

Only Untagged starts open. Click a heading to expand or collapse it.
Adding chats, creating tags and filtering titles keep your choices until page refresh.

Click **+ Tags** on the current chat or **#** on any row. Enter comma-separated
names or click suggestions. Save to apply. Remove names or clear the field and
save to remove tags. The number after # shows how many tags a chat has.

Try assigning Work, Docker, work to a chat. Switch to Tags and verify it appears
once under Work and once under Docker. Refresh and check the saved view and counts.
Remove Docker and verify Work remains. Switch to Dates to check date grouping.

Tags stores chat IDs, titles, paths and tag names locally in this Chrome profile.
Tagged links remain available even when unloaded. Untagged and Dates include indexed chats. The selected view is shared across
tabs and accounts in this profile. No message text is saved.

## History

History groups available chats by YYYY / MM / DD, newest first.
The count beside each folder includes all chats inside it. Today and Unknown Date
start expanded. Chrome saves your expansion choices locally per folder.

Manual dates take priority over explicit creation metadata on the sidebar link.
When both are missing, ≈ marks an estimate. For UUID-shaped version 8 IDs,
the organizer tries the first eight hexadecimal digits as Unix seconds.
This is an unverified convention. Plausible dates can still be wrong.
Times use the local time zone. Unrecognized IDs and out-of-range estimates
stay under Unknown Date. Estimates are calculated locally and never saved.

Click the calendar beside a History row to assign a date. Clear the date in
the picker to restore automatic grouping. Overrides are stored locally by chat ID
and shared across tabs in this Chrome profile. They do not modify ChatGPT.
To test, assign today and yesterday to two chats, verify counts, collapse a folder,
refresh, then clear the dates and verify the chats return to their original groups.

## Favorites

Click ☆ beside the current chat or any loaded chat to save it. Click ★ to remove it.
The Favorites section remains available when the native sidebar is collapsed.
Loaded chats also appear in History. The toolbar popup includes indexed chats.

The storage permission enables chrome.storage.local. Each favorite saves its ID, title
at the time of saving and conversation path in this Chrome profile. All ChatGPT accounts
using the same profile share these favorites. Use separate profiles for separate lists.
No cloud sync. Removing the extension clears its local favorites.

## Install locally

1. Open `chrome://extensions` in Chrome and enable Developer mode.
2. Click **Load unpacked** and select `/Users/saadkhan/saadkhanspace/chrome-ext`, the folder containing manifest.json.
3. Pin ChatGPT Conversation Organizer from the Extensions menu.
4. Open https://chatgpt.com/ or refresh an existing ChatGPT tab.

## Test

1. Open the page's DevTools Console and reload. Look for one
   `[ChatGPT Conversation Organizer] Content script initialized.` message.
2. Open Organizer and check the title, ID, count and highlighted row.
3. Select a chat in the drawer. Verify same-tab navigation and the updated highlight.
   On narrow windows the drawer collapses after selection. Try New chat and check for **No conversation selected**.
4. Scroll the native sidebar to load more chats. Verify the drawer updates without duplicates.
5. Click × or press Escape with focus inside the organizer. Reopen it with the Organizer button.
   Check that the native chat input and sidebar still work.
6. Verify the toolbar popup still opens chats in new tabs, even with the drawer collapsed.
7. Check that no organizer appears on example.com.

8. Star a chat and verify it appears once in Favorites. Refresh, collapse the native
   sidebar and open the saved link. Remove the star in a second ChatGPT tab and check
   that the first tab updates. Refresh again to verify removal.

After editing files, click **Reload** for the extension at `chrome://extensions`, then refresh ChatGPT.

## Scope

Chrome injects content.js and content.css only on HTTPS pages at the exact host chatgpt.com.
The declarativeContent permission lets Chrome enable the toolbar popup on matching pages.
The panel reads the URL, matching sidebar link and browser tab title. It supports
/c/ID and /g/NAME/c/ID paths. If no title is available it displays **Title unavailable**.
It reads no message bodies, and makes no background requests for chat data.
