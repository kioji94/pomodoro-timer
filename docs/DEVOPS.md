# DevOps walkthrough

This document records each DevOps practice applied to the project and why. Use it as your lab notes.

## 1. Version control on two hosts

The same repository is pushed to GitHub and GitLab. Each host runs its own pipeline from its own config file (`.github/workflows/ci.yml`, `.gitlab-ci.yml`), so one commit proves the project builds on both platforms. See the README for the remote setup.

## 2. Automated tests

`tests/timer.test.js` uses Node's built-in test runner (`node --test`), so there is no dependency to install or audit. The timer logic is a pure state machine with an injectable clock, which lets the tests simulate 25 minutes instantly. Covered: defaults, start/stop/resume, session counter, long break after 4 sessions, skip, custom settings, input validation.

## 3. Static checks

`npm run check` verifies JS syntax in every file and that `index.html` keeps key accessibility markers (`lang`, viewport, live region, timer role, tablist, skip link). It is a cheap guard against accessibility regressions. Next step if you want more: add ESLint and axe-core/Playwright tests.

## 4. Containerisation

The Dockerfile is multi-stage. Stage one runs tests and the build, so a failing test means no image. Stage two is `nginx-unprivileged`, which runs as a non-root user on port 8080, and contains no Node or source code.

## 5. Security scanning (DevSecOps)

- **Trivy** scans the repository filesystem for vulnerable dependencies, misconfigurations (Dockerfile) and secrets. HIGH and CRITICAL findings fail the pipeline. Both pipelines run it.
- **Gitleaks** (GitLab pipeline) looks for committed secrets.
- GitHub Actions workflow permissions default to `contents: read` (least privilege). Pages deployment gets `pages: write` and `id-token: write` only in the deploy job.

Ideas to extend: pin action versions by commit SHA, add Dependabot or Renovate, enable GitHub code scanning and GitLab SAST.

## 6. Continuous delivery

On the default branch, after test, build, Docker and security jobs pass:

- GitHub: `actions/deploy-pages` publishes the `dist/` artifact.
- GitLab: the `pages` job moves `dist/` to `public/`, which GitLab Pages serves.

Pull requests and merge requests run everything except deploy.

## 7. Things to try

1. Break a test on purpose and confirm both pipelines go red and nothing deploys.
2. Add a fake secret in a file and watch the scan fail.
3. Compare run times of the two pipelines.
4. Push the image to GitHub Container Registry and GitLab Container Registry.

## Verification notes

The unit tests and static checks were run locally. The pipelines, Docker image and scans were written but not executed on GitHub or GitLab, so expect to adjust versions on first run (for example the Trivy action tag).
