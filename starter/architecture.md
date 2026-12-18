# Architecture

A small retrieval module receives a fixture corpus and query. Corpus entries are revisioned. The latest revision controls whether a policy is eligible to answer, including when the latest entry is a retirement. The answer module consumes the selected policy and uses its source metadata as the citation.

The public cases check revision selection, retirement, deterministic ranking and the returned answer citation. Run `npm test` against the checkout to verify behavior. Node.js 22 and Git are the local runtime requirements. The corpus and citations are synthetic.

The account-paired CLI recreates its original Git baseline. This package also contains the project metadata for preparing a standalone copy.
