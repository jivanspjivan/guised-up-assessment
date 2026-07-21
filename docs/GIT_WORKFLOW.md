# Git Workflow

This project uses a small Git Flow-style branching model.

## Permanent Branches

### `main`

- Default and stable submission branch.
- Contains only reviewed, tested code.
- Do not develop or commit directly on `main`.
- Merge into `main` only from `develop`, preferably through a pull request.
- Tag important demo/submission versions when useful.

### `develop`

- Integration branch for completed features and fixes.
- All short-lived work branches start from the latest `develop`.
- A change enters `develop` only after its relevant checks pass.

## Short-Lived Branches

Use lowercase, hyphenated, descriptive names:

- `feature/laravel-foundation`
- `feature/feed-ranking`
- `feature/mobile-feed-screen`
- `fix/search-empty-query`
- `docs/update-setup-guide`
- `test/feed-ranking-cases`

## Feature or Fix Flow

```text
main
  └── develop
        ├── feature/example
        └── fix/example
```

1. Update local `develop`:

   ```bash
   git switch develop
   git pull origin develop
   ```

2. Create a focused branch:

   ```bash
   git switch -c feature/short-description
   ```

3. Make and verify the change, then commit it:

   ```bash
   git add <specific-files>
   git commit -m "feat: describe the change"
   ```

4. Push the feature branch—not directly to `develop`:

   ```bash
   git push -u origin feature/short-description
   ```

5. Open a pull request from the feature/fix branch into `develop`.
6. Run automated checks and review the change before merging.
7. Delete the short-lived branch after it is merged.
8. When `develop` is stable and ready for submission, open a pull request from `develop` into `main`.

## Important Clarification

Do not push an unfinished feature directly to `develop`. Push its own branch, then merge it into `develop` through a pull request. This preserves review history and keeps both permanent branches safer.

Do not merge `develop` into `main` until the backend tests, mobile checks, SQL review, and documentation review pass.

## Suggested Commit Prefixes

- `feat:` new behavior
- `fix:` bug fix
- `docs:` documentation only
- `test:` tests only
- `refactor:` internal code improvement
- `chore:` tooling or configuration

## Recommended GitHub Protection

After the remote repository exists, configure `main` as the default branch and protect it:

- Require a pull request before merging.
- Require status checks to pass.
- Block force pushes and branch deletion.
- Prefer squash merging for small, focused branches.

Protect `develop` similarly if the repository settings allow it. For a solo assessment, GitHub may still allow the repository owner to approve or merge their own pull request depending on the selected rules.
