# GitHub setup

Repository: `alexnobl/schoolos`, **public** (D-025). Steps 2 to 5 run after step 1 and the owner's approval of milestone 0.

## Step 1: sign in with a code from your other device (owner)

`alexnobl` is signed in on another device. This computer uses another person's account, also in its browser. So approve the code **on the other device**, not here.

1. On this computer, open a PowerShell window and run:
   `gh auth login --hostname github.com --git-protocol https --web`
2. If it asks "Authenticate Git with your GitHub credentials?", answer **No**. So the other person's Git setup stays as it is.
3. It shows a code like `ABCD-1234`. Do not continue in the browser of this computer.
4. On the device where `alexnobl` is signed in, open `https://github.com/login/device`, check that the page shows **alexnobl**, type the code and approve.
5. Back here: `gh auth status` must list `alexnobl`.
6. Make the other account active again: `gh auth switch`. Our commands below always choose `alexnobl` by themselves.

Never type a code that somebody sent you. Use only the code from your own window. No password is typed on this computer. To remove the access later: `gh auth logout --user alexnobl`, and on GitHub: Settings → Applications → GitHub CLI → Revoke.

## Step 2: create the repository and send the first commit

Git Bash, in the project folder. The first two lines let only this folder use `alexnobl`.

```bash
git config --local credential.https://github.com.helper ''
git config --local --add credential.https://github.com.helper '!f() { echo username=alexnobl; echo "password=$(gh auth token --user alexnobl)"; }; f'
export GH_TOKEN="$(gh auth token --user alexnobl)"
[ "$(gh api user --jq .login)" = alexnobl ] || echo STOP
gh repo create alexnobl/schoolos --public --description "School platform with a learning loop: marks for each question become the right practice" --source . --remote origin
git push -u origin main
```

Only the branch `main` is sent. This is the only direct push to `main`.

## Step 3: settings

```bash
gh repo edit alexnobl/schoolos --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge --enable-wiki=false --add-topic education --add-topic fastapi --add-topic learning-analytics
gh api -X PUT repos/alexnobl/schoolos/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=false
gh api -X PUT repos/alexnobl/schoolos/vulnerability-alerts
gh api -X PATCH repos/alexnobl/schoolos --input - <<< '{"security_and_analysis":{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}'
```

## Step 4: show the prototype as a live page

```bash
gh api -X POST repos/alexnobl/schoolos/pages --input - <<< '{"source":{"branch":"main","path":"/"}}'
gh repo edit alexnobl/schoolos --homepage https://alexnobl.github.io/schoolos/prototype/
```

Then pin the repository: your GitHub profile → Customize your pins → schoolos.

## Step 5: protect `main` (free for a public repository)

```bash
gh api -X POST repos/alexnobl/schoolos/rulesets --input - <<'JSON'
{"name":"main","target":"branch","enforcement":"active",
 "conditions":{"ref_name":{"include":["refs/heads/main"],"exclude":[]}},
 "rules":[{"type":"deletion"},{"type":"non_fast_forward"},
  {"type":"pull_request","parameters":{"required_approving_review_count":0,"dismiss_stale_reviews_on_push":true,"require_code_owner_review":false,"require_last_push_approval":false,"required_review_thread_resolution":true,"allowed_merge_methods":["squash"]}}]}
JSON
```

The required check `ci` is added in milestone 1, slice 1, when it exists. Approvals are 0 because GitHub does not let you approve your own pull request, and Claude opens them with your account. The rule is still: Claude opens, **you merge**.

## Step 6: labels, milestones, issues, board

```bash
for l in area:core area:db area:security area:identity area:schools area:files area:web area:infra p0 p1 p2; do gh label create "$l" --force; done
for m in "1 Foundation" "2 Academic structure" "3 Curriculum" "4 Exams and marks" "5 Learning loop" "6 Daily operations" "Pilot" "7 Online assessment" "8 AI and retrieval" "9 Document vision" "10 Scale and automation"; do gh api repos/alexnobl/schoolos/milestones -f title="$m"; done
```

One issue for each slice of `MILESTONE_1.md`. Columns of the board: Backlog, Ready, In progress, Review, Done. The board needs one more right: `gh auth refresh -s project`.

## Step 7: files added in milestone 1, slice 1

Workflows, issue forms, pull request template, `CODEOWNERS`, `CONTRIBUTING.md`, `SECURITY.md`, Dependabot with a 14-day waiting time, release-please, CodeQL (free for public repositories).

## What public means

- Everybody can read the code, the plan and the security design. Good security does not depend on secrets in the design.
- There is no open licence. People may look, but they may not reuse the code. The owner can choose a licence later.
- No real school, child, customer, key or local path in any commit. Check before every push.
