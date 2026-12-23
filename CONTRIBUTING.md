# Contributing

1. For anything larger than a small fix, open an issue first and describe the problem.
2. Set up the project with [development](docs/guides/development.md).
3. Add a failing test, then the change that makes it pass.
4. Update the page in [`docs/`](docs/README.md) that describes what you changed.
5. Open a pull request. Say what changed, why, and how to test it.

Commit messages and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org/), for example `fix(ingestion): keep table headers across pages`.

Never commit `.env`, credentials, or real documents. Use invented data in tests.

Contributions are licensed under [Apache-2.0](LICENSE).
