import { contactLine, legalIdentity, whoWeAre } from "./identity";
import { pounds, SEAT_PENCE } from "./offer";
import { processorTable } from "@/lib/processors";

export function schoolTermsText(id = legalIdentity()) {
  return `
## 1. The contract

${whoWeAre(id)} ${contactLine(id)}

These terms apply when a school, college or other organisation ("the school") buys the School plan. The contract is made up of the order, these School terms, the [school data agreement](/school-data-agreement) and sections 4 to 9, 12, 16 and 19 of the [terms of use](/terms). If they conflict, the data agreement comes first, then these School terms, then the terms of use. The school's own purchase terms don't apply unless we agree to them in writing.

The person who places the order confirms that they have authority to buy for the school. The School plan is for organisations. A teacher who is paying for themselves should choose Pro, and a private tutor should choose Tutor.

The contract starts when we confirm the payment or, if the school pays by invoice, when we confirm the order in writing.

## 2. What the school gets

A department in Setwise with a set number of teacher places, a shared pool of credits each month, a shared library, and controls for admins. The order shows the number of places. The pool grows with the number of places, and its current size for each place is shown on the [pricing page](/pricing). Unused credits don't carry over to the next month.

We'll provide the service with reasonable care and skill, and keep to the law that applies to us in providing it. We aim to answer support emails within two working days.

## 3. What the school agrees to

The school will:

- invite only its own staff, and remove people who leave
- choose department admins, who can add and remove members, set limits and manage billing for the school
- make sure staff know that they must check papers before use and must not enter pupil information
- have permission to use any name or crest it adds
- decide for itself whether Setwise fits its policies on AI, safeguarding and data protection.

The school is responsible for what its staff do in Setwise as members of the department.

Where teachers can share with other schools, a department admin can switch this off for the department on the School page. Teachers' profiles and connections belong to their own accounts, not to the school's department.

## 4. Price and payment

The price is ${pounds(SEAT_PENCE)} for each teacher place each month, including any VAT, unless the order says something else. It is paid by card in advance each month and renews until it is ended. If we agree to an invoice, payment is due within 30 days of the invoice date. We may charge interest on late payments as the law allows.

The school can add places at any time. A department can't have more members, counting open invitations, than the places it pays for. We may change the price by giving the school at least 60 days' notice by email, and the school can end the plan before the change starts.

## 5. Ending the plan

The school can end the plan at any time from Plans, under Manage billing. It then ends at the close of the period already paid for. The consumer right to cancel within 14 days doesn't apply to organisations.

Either of us can end the plan at once by email if the other seriously breaks this contract and doesn't put it right within 14 days of being asked, or can't pay its debts. We can end it for any other reason by giving at least 90 days' notice. If we end the plan and the school hasn't broken the contract, or the school ends it because we have, we'll refund the unused part of what it has paid.

We can suspend access if that is needed for security or by law, or if a payment is more than 30 days late and we have given 7 days' warning.

When the plan ends, teachers keep their own accounts and papers on the free plan. The school data agreement says what happens to department data.

## 6. Papers

As between the school and us, rights in papers belong to the school or its teachers, as their employment arrangements decide. We make no claim to them. Section 6 of the terms of use applies to how papers may be used, and to the fact that similar papers may be made for others.

Papers are written by AI. The school accepts that a teacher must check each one before use. We don't promise that a paper is free from mistakes, is unique or will improve results.

## 7. Confidential information

Each of us will keep the other's confidential information private, use it only for this contract, and share it only with people who need it and must protect it, or where the law requires it. We understand that public authorities have duties under the Freedom of Information Act 2000. The school will tell us about a request that covers our information, where it can, before it replies.

## 8. Liability

Nothing in this contract limits liability for death or personal injury caused by negligence, for fraud, or for anything else that can't be limited by law. Nothing limits the school's duty to pay the price.

Neither of us is liable for loss of profit, loss of business or reputation, or indirect loss. We aren't liable for loss caused by a mistake in a paper that a reasonable check before use would have found.

For everything else, the total liability of each of us for claims that arise in any contract year is limited to:

- for breaches of the school data agreement or data protection law, the higher of £10,000 and five times the fees for that year
- for all other claims, the higher of £1,000 and the fees for that year.

These limits take account of the price of the plan. A school that needs a higher limit can ask us before it orders. They don't limit what either of us owes directly to a person under data protection law.

## 9. General

We can change these terms by giving the school at least 60 days' notice by email. The school can end the plan before the change starts and get a refund of any unused period it has paid for.

Neither of us can transfer the contract without the other's agreement, which can't be unreasonably refused, except that we can transfer it with the whole Setwise business after telling the school. Neither of us is responsible for a delay caused by events outside our reasonable control. Nobody else has rights under the contract. If part of it is unlawful, the rest still applies. Notices must be sent by email to the address on the order, for the school, and to the address in section 1, for us.

We'll both try to settle a dispute by discussion between senior people for at least 20 working days before going to court, unless the matter is urgent. The law of Northern Ireland applies, and the courts of Northern Ireland have exclusive jurisdiction.
`;
}

