# Caisson Confirmation Page (Static Deploy)

This is a ready-to-deploy static site for Vercel. No build tools required.

## Files
- `index.html` — Loads React from CDN and renders the confirmation UI
- `app.js` — Confirmation page logic (reads Calendly query params, builds ICS, etc.)
- `vercel.json` — Rewrites `/confirm` (and all routes) to `/` so your Calendly URL can be `.../confirm`

## Deploy (Vercel)
1. Create a new GitHub repo and upload these files, OR upload directly in Vercel (if manual upload is available on your account).
2. In Vercel, **Add New → Project → Import Git Repository**, select your repo, and **Deploy**.
3. Your live URL will look like: `https://<project>.vercel.app/confirm`
4. In Calendly: **Event → Confirmation Page → Redirect to external site**, paste that URL and check **“Pass event details to your redirected page.”**

## Test locally (optional)
Open `index.html` in a local server and append query params:
```
http://localhost:8080/confirm?invitee_full_name=Alex%20Morgan&invitee_email=alex@bank.com&event_type_name=Caisson%20%7C%20Intro%20Call&event_start_time=2025-11-12T16:30:00Z&event_start_time_timezone=America/Chicago
```
