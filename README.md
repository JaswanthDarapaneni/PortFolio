# Jaswanth Darapaneni – Portfolio

All content lives in `data/portfolio.json`. Edit that file to change the site. No HTML or JS edits are needed.

## Main fields
- `name`, `headline`, `titles` (typed animation), `summary`, `traits`
- `location`, `email`, `phone`, `resumeUrl` (the Download CV button), `profileImage`
- `theme.accent` / `theme.accent2`: brand colours
- `sections`: set any section to `false` to hide it (about, skills, experience, education, projects, contact)
- `social`: links shown in the contact section
- `skillGroups`: each has a `weight` (the pie slice, in %) and a list of `skills`. Keep the weights summing to 100.
- `experience`: `start` and `end` as "YYYY-MM"; set `end` to `null` for the current job. Years of experience are calculated from these dates.
- `education`, `projects`: `category` is `fullstack` or `backend` (used by the filter buttons). Projects can use `image` or `video`.

## Running locally
Serve the folder over HTTP, not by opening the file directly, because the browser blocks loading the JSON from `file://`:

    python3 -m http.server 8000

Then open http://localhost:8000.

## Deploying
Any static host works, such as Vercel, Netlify or GitHub Pages. Upload the whole folder.
