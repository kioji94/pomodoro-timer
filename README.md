# Pomodoro Timer

[![GitHub CI](https://github.com/kioji94/pomodoro-timer/actions/workflows/ci.yml/badge.svg)](https://github.com/kioji94/pomodoro-timer/actions)
[![GitLab pipeline](https://gitlab.com/it-engineer-group/pomodoro-timer/badges/main/pipeline.svg)](https://gitlab.com/it-engineer-group/pomodoro-timer/-/pipelines)

A small, accessible Pomodoro Timer built with plain HTML, CSS and JavaScript (ES modules). No runtime dependencies and no build tools needed. It is also a DevOps practice project: tests, a Dockerfile, security scans and a CI/CD pipeline that runs on **both GitHub Actions and GitLab CI**.

![Desktop](docs/screenshots/desktop.png)

## Features

| Requirement | Where |
| --- | --- |
| Start, stop and resume the timer | `PomodoroTimer.start/stop` in `src/js/timer.js` |
| Configurable intervals (defaults 25 / 5 / 15, long break after 4 work sessions) | Settings dialog, `src/js/settings.js` |
| Shows current session type (Work, Short Break, Long Break) | `#session-label` and tabs |
| Tracks completed work sessions | `#session-count` |
| Sound when a session ends | `src/js/sound.js` (Web Audio chime, can be turned off) |
| Responsive on desktop and mobile | `src/css/styles.css` |
| Accessible | Keyboard shortcuts, ARIA roles, live region, skip link, focus styles, reduced motion |
| State management and modular code | Pure state machine `timer.js`, separate settings, sound, UI and wiring modules |

Extras: settings saved in `localStorage`, the page title shows the countdown, optional browser notification, drift-free timing (uses the wall clock, so background tabs stay accurate).

## Project layout

```
index.html
src/
  css/styles.css
  js/
    timer.js      state machine (no DOM, fully unit tested)
    settings.js   validation + localStorage
    sound.js      end-of-session chime
    ui.js         DOM rendering
    main.js       wires everything together
tests/timer.test.js   unit tests (node:test)
scripts/              serve, build, check
Dockerfile
.github/workflows/ci.yml
.gitlab-ci.yml
docs/                 screenshots and the DevOps walkthrough
```

## Run locally

Requires Node.js 20 or newer. There is nothing to install.

```bash
npm start        # http://localhost:8080
npm test         # unit tests
npm run check    # syntax + accessibility markers check
npm run build    # copies the site to dist/
```

## Keyboard shortcuts

`Space` start/stop, `R` reset, `S` skip. All controls are reachable with `Tab`.

## Docker

```bash
docker build -t pomodoro-timer .
docker run --rm -p 8080:8080 pomodoro-timer
```

The image is multi-stage: tests run during the build, and the final image is `nginx-unprivileged` (non-root) serving only the built files.

## CI/CD pipelines

Both pipelines have the same stages so you can compare them.

| Stage | GitHub Actions (`.github/workflows/ci.yml`) | GitLab CI (`.gitlab-ci.yml`) |
| --- | --- | --- |
| Test | `test` job, Node 20 and 22 matrix | `test` job |
| Build | `build` (artifact) and `docker` | `build` (artifact) and `docker-build` |
| Security | Trivy filesystem scan (HIGH/CRITICAL fail the build) | Trivy scan and Gitleaks secret detection |
| Deploy | GitHub Pages via `deploy-pages` | GitLab Pages via the `pages` job |

More detail on each step is in [docs/DEVOPS.md](docs/DEVOPS.md).


## License

MIT
