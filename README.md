This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

### Create an admin (`scripts/create_admin.py`)

Admins (the RFP Response Team) can't sign up in the UI. This script sends the admin's name, email and password to `POST /api/admins`, which creates the admin only if no account with that email exists yet. Shippers create their own accounts at `/register`.

The endpoint is protected by a shared token. Set both variables in `.env` (or `.env.local` for Docker) and restart the app:

| Variable | Purpose |
|---|---|
| `AUTH_SECRET` | Signs the login cookie. Any long random string, e.g. `python -c "import secrets; print(secrets.token_urlsafe(32))"` |
| `ADMIN_SETUP_TOKEN` | Shared secret the script sends as a Bearer token. If it isn't set, `/api/admins` is disabled |

**Run** (uses only the Python standard library; the app must be running):

```powershell
$env:ADMIN_SETUP_TOKEN = "<same value as on the server>"
python scripts/create_admin.py --email ops@example.com --name "Ops Admin"
```

It prompts for the password (at least 8 characters), or reads `ADMIN_PASSWORD` if set. Options: `--url` (default `http://localhost:3000`), `--token` instead of the environment variable. It exits with an error and changes nothing when the email is already taken.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