export function dataAgreementText(id = legalIdentity()) {
  return `
## 1. Who this agreement is between

This agreement is between the school that buys the School plan ("the school") and the business that runs Setwise ("we"). ${whoWeAre(id)} It forms part of the [School terms](/school-terms) and is accepted when the school places its order. A school can ask us for a signed copy.

"Data protection law" means the UK GDPR, the Data Protection Act 2018 and the Privacy and Electronic Communications (EC Directive) Regulations 2003, as changed from time to time, including by the Data (Use and Access) Act 2025. "Controller", "processor", "personal data", "data subject", "processing" and "personal data breach" have the meanings given there. "School data" means personal data that we process for the school, as described in Annex 1.

## 2. Roles

The school is the controller of school data and we are its processor.

We are a separate controller for each teacher's own account, sign-in and security records, billing records, and the papers and settings a teacher keeps in their own account. Our [privacy notice](/privacy) covers those. Each of us will keep to data protection law in our own role. We aren't joint controllers.

## 3. The school's instructions

We will process school data only on the school's documented instructions, including for transfers outside the UK, unless UK law requires something else. In that case we'll tell the school first, unless the law forbids it. The instructions are this agreement, the order, and what the school and its admins choose in Setwise.

We'll tell the school straight away if we think an instruction breaks data protection law. We won't use school data for advertising, sell it, or use it to train AI models.

## 4. The school's responsibilities

The school will have a lawful basis for using Setwise, tell its staff how their data is used, and give only lawful instructions. It will make sure its staff don't enter pupil information. If pupil information is entered by mistake, the school will tell us and we'll help remove it.

## 5. Confidentiality and security

Everyone we allow to handle school data will be bound by a duty of confidence. We'll keep the measures in Annex 2, and can update them if the level of protection doesn't fall. In choosing them we take account of the risk, the cost and the kind of data.

## 6. Other processors

The school gives general permission for us to use the processors in Annex 3. We will:

- have a written contract with each one that gives the same level of protection as this agreement
- stay fully liable to the school for what each one does with school data
- email department admins at least 30 days before we add or replace one. If we must act sooner to keep Setwise secure or running, we'll tell them as soon as we can.

The school can object on reasonable data protection grounds before the change. We'll try to find a solution. If we can't, the school can end the plan before the change and get a refund of any unused period it has paid for.

## 7. Transfers outside the UK

We may transfer school data outside the UK only where data protection law allows it: to a country or scheme approved by UK regulations, or under safeguards such as the International Data Transfer Agreement, or the standard contract clauses with the UK Addendum, with an assessment that protection is not materially lower than in the UK. Annex 3 shows the safeguard for each processor.

## 8. Helping the school

We'll tell the school without undue delay, and within five working days, if we receive a request or complaint from a person about school data. We won't answer it ourselves unless the school asks us to.

Taking account of what we know and the kind of processing, we'll give the school reasonable help to:

- answer requests from people who use their data protection rights
- deal with data protection complaints
- keep school data secure
- carry out data protection impact assessments and consult the ICO
- tell the ICO and data subjects about a breach.

## 9. Personal data breaches

We'll tell the school without undue delay, and **within 48 hours**, after we become aware of a personal data breach that affects school data. We'll say what happened, the kinds of data and roughly how many people and records are affected, the likely effects, what we're doing about it and who to contact. If we don't have all the facts, we'll send what we know and add the rest as we learn it.

We'll take reasonable steps to contain the breach and put it right, and keep a record of it. The school decides whether to tell the ICO and data subjects. Telling the school about a breach isn't an admission of fault.

## 10. Showing that we comply

We'll give the school the information it needs to show that this agreement is being followed. We'll allow and contribute to audits, including inspections, by the school or an auditor it chooses who is bound by confidentiality.

An audit will normally start with our written answers and documents. The school will give 30 days' notice, avoid disruption, protect other customers' information, and audit no more than once a year, unless there has been a breach or a regulator requires it. Each of us pays our own costs, unless an audit shows a serious breach by us.

## 11. When the plan ends

When the plan ends, admins have 30 days to copy anything they need or ask us to return the department's data. After that, or sooner if the school asks us in writing, we'll delete it. Copies in backups are deleted within a further 30 days. We can keep data only where UK law requires it. We'll confirm the deletion in writing if asked.

Teachers' own accounts, papers, saved questions, profiles, connections and items shared with other schools aren't school data and stay with the teacher. Department folders, review decisions and comments are school data and are deleted with the department. If the school believes that it owns a paper, it should agree with the teacher how a copy is passed on.

## 12. Liability and length of the agreement

The limits in section 8 of the School terms apply to this agreement, but not to anything data protection law says can't be limited. This agreement lasts for as long as we hold school data. If it conflicts with the rest of the contract on data protection, this agreement wins. The law and courts of Northern Ireland apply.

If the ICO or a change in the law means that this agreement must change, we'll agree the changes with the school promptly.

## Annex 1: The processing

| Item | Details |
| --- | --- |
| Subject and purpose | Running the school's department in Setwise: membership, invitations, roles, credit limits and requests, the shared library, paper reviews and the school's branding |
| What we do with the data | Collect, store, organise, display, share within the department, send by email, back up and delete |
| How long | The length of the School plan, plus the time in section 11 |
| People | School staff who are members of, or invited to, the department |
| Personal data | Name, work email, role in the department, date joined, invitations, credit use, credit limits, requests and their reasons, the name of a paper's author where a paper is shared or sent for review, and review decisions and comments with who made them and when |
| Special category and criminal data | None. The school must not enter any |
| Pupil data | None. The school must not enter any |

## Annex 2: Security measures

- Encryption in transit with HTTPS, enforced by the browser through HSTS.
- Encryption of the stored database and backups by the database host.
- Separate encryption of Google and Microsoft access tokens.
- No passwords. Sign-in is by single-use email links that expire after 15 minutes and are stored only as a hash, or through Google or Microsoft.
- Limits on sign-in attempts, stored in the database.
- Checks on the server, for each request, that a person belongs to the department and has the right role.
- Mark schemes that are being held back are removed before a paper is sent to a colleague's browser.
- A content security policy and other browser protections.
- Access to live systems only for named people who need it, with two-step sign-in on hosting, database, email, payment and code accounts.
- Error reports with personal details removed.
- Automatic tests on every code change, and updates for known security problems.
- Regular backups, and a written restore procedure.
- A written plan for dealing with breaches.

## Annex 3: Other processors

Only the companies whose purpose is needed for the department handle school data. Anthropic doesn't receive names, email addresses, school names or department records. Stripe handles the school's billing contact as part of our own records, not school data.

${processorTable(id)}

## Annex 4: Contacts

For us: ${contactLine(id)} For the school: the department head named in Setwise, unless the school gives us another contact. The school should tell us the name of its data protection officer.
`;
}
