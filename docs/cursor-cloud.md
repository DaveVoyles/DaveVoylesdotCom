# Cursor Cloud vs Mini

Cloud: `scripts/setup-cursor-cloud.sh` runs `make test` (content gates, no live Pages deploy).

Mini / local: `git submodule update --init --recursive`, `make preview` / `make build` (Hugo + PaperMod), Pages deploy from CI.

Do not put site secrets or a local MainVault path into the Cloud environment.

GitHub Actions: there is no separate Cursor Cloud job. The required pull-request `build` check (`.github/workflows/site-build.yml`) runs `make check` and `make test` on the self-hosted `pr-ci` macOS runners, the same gates this script proves. The old `cursor-cloud-setup` workflow was removed on 2026-12-01.
