# Data processing agreement for schools: outline

A first draft for a solicitor to turn into a full agreement. Items marked **[SOLICITOR]** need legal input. It follows the contents that UK GDPR Article 28 requires in a controller–processor contract.

## Roles

- **Individual teachers on Free or Pro**: Setwise is the controller of their account data.
- **Schools on the School plan**: the school is the controller for staff accounts it manages through its department, and Setwise acts as its processor. **[SOLICITOR]** confirm this split, or whether Setwise stays the controller throughout.

## 1. Subject matter and duration

Providing Setwise to the school's staff for the length of the School subscription, plus the deletion period in section 9.

## 2. Nature and purpose

Hosting staff accounts, writing practice papers with AI, storing papers and classes, sharing papers within the department, and optional posting to Google Classroom.

## 3. Types of personal data

- Staff: name, title, school email address, role, subjects taught, sign-in records (IP address and browser, kept for up to 30 days).
- Department: name, school name, crest, member list, credit usage.
- **No pupil personal data.** Classes record year group, level, pupil count and topics only. The service doesn't ask for or need pupil names.

## 4. Categories of data subject

School staff who use Setwise.

## 5. Setwise's obligations

- Process data only on the school's documented instructions (this agreement and the service settings).
- Make sure everyone with access is bound by confidentiality.
- Security measures (section 7).
- Use sub-processors only as listed in section 8, and give **[SOLICITOR: 30 days]** notice of changes so the school can object.
- Help the school answer data subject requests. Staff can already download or delete their own data from Settings.
- Notify the school without undue delay, and within **[SOLICITOR: 48 hours]**, after becoming aware of a personal data breach.
- Help with data protection impact assessments where needed.
- Delete or return data at the end of the contract.
- Make available the information needed to show compliance, and allow reasonable audits **[SOLICITOR: scope and frequency]**.

## 6. The school's obligations

- Have a lawful basis for its staff to use the service.
- Not enter pupil personal data into free-text fields, such as paper titles or question focus notes.

## 7. Security measures (technical summary)

- HTTPS everywhere, with HSTS and a content security policy.
- Sign-in by single-use email links that expire after 15 minutes, or by Google or Microsoft. No passwords are stored.
- Rate limits on sign-in.
- Database access only from the application. Encryption at rest is provided by the database host. **[confirm with the chosen host]**
- Access to the admin dashboard limited to named staff.
- Payments handled by Stripe. Setwise never sees card numbers.

## 8. Sub-processors

| Sub-processor | Purpose | Location |
|---|---|---|
| Anthropic | Writing papers (paper choices and text only) | United States |
| Vercel | Hosting | United States and EU |
| Database host **[name]** | Storage | **[region]** |
| Stripe | Payments | Ireland and United States |
| Resend | Email | United States |
| Google (optional) | Sign-in and Classroom | United States and EU |
| Microsoft (optional) | Sign-in | United States and EU |
| Sentry (optional) | Error reports | **[region]** |
| Plausible (optional) | Cookie-free visit counts | EU |

International transfers: **[SOLICITOR]** the UK–US data bridge, where the recipient is certified, or the UK International Data Transfer Addendum.

## 9. End of contract

Department data is deleted within **[30]** days of the subscription ending, unless staff move their own papers to a personal account first. Backups age out within a further 30 days.

## 10. Liability, law and signatures

**[SOLICITOR]** liability cap, governing law (Northern Ireland), and signature blocks.
