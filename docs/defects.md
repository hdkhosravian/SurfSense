# Defects found and fixed

This is the result of the full review of December 2026. The system was read end to end and then run on real Postgres, Qdrant and Redis. **Fixed** means that the repair is in the code and was checked. No commercial model was called: a stand-in model server gave the answers during the checks. Search and the prompts were then measured with real local models: `bge-m3` embeddings, the `bge-reranker-v2-m3` reranker and a small chat model; see [measured quality](research.md#measured-quality). The security of the running application was then checked again; see [tenant isolation](security.md#tenant-isolation).

Limits that remain are in [known gaps](known-gaps.md).

## What was wrong, in short

- The backend had never run against a real database. Start-up, uploads and indexing each failed on the first try.
- The interface was developed against the in-process preview. The backend refuses unknown fields, so requests that worked in the preview failed with 422.
- The interface expected field names that the backend did not send. There was no error boundary, so one missing field took down the page.
- Many failures were caught and not shown, which hid all of the above.

## How it was repaired

1. The backend starts, indexes and answers on real services.
2. Requests match the API, and a test compares every interface request with the fields that the API accepts.
3. Permission holes are closed: admin and editor rights first, then the recompile that hid them.
4. Saved model settings, the offline switch and the active embedding index reach every feature.
5. Answers, tables, reviews and generated files are corrected.
6. Dead code, unused operations and unused packages are removed.

## 1. Start-up, storage and indexing

| ID | Severity | Defect | Status |
|---|---|---|---|
| R1 | critical | Postgres container exits because the init script is not executable | fixed |
| R2 | critical | Migrations stop: missing `qualname` in `alembic.ini` | fixed |
| R3 | critical | Migrations stop: asyncpg refuses scripts with several statements | fixed |
| R4 | critical | Migrations stop: revision ids are longer than 32 characters | fixed |
| R5 | high | API start-up waits minutes for about 170 vector indexes, longer than the health check allows | fixed |
| R6 | critical | Every upload fails: `is_encrypted_blob` has no database default | fixed |
| R7 | critical | Every update fails: `updated_at` is expired and cannot be read in an async session | fixed |
| R8 | critical | Every indexing job fails: child rows are inserted before their parents | fixed |
| R9 | critical | Research, Studio, review and questionnaires fail: the prompt resolver is called with names that it does not have | fixed |
| R10 | high | Default stage prompts replace the JSON contract that the parser depends on | fixed |
| R11 | medium | Playbook text and document titles are outside the untrusted-data wrapper | fixed |
| R12 | low | Three backend test files are outside the default test run | fixed |

## 2. Requests and responses that do not match

| ID | Severity | Defect | Status |
|---|---|---|---|
| W1 | critical | Every research question gets 422: `thinkingEnabled` and `attachedImageDataUrl` are not accepted, and the error shows as "[object Object]" | fixed |
| W2 | critical | Password confirmation signs the user out: `/auth/reauth` returns no `user` | fixed |
| W3 | critical | Documents, chats and outputs disappear after each token refresh | fixed |
| W4 | critical | No document is ever "ready" and several screens crash: lists send no `status` or `chunks`, and details are never loaded | fixed |
| W5 | critical | Reopening a saved conversation crashes: messages have no `id` or `createdAt` | fixed |
| W6 | critical | Seven of nine Studio output types crash: payload shapes differ | fixed |
| W7 | critical | The security screen crashes and its integrity check always fails: field names and order differ | fixed |
| W8 | critical | The vault cannot be created: the key record has a different shape | fixed |
| W9 | critical | Invitations and share links are refused, and accepted ones open empty | fixed |
| W10 | critical | "Promote to global library" crashes the page | fixed |
| W11 | high | The first conversation of a workspace is never saved | fixed |
| W12 | high | Web import is refused: `sourceUrl` is not accepted | fixed |
| W13 | high | Global library rename, move, legal hold, folder trash and restore never save | fixed |
| W14 | high | The global recycle bin is always empty | fixed |
| W15 | high | Typed review criteria are sent as a document id | fixed |
| W16 | high | Studio ignores the selected sources | fixed |
| W17 | high | Activating an embedding index is always refused, and nothing is indexed again | fixed |
| W18 | high | Default folders for a domain, and custom domains, are always refused | fixed |
| W19 | high | Notes, web pages and global uploads stay "indexing"; reindexing reports success before it runs | fixed |
| W20 | high | An edited note keeps answering with its old text | fixed |
| W21 | high | Workspace documents in the recycle bin cannot be restored from the interface | fixed |
| W22 | high | PDF split copies the whole file, the watermark text is ignored, spreadsheet analysis is not saved, and results cannot be downloaded | fixed |
| W23 | high | Sample data stays on screen as if it were the user's when loading fails | fixed |
| W24 | high | Calls under `/auth/` never refresh an expired token; an outage signs the user out | fixed |
| W25 | high | Turning off server indexing can claim a purge that did not happen | fixed |
| W26 | high | Placeholder results are shown as model results | fixed |
| W27 | medium | Failed saves are silent and are not rolled back | fixed |
| W28 | medium | "Reduce motion: system" and the per-chat global library switch are refused | fixed |
| W29 | medium | Repeated reviews and questionnaires add duplicate rows; bulk confirm includes rows that need review | fixed |
| W30 | medium | A retried answer is stored twice; a failed answer leaves a permanent "processing" bubble | fixed |
| W31 | medium | A failed MCP sync reports success; the quality panel and update check show "undefined" | fixed |
| W32 | medium | Citation scores are shown as 0 or 1 percent | fixed |
| W33 | medium | The "this folder only" question scope in shared workspaces is ignored, and errors there are silent | fixed |
| W34 | medium | Password change, job pack switches and sign-out on phones have no screen | fixed |
| W35 | medium | The duplicate-file dialog never opens | fixed |
| W36 | medium | Dictation says that it is local, but uses the browser's speech service | fixed |
| W37 | low | Clause labels are doubled; default titles are in English; some actions show two messages | fixed |
| W38 | medium | The sharing page keeps showing accepted invitations as pending until the page is reloaded | fixed |
| W39 | low | A checklist export is named `….xlsx.xlsx` | fixed |
| W40 | low | The share dialog does not say that access stays after a link expires | fixed |
| W41 | medium | After access is revoked, an open shared page keeps showing the documents that it had loaded | fixed |
| W42 | low | On a wide screen the sign-out button shows only the user name, so a click on the name signs out without a warning | fixed |
| W43 | low | Signing out asks for the workspace again and shows a false loading error | fixed |
| W44 | low | A document that is still being indexed is labelled as having an old index | fixed |

## 3. Identity and permissions

| ID | Severity | Defect | Status |
|---|---|---|---|
| S1 | high | Reuse of a refresh token is detected, but the revocation is rolled back | fixed |
| S2 | high | `change-password` fails with 500: untyped parameter | fixed |
| S3 | high | A folder-limited or temporary admin can take over the whole workspace | fixed |
| S4 | high | Combined grants give wrong access: lost scope, or an editor role that never expires | fixed |
| S5 | high | Editors can switch off offline mode, change the model address and replace folder protections | fixed |
| S6 | high | A member keeps access when a delegated admin revokes it | fixed |
| S7 | high | Editors get 500 when they trash, restore, rename or move documents | fixed |
| S8 | high | Delegated admins cannot use share links | fixed |
| S9 | high | Documents trashed with their folder cannot be restored or purged | fixed |
| S10 | high | A denied document can be read through reviews, outputs and saved conversations | fixed |
| S11 | high | Members do not get the workspace's job packs, profiles and prompt templates | fixed |
| S12 | high | A global folder that is changed to "draft only" still feeds research | fixed |
| S13 | medium | An inviter can accept an invitation for the invited person | fixed |
| S14 | medium | Redeeming a link over an expired grant gives no access | fixed |
| S15 | medium | Global library grants give no access | fixed |
| S16 | medium | Delegated admins get 500 on purge | fixed |
| S17 | medium | Folder lists and vault keys can be lost when two devices save together | fixed |
| S18 | medium | Deleting a workspace leaves its knowledge graph | fixed |
| S19 | medium | The security policy header still allows Firebase, Google and reCAPTCHA hosts | fixed |
| S20 | medium | A malformed `LENZ_BACKEND_URL` serves the preview in production | fixed |
| S21 | medium | `REQUIRE_API_AUTH=false` cannot save anything | fixed |
| S22 | medium | DNS is resolved twice, so an address can change after the check | fixed |
| S23 | low | Cookie `SameSite`, rate limit bucket, audit events for sharing, and session address | fixed |
| S24 | high | Password guesses are limited by address only, so one account can be guessed without limit from many addresses or with a forged `X-Forwarded-For` | fixed |
| S25 | medium | Any site may show the app in a frame and lay its own page over the buttons | fixed |
| S26 | medium | The database still holds an older share-link function that asks for no password, and every database role may call the functions that pass row-level security | fixed |
| S27 | low | Two packages bring an older KaTeX with a known weakness | fixed |
| S28 | medium | The request limits of a signed-in person follow the address, which a client can forge where no proxy sets it, and which a whole office shares | fixed |
| S29 | low | Qdrant runs as root, and no container gives up the Linux rights that it does not need | fixed |
| S30 | low | One workflow runs with the repository's default token rights | fixed |
| S31 | medium | An admin with a deny rule can share the whole workspace, or the folder around the closed part, with a second account and read the closed part through it | fixed |
| S32 | medium | A member's private library is searched in someone else's workspace, and its passages are saved where the owner and other members read them | fixed |
| S33 | low | An admin can close folders to another admin, or lower their role there, with a rule that is not itself an admin rule | fixed |
| S34 | low | An editor of one folder or document passes the check for writing to the whole workspace, and a review needs only read access to the document whose findings it replaces | fixed |
| S35 | low | Folder actions return every folder name to a member of only some folders, and the list of rules names a folder or document that is closed to the admin who reads it | fixed |
| S36 | low | A member can delete a folder that holds a document closed to them; the document keeps the id of a folder that is gone | fixed |
| S37 | low | A refused question that mentions a document stays visible, with the document's title, to members who cannot open that document | fixed |
| S38 | low | A member can read the owner's own prompts for a domain that the shared workspace does not use | fixed |

## 4. Models, tools and answers

| ID | Severity | Defect | Status |
|---|---|---|---|
| M1 | high | Saved models and connections do not reach any feature | fixed |
| M2 | high | Offline mode cannot be turned off for a workspace | fixed |
| M3 | high | Questionnaires can answer "بله" with no model, and "خیر" because of a word in the quote | fixed |
| M4 | high | Office to PDF gives blank pages and unreadable Persian | fixed |
| M5 | high | The MCP client cannot use standard streaming servers, and an empty allow-list allows every tool | fixed |
| M6 | high | The user's network rules do not apply to model calls | fixed |
| M7 | medium | The saved web search address is ignored | fixed |
| M8 | medium | Web import, connection tests and MCP trust the request for offline mode | fixed |
| M9 | medium | Promoted documents are indexed without embeddings | fixed |
| M10 | medium | Built-in domains lose their terminology and safety notice | fixed |
| M11 | medium | Resetting a prompt deletes it for every domain; an inactive prompt is still used | fixed |
| M12 | medium | Job packs are cut or ignored, and lose their domain on export | fixed |
| M13 | medium | An empty model reply becomes the answer "None" | fixed |
| M14 | medium | A clean contract is reported as high risk, and long reviews are cut | fixed |
| M15 | medium | The Gemini client has no timeout; the local model timeout is fixed at 45 seconds | fixed |
| M16 | medium | Query embeddings can use another model than the index | fixed |
| M17 | medium | The number check flags true numbers | fixed |
| M18 | medium | A failed table query makes the whole question fail | fixed |
| M19 | medium | An unknown page is shown as page 1 | fixed |
| M20 | medium | PDF work blocks the server | fixed |

## 5. Reading, splitting, searching and calculating

| ID | Severity | Defect | Status |
|---|---|---|---|
| P1 | critical | Every Excel upload fails: the reader needs a package that is not installed | fixed |
| P2 | critical | Persian PDF text is stored in visual order, so words and tables are scrambled | fixed |
| P3 | critical | The meaning score is always 0, so research uses keywords only | fixed |
| P4 | high | Tables lose or change their header row: scale words, blank cells and merged titles | fixed |
| P5 | high | Text files that are not UTF-8 are destroyed | fixed |
| P6 | high | Year columns give no facts, and words such as "سالانه" change the scale of an amount | fixed |
| P7 | high | The scale of a PDF table is read only from the top of the page | fixed |
| P8 | high | Growth calculations drop the newest periods | fixed |
| P9 | high | Card, account and phone numbers are stored as amounts, and a long one fails the document | fixed |
| P10 | high | Persian punctuation sticks to words, so "خسارت؛" never matches "خسارت" | fixed |
| P11 | high | A calculated amount is shown with its scale twice: 2,950,000,000 "میلیون" | fixed |
| P12 | high | Sales in a list of branches are stored under the branch name, so a total by metric finds nothing | fixed |
| P13 | high | A guessed domain or a year in the question hides documents that have no such label | fixed |
| P14 | high | A wrong vector size is silent: the job says ready and search uses keywords only | fixed |
| P15 | high | Reindexing deletes the old index before the new one exists | fixed |
| P16 | high | A job that times out stays "running", and ordinary failures are never retried | fixed |
| P17 | high | Index updates give up after five attempts and can run out of order | fixed |
| P18 | high | Reindex ignores the vault's indexing choice, and global uploads ignore offline mode | fixed |
| P19 | high | A long value from the model fails the whole document; parallel jobs can deadlock | fixed |
| P20 | medium | Headings are found in ordinary sentences, and an unclosed formula joins a whole document into one passage | fixed |
| P21 | medium | Rows of another table are joined to the table before it | fixed |
| P22 | medium | Section and graph bonuses let unrelated text pass the refusal check, and so does one shared word | fixed |
| P23 | medium | Signed percentages and slash decimals such as "۱۲/۵ درصد" are read wrongly | fixed |
| P24 | medium | Failed page recognition is hidden, so a scanned PDF can be ready but empty | fixed |
| P25 | medium | A crafted Office file can unpack without a limit | fixed |
| P26 | medium | "مشکل" starts a sum because it contains "کل" | fixed |
| P27 | medium | Without Redis, trash and purge never reach the search index | fixed |
| P28 | medium | Valid years such as 1331 and 1341 are taken for reversed text | fixed |
| P29 | high | Upload ignores `isGlobal` and `airGapped`: a private file lands in the workspace, and offline mode is not applied | fixed |
| P30 | medium | Reading lists and confirming rows use up the budget for model calls, so bulk work gets 429 | fixed |
| P31 | low | A title page is joined to the next page, which then gets its page number | fixed |
| P32 | high | A citation shows the first 360 characters of a passage, so the sentence with the answer is often missing | fixed |
| P33 | medium | A passage without the clause number that was asked for can rank above the one that has it | fixed |
| P34 | medium | The Qdrant client is eight minor versions ahead of the server, which it reports as incompatible; the unused `fastembed` package came with it | fixed |
| P35 | high | The embedding cache can fill Redis, about 32,000 passages in seven days; then uploads fail with 503 | fixed |
| P36 | high | After a worker is killed its jobs stay locked for 24 hours, and their documents stay "processing" | fixed |
| P37 | high | Redis calls have no time limit, so a Redis that hangs also hangs every request | fixed |
| P38 | high | If Redis is down when the API starts, jobs run inside the API until someone restarts it | fixed |
| P39 | medium | The worker's health check tests Redis, not the worker | fixed |
| P40 | medium | The live progress route can miss the end of a job. The interface never used it, so it is removed | fixed |
| P41 | medium | The image installs newer packages than the ones that were tested | fixed |
| P42 | high | A file made from a closed document, or from a file in a closed folder, is open to the people who were shut out | fixed |
| P43 | medium | A reranker that fails is only logged; the answer now says so | fixed |
| P44 | medium | Workspaces and domain profiles store redaction settings that nothing reads. They are removed | fixed |
| P45 | high | A passage that shares one function word with the question, such as "دارد", scores 0.6 of 1 and can come first | fixed |
| P46 | high | An amended clause comes before its amendment, and the model is not told which text is in force | fixed |
| P47 | medium | A link in the knowledge graph lifts an unrelated passage above a real match | fixed |
| P48 | high | Short sections under their own headings are joined and cut in the middle of an item, and every passage gets the first heading | fixed |
| P49 | medium | A document title alone becomes a passage | fixed |
| P50 | medium | The refusal check drops a paraphrase inside a long passage, and lets a fifth of the question in common words pass | fixed |
| P51 | high | Document text reaches the planner, extraction, context and rerank prompts without the data wrapper | fixed |
| P52 | high | The answer prompt forces a three-part report on every question, says the question twice, and is written in the stiff Persian that it should avoid | fixed |
| P53 | medium | Extraction prompts name no language, and the context line is always asked for in Persian | fixed |
| P54 | medium | The number check warns about "۴۸۰ میلیارد" when the document writes 480,000,000,000 | fixed |
| P55 | medium | The interface keeps its own copy of the stage prompts | fixed |
| P56 | medium | The reranker reads a passage without its heading, so two monthly tables look the same | fixed |
| P57 | medium | Nothing tells a model how to write Persian, and its Arabic letters and Latin punctuation reach the reader | fixed |
| P58 | low | Review clauses have no index by document, and the same foreign key twice | fixed |
| P59 | high | The atelier gives the model the one-line summary of each document, not its text, so outputs are thin and invent names | fixed |
| P60 | medium | An answer can cite a passage number that was never given, such as a clause number | fixed |
| P61 | medium | The planner model can replace a follow-up question with the question of the turn before | fixed |
| P62 | medium | Each person who chooses an embedding model gets three Qdrant collections of their own, about 85 MB of memory each while empty; people with the same model now share them | fixed |
| P63 | medium | Eight tables have an `encrypted_payload` column and three requests accept it, but nothing ever fills it | fixed |
| P64 | medium | An answer can take an amount from a passage about another subject, and the number check accepts it because the number exists | fixed |
| P65 | medium | A citation can name a passage that does not hold the statement while another passage does | fixed |
| P66 | low | The build traces the whole project into the server output because of the preview's state file | fixed |
| P67 | medium | The number check reads «ماده ۱۰-», a date or a range as negative numbers, skips a number after «،» or before a full stop, and then reports a correct answer as unsupported | fixed |
| P68 | medium | The check for an amount from another subject can withhold a correct answer when the passage writes a word of the question in two parts and no vectors are in use | fixed |
| P69 | medium | The overlap between passages steps back over whole paragraphs, so a long paragraph is indexed twice and takes two places in the results | fixed |
| P70 | low | The rule-based rewrite of a follow-up question adds the words «زمینه پرسش قبلی», which no passage holds, and lowers every keyword score | fixed |
| P71 | low | The order that the model reranker gives is lost in the sort that follows it | fixed |
| P72 | low | Citation repair adds a mark to a refusal, a table or a code block; the filter removes an index such as `A[12]` and the box of a task list | fixed |
| P73 | low | The polish joins «نمی» to the next word when it is not a verb prefix, and «ام» to the word before an Arabic name | fixed |
| P74 | low | A section's domain is read from letters inside other words: «آماده» as legal, "three" as HR | fixed |
| P75 | low | A text of blank lines becomes one empty passage; an output from a document just over the size limit gets part of it twice | fixed |
| P76 | low | Without Redis, a request with a short window can reset a ten-minute count when the table of counters is full | fixed |
| P77 | low | The default that keeps `PUBLIC` from running later functions is set per schema, where it has no effect | fixed |
| P78 | low | A block that borrows the owner's identity does not give it back after an error; two people who choose one model at once can fail on a collection that exists | fixed |
| P79 | low | The sentence splitter's guards for abbreviations never match, so a long line is cut after «Dr.», «ر.ک.» or the number of a list item | fixed |
| P80 | low | A long heading at the foot of a page is joined to the next page; «ماده و انرژی» counts as a heading; text before the first heading takes the next heading | fixed |
| P81 | low | Without Redis, ingestion jobs of the API process go on after its connections close at shutdown | fixed |
