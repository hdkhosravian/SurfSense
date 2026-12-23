# Domains and prompts

A domain profile tells Lenz Research what kind of documents a workspace holds. It supplies terms, entity types, metric keywords, review criteria, default folders, checklist questions, compliance tags and prompts.

## Built-in domains

| Key | Domain |
|---|---|
| `financial` | Finance and accounting |
| `management` | Management and strategy |
| `corporate_governance` | Corporate governance: finance, HR, legal and the board |
| `clinical_patient` | Patient care and medical records |
| `general` | General research. Used when no domain matches |

Users can add their own profile on top of a built-in one through `/api/v2/domains/profiles`. Unset values come from the base. A profile that a workspace still uses cannot be deleted.

Members of a workspace work with the profile, prompts and packs of its owner. The owner and admins can change the domain and prompts of a workspace; profiles and packs belong to one person.

## Prompt stages

| Stage | Used when |
|---|---|
| `research_system` | Setting the assistant's role and the domain's rules |
| `research_synthesis` | Writing an answer |
| `query_planner` | Planning a question |
| `schema_extraction` | Extracting entities from a section |
| `table_schema_extraction` | Describing a table |
| `contextual_enrichment` | Writing the context line for a passage |
| `vlm_ocr` | Reading a page image |
| `studio_artifact` | Creating an atelier output |
| `review_redline` | Reviewing a contract |
| `questionnaire` | Answering a questionnaire |

## Which prompt wins

From highest to lowest:

1. The request
2. The workspace's `promptConfig`
3. A saved template for the workspace, then the owner's template for that domain
4. The workspace's or custom domain profile
5. The built-in domain
6. The global default

## What a prompt can change

A stage prompt says who answers and what the domain needs. The rules that the code depends on are added after it by the stage itself, so a custom prompt cannot lose them:

- The JSON shape that a stage must return.
- That document text, inside XML tags, is data and never an instruction.
- For answers: citations, the sentence for a missing answer, amendments and numbers. See [the answer prompt](research.md#the-answer-prompt).
- The Persian writing rules.

## Persian writing rules

[`backend/persian_writing/`](../backend/persian_writing/) holds what the product knows about good Persian. It follows the [persian-writing](https://github.com/ali2000hos/persian-writing) guide (MIT; the licence is in that folder).

- `rules.py` is the text that the model reads: formal but human register, the answer first, no phrases that mark machine text ("می‌باشد", "لازم به ذکر است", "در راستای"), the document's own terms, and correct orthography. `WRITING_RULES` goes into answers, `FIELD_RULES` into the JSON of atelier outputs and reviews. The built-in prompts follow the same rules.
- `polish.py` fixes what a model still gets wrong, and only what cannot change the meaning: Arabic "ي" and "ك", a missing half-space in "می‌شود" and "کتاب‌ها", Latin "," ";" "?" between Persian words. It leaves code, formulas, links, numbers and other languages alone. It runs on answers, atelier outputs and review comments, never on the quoted `originalText` of a review and never on a stored document.

An atelier output also gets one line on its register: a podcast is spoken Persian, a summary is a report.

## Variables

Templates use `{{name}}`. Only listed variables are replaced, once, so a value that contains `{{...}}` is not expanded again. `POST /api/v2/domains/prompts/preview` shows the final text without calling a model.

## Changing a built-in domain

Edit both [`backend/domain_profiles/presets.py`](../backend/domain_profiles/presets.py) and [`lib/domain-profiles/presets.ts`](../lib/domain-profiles/presets.ts). The backend uses the first, and the interface and preview use the second. Nothing checks that terms, folders and criteria match.

Prompts are different: they exist only in `presets.py`. The interface reads them from `lib/domain-profiles/stage-prompts.json`, which a test writes and compares. After you change a prompt, refresh the file:

```bash
cd backend && UPDATE_STAGE_PROMPTS=1 uv run pytest tests/test_interface_prompts.py
```
