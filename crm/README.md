# Sampada Village CRM — Release 1

A mobile-friendly, no-build CRM workspace served from GitHub Pages at `/crm/`.

## Included
- Lead master: Farm Stay / Farm Purchase, project, source, stage, counsellor, notes, next follow-up and WhatsApp consent.
- Follow-up log: outcome, notes, contact date and next action.
- WhatsApp click-to-chat: opens a prefilled one-to-one message; it does not read incoming WhatsApp messages or send messages automatically.
- Content library: project, lead type, format, nurturing attempt, approval, effective/expiry dates, message and Drive URL.
- Pipeline: separate Farm Stay and Farm Purchase views.
- Counsellor directory, dashboard, search, filters and JSON export backup.

## Important data and privacy limitation
This release stores records in the browser's local storage on the device/browser where they are entered. It is **not a shared multi-counsellor database**, does not sync between devices, and is not protected by a login. Anyone with access to that browser profile may access its data. Do not enter sensitive identity, payment, medical or banking data. Export backups regularly and store them securely. GitHub Pages is static hosting and cannot provide private authentication.

## WhatsApp
The WhatsApp action opens `wa.me` with a prefilled message. The counsellor reviews and sends it manually. The app does not connect to WhatsApp Business Platform, import inbound chats, show delivery/read status, or automate campaign sends. For production automation, connect the official WhatsApp Business Platform through a secure backend and use approved templates and opt-in records.

## Content governance
Keep current rates, discounts and offers marked Approved only after internal verification. Set effective and expiry dates. Store brochures/media in a controlled Google Drive folder and paste the share URL. This browser-only release does not enforce role-based approval permissions.

## Publish
The folder is deployed with the existing GitHub Pages root site. After the commit is published, open:
`https://www.sampadavillage.com/crm/`

## Next production step
Move the data store to a secured shared backend (e.g. Google Sheets + Apps Script with verified staff access, or a database with authentication), then add WhatsApp Business Platform webhook integration. Do not put API secrets in this public repository.
