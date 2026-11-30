# Talaan privacy notice

Last updated November 30, 2026.

## Where are your records stored?

Your browser stores the accounts, transactions, budgets, loans, goals, settings, and latest successful backup date you enter or create in Talaan. The tracker uses IndexedDB in your browser profile. It does not use localStorage for financial records. Data belongs to the specific website address and browser profile, so opening another address or browser profile does not show those records.

Imported files are read in your browser. Financial records and backup passphrases are never sent to a Talaan server. There is no sign-in, bank connection, automatic device sync, analytics, or tracking cookie. Site assets are served from the same origin. The website host, Cloudflare, receives ordinary requests for webpages and their static assets. Search Console uses DNS or a static site verification tag to establish ownership of the public website.

## Who can access your records?

An unlocked browser profile can expose the records it stores. Browser storage does not provide a separate app lock. If an optional app lock becomes available, its own notice will explain what it protects and what remains visible.

An unencrypted JSON, CSV, or Excel export is readable by anyone with access to the file. Choosing an encrypted backup protects the exported copy using your passphrase. Talaan cannot recover that passphrase. Keep it available to restore the backup and keep the file somewhere you trust. If you copy it to another service, how that copy is handled depends on where you put it.

## How do you delete or move your records?

- Use the tracker's data controls or clear this site's data in your browser to remove the local copy. Closing the tab does not delete records.
- Download a backup first if you want to restore the data later. Use a full backup to move records and settings to another browser.
- Remove downloaded exports separately. Clearing site data does not remove files already saved or shared.
- The tracker requests persistent storage where the browser supports it. The browser may decline. Keep backups even when persistent storage is enabled.

See the [README](README.md) for restore instructions and [security notes](docs/SECURITY.md) for project testing and release requirements.
