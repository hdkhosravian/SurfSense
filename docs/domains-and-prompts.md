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

Users can add their own profile on top of a built-in one through `/api/v2/domains/profiles`. Unset values come from the base.

## Prompt stages

| Stage | Used when |
|---|---|
| `research_system` | Setting the assistant's role and citation rules |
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
3. A saved template for the workspace, then for the user
4. The workspace's or custom domain profile
5. The built-in domain
6. The global default

## Variables

Templates use `{{name}}`. Only listed variables are replaced, once, so a value that contains `{{...}}` is not expanded again. `POST /api/v2/domains/prompts/preview` shows the final text without calling a model.

## Changing a built-in domain

Edit both [`backend/domain_profiles/presets.py`](../backend/domain_profiles/presets.py) and [`lib/domain-profiles/presets.ts`](../lib/domain-profiles/presets.ts). The backend uses the first, and the interface and preview use the second. Nothing checks that they match.
