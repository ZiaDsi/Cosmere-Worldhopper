# Cosmere Worldhopper

**Version 2.0 — local development release candidate**

An independent, unofficial, non-commercial reading companion for Brandon Sanderson's Cosmere. Explore the selected book collection, choose a reading order, and manage a personal reading journey in English or Arabic.

## Features

- Ten independent pages, with relative links suitable for a GitHub Pages repository path.
- A curated catalog of 25 works across Mistborn, The Stormlight Archive, Standalones and Secret Projects.
- Suggested and Publication reading orders, book information, and explicitly revealable spoiler-protected descriptions. This is a curated reading guide, not an exhaustive bibliography or encyclopedia.
- My Journey: completion dashboard, currently reading list, category progress, searchable collection, reading-status and category filters, and completion dates.
- Three reading statuses: Unread, Reading and Completed.
- Optional display name, personalized greeting, and a shared language preference.
- Local JSON backup export, validated replacement import, recovery export, and confirmed reset.
- English LTR and Arabic RTL layouts, responsive navigation and inset native-select chevrons.

## Pages

| Page | Path relative to project root |
| --- | --- |
| Home | `index.html` |
| Discover | `discover/` |
| Explore | `explore/` |
| Mistborn | `explore/mistborn/` |
| The Stormlight Archive | `explore/stormlight-archive/` |
| Standalones | `explore/standalones/` |
| Secret Projects | `explore/secret-projects/` |
| Reading Order | `reading-order/` |
| My Journey | `my-journey/` |
| Credits | `credits/` |

## Personal data and backups

Personal data is stored in the browser under `cosmereworldhopper_personal_data` (schema version 1). The application migrates earlier progress and language keys without inventing historical completion dates. Data is local, unencrypted and specific to a browser origin. There are no user accounts or cloud synchronization. Clearing site data may erase progress. Export a JSON backup from My Journey > Preferences before moving devices or resetting data. Import replaces the current personal record after validation and confirmation; raw recovery exports are not directly importable backups. Keep backup and recovery files outside the repository. Simultaneous writes in multiple tabs are not fully atomic.

The schema retains reserved `passport` and `releaseWatchlist` fields for compatibility. Neither feature has an active interface in version 2.0.

## Spoilers and external services

Descriptions with prerequisites are concealed until explicitly revealed. Search uses book metadata rather than protected descriptions. Client-side source inspection can still expose spoilers.

Nine existing pages contain a Google Tag Manager script; My Journey does not. Google Fonts are loaded externally. Application code does not intentionally send personal reading data to analytics, but scripts on the same origin may access browser storage. The live GTM configuration and privacy/consent obligations need separate review before public release.

## Credits and rights

The Cosmere and its stories are created by Brandon Sanderson. Cosmere Worldhopper is an independent fan project and is not affiliated with, sponsored by or endorsed by Brandon Sanderson, Dragonsteel Entertainment or publishing partners. See the Credits page for the existing artwork acknowledgments. Book covers, background artwork and other third-party materials remain the property of their respective rights holders. This README does not grant permission to redistribute them. Review publication rights and applicable policies before deployment.
