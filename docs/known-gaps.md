# Known gaps

These are places where the interface or a setting suggests something the code does not do. When you fix one, delete its entry.

## Thirty-nine places break the new React rules

`eslint-plugin-react-hooks` 7 adds rules for code that the React Compiler can optimise, such as no `setState` directly inside an effect. The interface was written before them and breaks them in 39 places in 21 files. The rules are set to warn in `eslint.config.mjs`. The code works; rewrite those effects before you turn the compiler on.

## Three versions are not the newest

- TypeScript is 6.0, not 7: `eslint-config-next` 16.5 accepts TypeScript below 6.1.
- The backend image is Python 3.14, not 3.15: `onnxruntime`, which `pymupdf` needs, has no wheel for 3.15 yet.
- Indexes that were created before collections were shared keep their own three collections.

Other decisions that limit what the system does are explained in [architecture](architecture.md#why-the-server-can-read-documents).

## Keywords do not match words written with vowel marks

Stored text is never normalised, and a word is indexed as it is written. A question word matches its Arabic and Persian letter forms, with and without the half-space, but not «مُدیر» with a vowel mark or «مـدیر» with a stretched letter. Such a passage is still found by meaning when an embedding model is configured. To match by keyword too, fold these marks where words are split, in `tokenize_zero_norm`, and reindex.

## A document can be missing from search for a moment during a rebuild

When an index is rebuilt into the collections that are already in use, the vectors of each document are deleted and then written again. Qdrant has no transaction over the two steps, so a search in that moment does not find the document; a failed write is retried. To close the gap, write the new points first under a build number and delete the older ones afterwards.

