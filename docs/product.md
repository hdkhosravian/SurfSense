# What Lenz Research does

Lenz Research is a Persian, right-to-left research workspace. You upload documents, ask questions about them and get answers that cite their sources. You can also turn documents into study material and reports, review contracts, fill checklists and share work with other people.

This page follows the interface. Where something exists only in the [API](reference/api.md), it says so. For installation, see [Getting started](getting-started.md). For what the product does not do, see [Limitations](limitations.md).

## Workspaces

Everything belongs to a workspace, except the files in your global library. A workspace holds its own documents, folders, conversations, atelier outputs, review clauses and checklist. A new account starts with no workspace.

When you create a workspace, you choose a domain and whether to add that domain's default folders. You can rename, delete and share it from the side rail. Only the owner can delete it, and deleting it removes its documents.

Each workspace has an offline switch, on by default. When it is on, the server calls no outside model, web page or MCP server for that workspace. Model servers on a local or private address still work.

## Sections of the interface

| Section | Label in the interface | What it is for |
|---|---|---|
| Research desk | میز پژوهش | Ask questions and read the evidence |
| Document library | کتابخانه اسناد | Files, folders and file tools |
| Atelier | کارگاه تولید | Generate outputs from documents |
| Review and checklists | وظایف و ویرایش | Clause review and questionnaires |
| Global library | مخزن سراسری | Your own files, usable across your workspaces |
| Users and access | کاربران و دسترسی‌ها | Invitations, share links and shared files |
| Settings and security | تنظیمات و امنیت | Domains, models, network, vault and MCP |

The sections are defined in [nav-config.ts](../components/workspace/nav-config.ts). The domain can change the label of the review section. On a phone, access and settings are in the side drawer, not in the bottom bar.

## Research desk

- A workspace can hold many conversations. **پژوهش تازه** starts a new one. You can rename or delete each.
- The answer arrives after visible stages: planning, searching, scoring, reading context and writing.
- Each citation number opens the passage that supports it. The page number appears only for PDF and PowerPoint files.
- Type `@` to limit a question to a document or folder.
- You choose which documents and folders are in scope, and whether your global library is included. The global library is searched only in workspaces that you own.
- Three retrieval profiles trade speed for depth: fast (5 sources), balanced (8) and maximum accuracy (12).
- Numbers are checked against the evidence. Totals, growth, ratios, shares and rankings are calculated by code from every table in scope. A card under the answer shows the checks and the cell behind each figure.
- Questions about every contract or law with a date, a party or an amount, such as "all contracts before 1395" or "contracts above 10 milliard rial", are answered from the register of all documents, with the ones that could not be checked listed apart.
- When a quoted clause was changed by an amendment, the answer names the amendment and its date.
- When the evidence is too weak, the app refuses to answer and says why.
- When the model does not reply, you get excerpts from the sources, and the answer says so.
- You can copy an answer or generate it again.
- Voice input uses the browser's speech service, so the browser sends your audio to that service.

## Document library

**Adding documents**

| Source | Notes |
|---|---|
| File or folder upload | PDF, DOCX, XLSX, PPTX, EPUB, HTML and plain text formats (TXT, Markdown, CSV, TSV, JSON). Largest file: 50 MB |
| Note | Written in the app. You can edit its text later |
| Web page or YouTube link | The server reads the page or the transcript, then saves the text as a document |
| Web search | Needs a SearXNG server, set in settings or by the operator |

Scanned or broken PDF pages are read by a vision model when one is available. Image and audio files are not supported as uploads.

**Working with documents**

- Browse the folder tree, search by title, folder or summary, and filter by format.
- Open a document to see its structure and indexed passages.
- Rename, move, download, share, or ask about one document.
- Deleted documents go to the trash first.
- Copy a document to your global library.
- Folders can carry rules such as upload lock or read-only.
- The tab «شناسنامه» shows whose report a document is, for which period and on which basis, and which table cells could not be read. Correct a field there when the document words it in an unusual way.

### File transforms

Each transform writes a new document and leaves the sources unchanged. One run takes one document, except merge, which takes up to 25.

| Transform | Result |
|---|---|
| Merge PDFs | One PDF |
| Split PDF | The chosen page range |
| Watermark | A copy with your watermark text |
| Page numbers | A copy with numbered pages |
| Office to PDF | A PDF made from the extracted text, not from the original layout |
| Spreadsheet analysis | A Markdown report on XLSX, XLSM, XLS, CSV or TSV data |

### Web import

Web import is part of the library and the global library. It is refused while offline mode is on. The server follows at most three redirects and reads at most 4 MB of a page. See [Security](architecture/security.md) for how outbound addresses are checked.

## Atelier

The atelier builds an output from the ready documents in scope, at most 40 of them.

| Output | What you get in the interface |
|---|---|
| Mind map | A branching map |
| Two-speaker podcast | A script, read aloud by the browser's speech voices. The server makes no audio file |
| Interactive web page | A preview and an HTML download |
| Infographic | Data cards |
| Document | A structured report with a Word (DOCX) download |
| Flashcards | Question and answer cards |
| Quiz | Multiple-choice questions with answers |
| Slides | Slides on screen. There is no PowerPoint export |
| Executive summary | A short report you can copy |

