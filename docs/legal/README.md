# Legal documents

The live documents are in `src/lib/legal`, so the site, the order emails and the tests all use the same wording.

| Document | Source | Page |
|---|---|---|
| Terms of use | `terms.ts` | `/terms` |
| Privacy notice | `privacy.ts` | `/privacy` |
| Cancelling and refunds | `cancelling.ts` | `/cancelling` |
| School terms | `school.ts` | `/school-terms` |
| School data agreement | `school.ts` | `/school-data-agreement` |
| Sharing safely | `safety.ts` | `/safety` |
| Companies that handle data | `../processors.ts` | Shown in the privacy notice and data agreement |

How to handle a report about a teacher or a shared item is in [safety.md](safety.md).

A solicitor should review them before the first sale.

## When something changes

- **Any wording**: change `LEGAL_VERSION` and its label in `identity.ts`. Give the notice that the terms promise.
- **A new company handles data**: add it to `processors.ts`, and email department admins at least 30 days before.
- **A price**: update `offer.ts` and Stripe together. Email Pro teachers at least 30 days before, and schools at least 60 days before.
- **New personal data**: update the privacy notice, the export in `src/app/api/export/route.ts` and the clean-up in `src/lib/retention.ts`.
