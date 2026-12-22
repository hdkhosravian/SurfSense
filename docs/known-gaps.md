# Known gaps

These are places where the interface or a setting suggests something the code does not do. When you fix one, delete its entry.

## Model settings do not reach the backend

The settings screen saves models as `ragConfig.utilityLlm`, `visionParseLlm`, `reranker` and `embeddingIndexes`. The backend reads flat names instead: `llmBaseUrl`, `llmModelId`, `embeddingBaseUrl`, `embeddingModelId`, `vlmModelId`, `rerankerBaseUrl` and `rerankerModelId`. Nothing translates between them. Saved connections and the five model slots are stored but not used for model calls either.

The research screen also sends its own `ragConfig` with every question, and a non-empty one replaces the workspace's. So a question asked in the interface cannot use a local model or an embedding model, even when the workspace has them configured through the API. It searches by keyword. The atelier, clause review and questionnaires do use the workspace's configuration.

## The offline switch does not change the workspace

The switch in settings changes a user preference. Each workspace has its own `airGapped` flag, on by default, and the stricter value wins. Turning the switch off therefore does not let a workspace use Gemini. Change the workspace through the API; see [connecting models](configuration.md#models).

## The vault does not encrypt documents

The vault creates, wraps, rotates and locks keys in the browser. No screen uses those keys to encrypt documents, conversations or outputs, although the interface says it does. Postgres and the blob store hold them in readable form. See [security](security.md#vault).

What the vault does change: when server indexing is off, the backend refuses new uploads to that workspace and removes its entries from Qdrant.

## Personal-data redaction is only a demonstration

The redactor in `lib/vault-crypto/` runs on the sample text in the security screen. Uploads are not redacted. `piiRedactionMode` is stored but does not change ingestion.

## Preview mode and the backend differ

The preview has a stricter password rule than the backend. See [frontend](frontend.md#preview-mode).