You can rename, regenerate and delete outputs. When the model does not reply, the output holds excerpts and is marked as such.

## Review and checklists

### Clause review

Pick a document and, if you like, type your review rules. The model reads the document in parts and lists risky clauses with a risk level, the original text, a proposed replacement and a comment. You accept or keep each clause, or reset your decisions. Then you copy the result or download it as Word. The source document never changes.

- The review reads up to about 192,000 characters. It tells you when part of the document was not reviewed.
- Without a model, it only marks paragraphs that contain sensitive words.
- Editing the proposed text or risk level, and using another document as the rule book, exist only in the API.

### Full review

Use it when no document may be missed: "which contracts set a penalty for delay above 10 percent?" Write one criterion, choose a folder, a kind of document or dates, and see how many model calls it needs before it starts.

- Every document is read from start to end. The result says how many were read and names each one that was not.
- Each find shows the document's own words. A number in the criterion is compared by code.
- You decide about each find, then read a random sample of the documents that were set aside. After that the app states the lowest share of relevant documents that was found.
- You can stop, continue and download the table.

### Questionnaires

Run the domain's checklist against your documents. Each row gets a suggested answer and its source. You confirm rows one by one or all at once, or mark them for review. A new run keeps confirmed rows. You can export Excel (XLSX) or CSV.

Sending your own questions and editing an answer's text exist only in the API.

## Domains and editable prompts

A domain sets the assistant's role, vocabulary, review criteria, default checklist and folders, and some screen labels.

| Domain key | Name in the interface |
|---|---|
| `general` | پژوهش عمومی و حقوقی/سفارشی |
| `corporate_governance` | حاکمیت شرکتی جامع |
| `financial` | مالی و حسابداری |
| `management` | مدیریتی و راهبردی |
| `clinical_patient` | مدیریت بیماران و پرونده پزشکی |

In settings, under **دامنه و پرامپت‌ها**, you can change the workspace domain, create or delete your own domain, and adjust its persona, terms, review criteria and safety notice.

You can also edit, preview and reset the prompt of each of ten stages: system, answer writing, query planning, structure extraction, table extraction, passage enrichment, page reading (OCR), atelier output, review and questionnaire. Only the workspace owner or an admin can change workspace prompts.

## Job packs

A job pack is a ZIP file with a `manifest.json` that lists rules and instructions for one or more domains. Six packs are built in. In settings you can install, turn on or off, export and delete packs.

An enabled pack applies in workspaces that its owner owns, when the domain matches. Depending on its scope it steers review, questionnaires, research, or all of them. The atelier uses only packs whose scope is all.

## Global library

Each person has one global library with its own folders. Its files can be searched from every workspace that the person owns, unless a workspace turns this off.

You can upload, add notes and web pages, move, trash, restore and purge files. Folders can be drafts, read-only or under legal hold. A document under legal hold survives emptying the trash.

## Sharing and access

- Share a workspace, folder or document with a registered user by email, as viewer, editor or admin. The person accepts or declines.
- Block a user from a folder or document.
- Set an expiry date.
- Create a share link with an optional password, use limit and lifetime.
- Open what others shared with you, ask questions about it, and edit it if your role allows.
- Read the log of access changes.

## Settings and security

| Tab | What it does |
|---|---|
| دامنه و پرامپت‌ها | Domains, prompts and job packs |
| مرکز امنیت | Vault keys, server indexing switch, identity-data masking tool, password, sign out everywhere, security log |
| موتور فارسی | Search profile, chunking options, search index and embedding model, built-in checks |
| مدل‌ها و اتصال‌ها | Answer, helper, vision and rerank models, and server connections |
| امنیت و شبکه | Allowed outbound hosts and the SearXNG address |
| افزونه‌ها (MCP) | MCP servers and their tools |
| عمومی و منابع | Motion setting, service status and counts |

The two offline switches, for the open workspace and for your global library, are at the top of the page.

The vault creates and rotates keys in the browser. **These keys do not encrypt documents**: document text is readable in the database, and the interface says so. The masking tool works on text you paste into it and does not change uploaded documents.

The built-in checks test the Persian text pipeline on fixed examples. They do not measure your documents or your model.

## MCP

You can register MCP servers that use Streamable HTTP, fetch their tool lists, allow tools one by one and run an allowed tool from the settings page with JSON arguments. No tool is allowed until you allow it. Research, the atelier and review do not call MCP tools.

## Glossary

| Term | Meaning |
|---|---|
| Workspace | A separate set of documents, conversations and outputs, with its own domain and access rules |
| Global library | A person's own documents, outside any workspace |
| Scope | The documents and folders that a question may search |
| Citation | A numbered link from a sentence in an answer to a passage |
| Passage (chunk) | A small piece of a document that search returns |
| Search index | The stored vectors made with one embedding model |
| Embedding model | The model that turns text into vectors for search by meaning |
| Reranker | A model that reorders search results |
| Offline mode | A switch that stops calls to outside hosts |
| Domain | A preset of role, terms, criteria and prompts |
| Job pack | A ZIP of rules that steers AI features |
| Artifact | An output made by the atelier |
| Connection | A saved address of a model server |
