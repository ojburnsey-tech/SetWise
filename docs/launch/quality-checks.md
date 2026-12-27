# Stage 2 · Offline comparison

Run `npm run evaluate` with no key. This creates a private folder called `.evaluation`. Open each pair’s JSON to compare the entire baseline and candidate messages. The new prompt remains untested on live output. There are no model or teacher scores here.

## Deliberate failures

Caught **45 of 45** for the intended reason. The unchanged paper produced 0 findings. Each test clones one original three-question, 32-mark paper, changes one thing and runs the same planning and question checks as the writer. A failure for the wrong reason counts as a miss. This exercise measures these particular faults, not a population error rate.

| Fault | Caught | Returned check |
| --- | --- | --- |
| Requested total | Yes | Total was 32. Require 33 |
| Unselected plan topic | Yes | Use only selected topic names |
| Wrong unit level | Yes | Match the selected level to the unit |
| Gap in numbering | Yes | Check sequence, part count and case index |
| Non-fictional title outside the allowed pool | Yes | Use the permitted fictional business titles |
| Second company in the source | Yes | Remove undeclared companies and links |
| No case text | Yes | Name the fictional business in the case text |
| Ragged data row | Yes | Use rectangular labelled tables |
| Missing column label | Yes | Use rectangular labelled tables |
| Repeated focus | Yes | Give distinct focuses |
| Unsupported tariff | Yes | Check label, command and tariff at Q3 part 1 |
| Missing counterargument | Yes | Include both distinct evaluation facts verbatim in the case |
| Counterargument absent from case | Yes | Include both distinct evaluation facts verbatim in the case |
| Same fact twice | Yes | Include both distinct evaluation facts verbatim in the case |
| Single word presented as evidence | Yes | Include both distinct evaluation facts verbatim in the case |
| Wrong part label | Yes | Label every model answer part once and in order |
| Wrong question marks | Yes | (a) match labels and marks |
| Wrong scheme marks | Yes | (a) match labels and marks |
| Missing level | Yes | (a) match bands and vary descriptors |
| Overlapping levels | Yes | (a) match bands and vary descriptors |
| Repeated descriptor | Yes | (a) match bands and vary descriptors |
| Step total | Yes | (b) correct step marks and remove levels |
| Unmarked step | Yes | (b) end each credit step with one mark allocation. Only a line starting Do not credit, Accept or Allow may go without one, and never last in a calculation |
| Missing business name | Yes | (a) name the business |
| Wrong command | Yes | (a) check command or answer space |
| Off-topic wording despite valid metadata | Yes | (b) ask about the topic Budgeting in the question itself, using its own terms |
| Unsupported value in stem | Yes | Remove unsupported stem figures |
| Invented value in question | Yes | (a) use only case figures |
| Invented figure in guidance | Yes | (a) remove invented figures from guidance or the model answer |
| Invented figure in model answer | Yes | (a) remove invented figures from guidance or the model answer |
| Repeat across questions | Yes | (a) replace repeated question |
| Repeat disguised by punctuation | Yes | (a) replace repeated question |
| One-sided evaluation guidance | Yes | (a) support both sides with the planned evidence in guidance and the model answer |
| No model answer | Yes | Check model answer choice |
| Missing model part | Yes | Label every model answer part once and in order |
| No calculation proof | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because fill the calculation field |
| Unstructured calculation inside explanation | Yes | (b) use a separate structured calculation |
| Wrong arithmetic | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because the answer does not follow from the chosen cells and rounding |
| Wrong cell | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because the answer does not follow from the chosen cells and rounding |
| Missing cell | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because the cells must be separate numbers that suit the formula |
| Swapped inputs | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because the answer does not follow from the chosen cells and rounding |
| Wrong printed unit | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because the guidance must end with £600 and no other digits |
| Wrong model answer | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because that model answer part must end with £600 and no other digits |
| Bad intermediate result with right final figure | Yes | (a) correct arithmetic, cell references, precision, working and printed unit, because the guidance must end with £600 and no other digits |
| No space for answer | Yes | (a) check command or answer space |

## Old and new prompts on matched requests

The baseline is frozen at 2324218. Offline question previews use the same fixture plan adapted to each schema. The old format can represent only the first table and one topic per question. Lengths count characters in the system prefix once plus the plan and question requests. They measure size, not quality or billable tokens.

| Case | Old characters | New characters | Calls before repair | Typical pence | Higher pence with one repair | Planning seconds with repair |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| AS 1 | 17207 | 22175 | 3 | 9.01 | 56.88 | 165 |
| AS 2 | 16964 | 21690 | 3 | 9.01 | 56.88 | 165 |
| A2 1 | 26729 | 31279 | 6 | 18.01 | 99.54 | 165 |
| A2 2 | 30898 | 35449 | 7 | 21.01 | 113.76 | 165 |
| quiz | 11348 | 13834 | 3 | 9.01 | 56.88 | 165 |
| single | 12905 | 15482 | 3 | 9.01 | 56.88 | 165 |
| odd | 19857 | 22724 | 5 | 15.01 | 85.32 | 165 |
| figures | 24134 | 29430 | 6 | 18.01 | 99.54 | 165 |
| version | 11126 | 13415 | 2 | 6.00 | 42.66 | 165 |
| same | 7117 | 6387 | 1 | 3.00 | 28.44 | 125 |
| easier | 7201 | 6471 | 1 | 3.00 | 28.44 | 125 |
| harder | 7208 | 6478 | 1 | 3.00 | 28.44 | 125 |
| different | 7128 | 6398 | 1 | 3.00 | 28.44 | 125 |

### Assumptions

Each ordinary call assumes 4,000 input and 3,000 output tokens. The higher scenario uses 8,000 input tokens charged at the five-minute cache write price and the full 16,000 output tokens. It includes a repair. Prices use the [reviewed rates](../assessment-evidence.md) at 79p per US dollar. These are planning scenarios. A particular prompt can be longer and a provider can bill a response that never reaches the app.

With this question split, two writers would need 84 calls before any repairs, about £2.52. At most 147 application calls in the approval-only pilot would cost about £20.90 under the higher assumptions. This includes 13 possible candidate repairs. Network retries are off in the pilot. Each live arm has a separate 270-second deadline.

A plan is budgeted 40 seconds, up to eight questions written side by side 55 seconds, one repair 60 seconds and local work 10 seconds. The longest planned path in this table is 165 seconds. Each question has its own repair. If one or two questions still fail, or up to a third of a longer paper, the writer keeps the rest and tries only those once more when at least 45 seconds remain. A paper with several faulty questions can therefore cost more than the single-repair figure. The app shares a 270-second deadline across the paper and limits each provider call to 80 seconds, leaving 30 seconds of a 300-second request for overhead. A slow dependency can still time out. Stub tests exercise that boundary and verify that the paper stays unpublished and the charge is returned. No live latency was measured.
