# Setting up an automated Claude PR reviewer on your own repository

This repo uses [Claude Code GitHub Actions](https://github.com/anthropics/claude-code-action)
to review every pull request automatically. This guide walks you through setting up the
same thing on **your own project repository**, and lists the two pitfalls we hit so you
do not have to rediscover them.

## What you get

Two workflows, both living in `.github/workflows/`:

| Workflow                 | Trigger                                            | What it does                                                                 |
| ------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `claude-code-review.yml` | Every PR (opened, updated, reopened)               | Claude reviews the diff and posts review comments automatically               |
| `claude.yml`             | Anyone writes `@claude ...` in an issue/PR comment | Claude answers the question or performs the requested task on that issue/PR  |

You can copy both files from this repository as a starting point.

## Prerequisites

- Admin access to your GitHub repository (you need to install a GitHub App and add a secret).
- A Claude subscription (Pro/Max) **or** an Anthropic API key. The workflows in this repo
  use a subscription OAuth token; if you use an API key instead, see the
  [official docs](https://code.claude.com/docs/en/github-actions) for the
  `anthropic_api_key` variant.

## Recommended setup: `/install-github-app`

The fastest path is to let Claude Code do the wiring for you:

1. Open a terminal in a clone of **your** repository and start `claude`.
2. Run `/install-github-app` and follow the prompts. This will:
   - install the [Claude GitHub App](https://github.com/apps/claude) on your repository,
   - create the `CLAUDE_CODE_OAUTH_TOKEN` repository secret for you,
   - open a PR against your repo adding the two workflow files.
3. Review and merge that PR (but first read "Pitfalls" below).

## Manual setup (if the installer is not an option)

1. Install the [Claude GitHub App](https://github.com/apps/claude) and grant it access
   to your repository.
2. Generate a token: run `claude setup-token` in your terminal and copy the resulting
   OAuth token.
3. In your repository: **Settings → Secrets and variables → Actions → New repository
   secret**, name it `CLAUDE_CODE_OAUTH_TOKEN`, paste the token.
4. Copy `.github/workflows/claude-code-review.yml` and `.github/workflows/claude.yml`
   from this repository into yours, commit them on a branch, and open a PR.

## Pitfalls (both hit in this repo, see PR #6)

### 1. The first PR will NOT get a review, and that is expected

`claude-code-action` refuses to run unless the workflow file on the PR branch is
**identical to the version on the default branch**. This is a security guard: without it,
anyone could modify the workflow inside a PR and make the action run arbitrary code or
leak secrets.

Consequence: on the very PR that introduces the workflow, the job ends green but the
action is skipped with this warning in the log:

> Workflow validation failed. The workflow file must exist and have identical content to
> the version on the repository's default branch. If you're seeing this on a PR when you
> first add a code review workflow file to your repository, this is normal and you
> should ignore this error.

Do not debug this. Merge the PR, then open any small follow-up PR: that one gets the
automatic review. The same applies later whenever a PR *changes* the workflow file: the
old version from the default branch is what runs.

### 2. The installer's commit messages fail commitlint

If your repo enforces Conventional Commits in CI (this one does), note that
`/install-github-app` creates commits like `"Claude Code Review workflow"`, with no
type prefix. The `conventions` job will fail with `type-empty` / `subject-empty`.

Fix: reword the commits on the PR branch before merging, e.g.:

```bash
git fetch origin <installer-branch>
git checkout <installer-branch>
git reset --soft origin/main
git commit -m "ci: add Claude PR assistant and code review workflows"
git push --force-with-lease origin <installer-branch>
```

## Verifying it works

1. Merge the setup PR into your default branch.
2. Open a small test PR (a README typo fix is enough).
3. Within a minute or two the **Claude Code Review** workflow should run and Claude
   should leave a review comment on the PR.
4. Test the second workflow by commenting `@claude what does this PR change?` on any PR
   or issue.

## Customising the reviewer

Both workflow files contain commented-out options: restricting the review to certain
paths, filtering by PR author, or passing a custom prompt. See the
[claude-code-action usage docs](https://github.com/anthropics/claude-code-action/blob/main/docs/usage.md)
for the full list. Keep in mind pitfall #1: any change to the workflow file only takes
effect after it lands on the default branch.
