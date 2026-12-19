# Local Business Websites

Modern website redesigns for local businesses whose current sites are outdated.

## Structure

```
clients/          One folder per business (e.g. clients/joes-pizza/)
  <client>/
    site/         The new website (what gets deployed)
    notes.md      Contact info, current site URL, what's wrong with it, status
templates/        Reusable starter sites to copy for new clients
```

## Workflow

1. Find a business with an outdated site; copy `clients/_example` to `clients/<business-name>`.
2. Fill in `notes.md` (current URL, problems, contact, status).
3. Build the redesign in `site/`, starting from a template.
4. Deploy a preview (e.g. GitHub Pages / Netlify / Vercel) to show the owner.
5. Pitch, then hand off or host once they agree.
