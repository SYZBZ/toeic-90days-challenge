# Contributing

Thanks for helping improve `toeic-90days-challenge`.

## Good First Areas

- Basic Mode UX and local-first learning flow
- Reading practice quality for Part 5/6/7
- Accessibility, copy, and mobile polish
- Test coverage for guest mode and local persistence
- Firebase sync, import/export, and migration safety

## Local Setup

1. `npm install`
2. Copy `.env.example` to `.env`
3. Optional: fill Firebase / Gemini / TTS / Vertex keys for cloud features
4. `npm run dev`

If you do not configure Firebase, the app should still open in `Basic Mode` and allow local practice for the reading flow.

## Before Opening a PR

1. Keep changes focused.
2. Run `npm test`
3. Run `npm run build`
4. Describe user-visible behavior changes and any config requirements.

## Scope Notes

- `legacy/` is preserved for migration/reference. Avoid broad cleanup PRs there unless the change specifically targets legacy behavior.
- Prefer improving shared components and services over one-off page hacks.
- If a feature needs cloud-only behavior, add or preserve a graceful Basic Mode fallback whenever practical.

## Pull Request Checklist

- What problem does this change solve?
- How did you verify it?
- Does it work in Basic Mode?
- Does it change any required secrets, Firebase rules, or deployment assumptions?
