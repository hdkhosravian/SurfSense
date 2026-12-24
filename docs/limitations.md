# Limitations

What the application does not do yet, or does in a way that may surprise you. Delete an entry when you fix it.

## Accounts and access

- With self-registration off, which is the default, there is no screen and no route that creates further users. Turn `ALLOW_SELF_REGISTRATION` on while people register.
- `REQUIRE_API_AUTH=false` treats every request without a token as a local administrator. Never set it on a server that others can reach.
- An `AUTH_TOKEN_SECRET` shorter than 32 characters is replaced by a random one for each process, so sessions end at every restart.
- Vault keys do not encrypt documents. See [security](architecture/security.md).

## Documents and ingestion

- Image and audio files cannot be uploaded.
- If the embedding model fails, the document becomes ready and is found by keywords only.
- A PDF that never finishes parsing blocks later PDFs until the worker restarts.
- While an index is rebuilt into collections that are in use, a document can be missing from search for a moment.
- Keywords do not match words written with vowel marks or a stretched letter. Search by meaning still finds them.

- The register reads the company, the basis and the dates of a report only from fixed wordings on the first page. Other reports need a person to fill them in.
- The fields of a contract come from its first 14,000 and last 3,000 characters. Fields that stand elsewhere need a person.
- A link between two documents is proposed only when one names the number of the other. Laws that name each other by title need a person to add the link.
- The worth of a contract is its first amount. An amount that an amendment changed is named, not applied.
- Figures in running text, outside tables, take no part in calculations.
- A calculation handles one figure, or one ratio of two figures, per question. Conditions such as "without exemptions" are refused. A condition on the amount works for lists of rows, not for ratios, averages and rankings.
- Dates in English words, such as "31 December 2023", give a figure no period, so no calculation uses it.
- A question such as "which companies made a loss" is answered from passages, with a warning. "Net profit below zero, by company, in 1402" is calculated.
- Toman becomes rial. No other currency is converted, so a total over two currencies is refused.

## Answers

- The number check proves that a figure stands in the cited passage. It does not prove that the sentence describes the figure correctly.
- A question that names documents with `@` is answered even when the evidence is weak.
- A full review depends on the model to notice a passage. The random sample measures what it missed; without the sample the app makes no statement about it.
- A full review checks one criterion. Two conditions need two reviews.
- Offline mode does not accept a Compose service name as a model host. Use `host.docker.internal`, a loopback name or a permitted private address.

## Interface and API

- The interface proxy ends a request that does not stream after 120 seconds. A very long review or generation can fail with 502.
- Some routes have no screen: evaluation reports, review export, job pack creation, custom domain editing, global file replacement and the user profile.
- Settings such as `ACCESS_TOKEN_TTL_SECONDS`, `REFRESH_TOKEN_TTL_DAYS`, `DB_*` and `BLOB_*` are not passed to the Compose services. Add them in `docker-compose.yml` to use them.

## Code

- The first database migration builds tables from the current models, so it changes when the models change.
- ESLint reports 39 warnings from the newer React rules.
