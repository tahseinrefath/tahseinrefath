# Profile setup

This package generates a GitHub profile README. Nothing has been pushed.

## Preview

Open `preview.html` in a browser to see both themes. It references the cards in this folder; keep the folder structure intact. To refresh after editing, run `npm run render` and `node profile/preview.mjs`.

## Personalize

- Edit `profile/config.json` for your text, project URLs and links. Instagram and the Nehru Canteen repository have intentionally been left blank. AI Business Detective and Digital Lost & Found link to the live demos you supplied. Xtra Construction links to its repository.
- `profile/avatar.png` is your public GitHub profile photo, used for the square portrait. Replace it (or remove it and add `profile/avatar.jpg`) to change the portrait.
- Email is included in the public links. Remove it from `profile/config.json` if you do not want it public.
- GitHub stats, languages and contributions have no invented numbers: they display empty placeholders labelled “Sample data” until a successful fetch.

## Run locally

Requires Node.js 22 or newer:

```sh
npm ci
npm run render
npm run validate
node profile/preview.mjs
```

To fetch real public data, set a GitHub token with access to GitHub's GraphQL API in your terminal and run `npm run fetch` followed by `npm run render`. Never commit your token. `profile/data` is ignored by Git.

## Publish when ready

Create a **public** GitHub repository named exactly `tahseinrefath`. Copy these files into it (back up any existing README), then commit and push them yourself. The included workflow runs daily, on manual dispatch, and on configuration or renderer changes. In GitHub Actions, run **Profile cards** manually to populate the real data. If the workflow cannot commit, check that Actions has read/write workflow permission under the repo's settings. No GitHub personal token is stored in this project; the workflow uses GitHub's built-in token. Public contributions and repository visibility affect what the token can see.

The GitHub API's contribution count and commits cover the contribution calendar period; PR and issue counts are public totals, and stars/languages are aggregated from owned, public, non-fork repositories. The streak is computed from the returned contribution calendar, not all-time history. Language percentages are rounded to 100 squares. GitHub's image processing and browser settings may affect SVG animation; reduced-motion settings show the completed artwork without motion.
