# Secure CRM deployment

## Architecture
The CRM UI is served by Apps Script HTML Service. GitHub Pages must not host authenticated CRM pages or customer records. Google Identity Services supplies a Google ID token. Apps Script verifies it server-side against Google's tokeninfo endpoint and the configured OAuth client ID, then checks the email against the Users sheet. A random session is stored in Apps Script Cache for up to six hours. Every data method checks that session and role.

## Roles
- ADMIN: all CRM data and user access.
- MANAGER: all leads, content administration and user directory view.
- COUNSELLOR: only leads assigned to their authenticated Google email; approved current content.
- OPERATIONS: read-only bootstrap data in this first secure release.

## One-time setup
1. Create a Google Cloud project and configure the OAuth consent screen. Add staff accounts as test users until the consent screen is verified/published.
2. Create an OAuth 2.0 Web application client ID for Google Identity Services. Use the Apps Script web app origin/URI as authorised origin where the OAuth console requires it. The client ID is public; never commit a client secret.
3. Create a project at https://script.google.com. Copy files from this folder into Apps Script as Code.gs, Login.html, App.html, Styles.html and Client.html. Enable the appsscript.json manifest in Project Settings and paste the manifest.
4. In Apps Script → Project Settings → Script properties, set GOOGLE_CLIENT_ID to the OAuth Web client ID and ADMIN_EMAIL to the first administrator's Google account.
5. Run setupCrm() once in the Apps Script editor and approve permissions. It creates the private Google Sheet and initial ADMIN user. Do not share that Sheet with counsellors.
6. Deploy → New deployment → Web app. Execute as Me. Who has access: Anyone. Google ID token verification and the CRM allowlist are the app's access gate. Copy the /exec URL.
7. Open the /exec URL and sign in with ADMIN_EMAIL. Add staff using User access. Staff passwords are managed by Google; this CRM stores no passwords.
8. Keep the GitHub Pages CRM landing page closed until the deployment URL has been configured as its redirect. The Apps Script /exec URL is the secure app endpoint.

## Security
- Customer records and the spreadsheet ID are not committed to GitHub.
- Google ID token audience and verified email are checked server-side. User allowlist and active status are checked at login and every API call.
- Counsellors only receive leads assigned to their authenticated email. Assign leads using the exact staff Google account email.
- Sessions expire after up to six hours; deactivation and role changes are checked on every API call.
- The previous localStorage CRM is disabled at /crm/. Its local browser data is not migrated automatically.
- This first secure cut does not yet include WhatsApp Business Platform integration or detailed activity UI. Apps Script and Sheets are appropriate for a modest team; add concurrency controls, audit retention and tested backups before scaling.
