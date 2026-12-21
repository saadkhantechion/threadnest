# Reporting a security issue

If ThreadNest exposes chat metadata, accesses an unexpected site or behaves in a way that puts someone’s data at risk, please keep the details private.

## Contact the maintainer

1. Visit the [repository Security tab](https://github.com/saadkhantechion/threadnest/security). If **Report a vulnerability** is available, use it to submit a private report.
2. If that option is unavailable, [open a blank issue](https://github.com/saadkhantechion/threadnest/issues/new) with the title **Private contact requested**. Include only a request for a confidential reporting channel. The issue is public. Wait for the maintainer to arrange a private channel before sharing details.

Never post a proof of concept, sensitive logs, personal contact details or chat data in a public issue or pull request.

## What to include privately

- ThreadNest version or commit, Chrome version and operating system.
- What happened, who could be affected and what data might be exposed.
- Minimal reproduction steps using fictional data and accounts you control.
- Any workaround you found.

Omit credentials, cookies, tokens, personal chat titles, conversation links and message text. Please coordinate disclosure with the maintainer while the report is investigated.

## Version and data scope

ThreadNest is in pre-release. Security fixes target the current development branch, `main`. Reports about older versions are welcome. Include the affected version even if you cannot reproduce the issue on the latest code.

Local storage is shared by ChatGPT accounts in the same Chrome profile. Use separate profiles when account separation matters. **Clear index** leaves favorites, tags and preferences in place. See the [local data guide](README.md#local-data-and-limits).
