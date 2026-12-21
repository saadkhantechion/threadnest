# Reporting a security issue

If ThreadNest exposes chat metadata, accesses an unexpected site or behaves in a way that puts someone’s data at risk, please keep the details private.

## Report privately

[Report a vulnerability to ThreadNest maintainers](https://github.com/saadkhantechion/threadnest/security/advisories/new). Sign in to GitHub and submit the private report. You can also choose **Report a vulnerability** on the [Security tab](https://github.com/saadkhantechion/threadnest/security).

Never post a proof of concept, sensitive logs, personal contact details or chat data in a public issue or pull request.

## What to include privately

- ThreadNest version or commit, Chrome version and operating system.
- What happened, who could be affected and what data might be exposed.
- Minimal reproduction steps using fictional data and accounts you control.
- Any workaround you found.

Omit credentials, cookies, tokens, personal chat titles, conversation links and message text. Please coordinate disclosure with the maintainer while the report is investigated.

## Version and data scope

ThreadNest is in pre-release. Security fixes target the current development branch, `main`. Reports about older versions are welcome. Include the affected version even if you cannot reproduce the issue on the latest code.

Chat ID matching separates local records on a best-effort basis. A shared chat may match the wrong profile. Browser profile access permits local data management. Use separate profiles when account separation matters. **Clear index** leaves favorites, tags and preferences in place. See the [local data guide](README.md#local-data-and-limits).
