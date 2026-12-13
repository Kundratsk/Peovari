# Frontend

This is the Next.js frontend for Peovari. For prerequisites, local setup, admin credentials, and a manual test flow, see the [repository README](../README.md).

Quick start from this directory:

~~~powershell
Copy-Item .env.example .env.local
npm ci
npm run dev -- --experimental-https
~~~

The API must be running at https://localhost:7082 before the site can load rental items or submit booking requests.
