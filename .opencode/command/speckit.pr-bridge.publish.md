---
description: Create a GitHub pull request using the generated pr-description, pr-checklist,
  and pr-summary artifacts
---


<!-- Extension: pr-bridge -->
<!-- Config: .specify/extensions/pr-bridge/ -->
# Publish PR to GitHub

Compose and publish a GitHub pull request by combining the three pre-generated spec artifacts (`pr-description.md`, `pr-checklist.md`, `pr-summary.md`) into a single PR body, then creating the PR via the `gh` CLI. This command assumes the three artifacts already exist — run `speckit.pr-bridge.generate`, `speckit.pr-bridge.checklist`, and `speckit.pr-bridge.summary` first if they are missing.

## User Input

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty). The user may specify:
- A base branch to merge into (e.g., `main`, `develop`) — defaults to `main` if not specified
- A draft flag (e.g., `draft`) — creates the PR as a draft
- A label list (e.g., `labels: feature, needs-review`)

## Prerequisites

1. Verify a spec-kit project exists by checking for `.specify/` directory
2. Verify git is available and the project is a git repository (`git status`)
3. Identify the current feature branch (`git branch --show-current`)
4. Verify the `gh` CLI is installed and authenticated (`gh auth status`)
5. Verify the three required artifacts exist:
   - `specs/{feature}/pr/pr-description.md` — PR title and main body
   - `specs/{feature}/pr/pr-checklist.md` — reviewer checklist
   - `specs/{feature}/pr/pr-summary.md` — executive change summary
   - If any artifact is missing, stop and instruct the user to run the corresponding command first

## Outline

1. **Identify feature and branch**:
   - Detect the current branch with `git branch --show-current`
   - Derive the feature ID from the branch name (e.g., `002-pet-gender` → feature directory `specs/002-pet-gender/`)
   - Determine the base branch: use user input if provided, otherwise default to `main`

2. **Read the three artifacts**:

   | Artifact | Role in PR body |
   |----------|----------------|
   | `pr-description.md` | Provides the PR title and the main body sections (Summary, What Changed, Spec Requirements, Implementation Approach, Task Completion, Test Plan) |
   | `pr-summary.md` | Appended as a collapsible "Change Summary" section for stakeholders and tech leads |
   | `pr-checklist.md` | Appended as a "Reviewer Checklist" section at the end of the PR body |

3. **Extract the PR title**: Read the first `# ` heading or a `**Title**:` line from `pr-description.md`. If no title is found, construct one following the convention: `feat: {feature description} (#{feature-number})`.

4. **Compose the final PR body**: Assemble the three artifacts into a single Markdown body in this order:

   ```markdown
   {Main body from pr-description.md — everything after the title line}

   ---

   <details>
   <summary>Change Summary (spec vs implementation)</summary>

   {Full content of pr-summary.md}

   </details>

   ---

   {Full content of pr-checklist.md}
   ```

5. **Push branch to remote if needed**:
   - Run `git status` to check if the branch has an upstream
   - If no upstream exists, run `git push -u origin HEAD`
   - If push fails, stop and report the error — do not proceed to PR creation

6. **Create the PR**:
   - Use `gh pr create` with a PowerShell here-string to pass the body safely:
     ```powershell
     gh pr create --title "{title}" --base {base-branch} --body @'
     {composed body}
     '@
     ```
   - If the user specified `draft`, add the `--draft` flag
   - If the user specified labels, add `--label "{label1},{label2}"`
   - Capture the output URL from `gh pr create`

7. **Output**: Report the result clearly:

   ```
   PR created successfully.

   Title:  {PR title}
   Branch: {feature-branch} → {base-branch}
   URL:    {GitHub PR URL}

   Artifacts used:
   - specs/{feature}/pr/pr-description.md
   - specs/{feature}/pr/pr-summary.md
   - specs/{feature}/pr/pr-checklist.md
   ```

## Rules

- **Never fabricate content** — the PR body must come exclusively from the three artifacts; do not add or invent sections
- **Always push before creating** — verify the branch is on the remote before calling `gh pr create`
- **Fail fast on missing artifacts** — if any of the three files is missing, stop immediately and name the missing file and the command to generate it
- **Respect user-specified base branch** — never assume `main` if the user explicitly provides a different target
- **Draft by default is off** — only add `--draft` when the user explicitly requests it
- **One PR per run** — if a PR already exists for the branch (`gh pr view` returns a result), report the existing PR URL and ask the user whether to update it or abort
- **Do not modify artifacts** — treat the three `.md` files as read-only inputs; never overwrite them during this command
