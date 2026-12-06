# RT LEARNIX Web

## What this web version currently does
- Uses the existing Firebase project `rt-learnix`.
- Signs in anonymously (matching the Android source project).
- Reads the Firestore `notes` collection in real time.
- Searches title, class, subject, and chapter.
- Adds note metadata and HTTPS Google Drive/Docs links.
- Opens shared links in Google Drive.

## Run locally
1. Install Node.js (18 or newer).
2. Extract this ZIP.
3. Open a terminal in this folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite.

## Firebase checklist
1. In Firebase Authentication > Sign-in method, enable Anonymous.
2. Ensure Cloud Firestore is created.
3. Publish the Firestore rules from the Android project, after reviewing them.
4. In Firebase Authentication > Settings > Authorized domains, add your deployed website domain.

## Deploy
Push this folder to a GitHub repository, import it into Vercel, and deploy with:
- Build command: `npm run build`
- Output directory: `dist`

## Important limitations and safety
- This version stores Google Drive/Docs links; it does not upload files directly to Google Drive.
- It follows the current Android MVP's anonymous-auth and public-read model. Anyone can read notes; anonymous authenticated visitors can submit notes.
- Google Drive links must be shared with appropriate viewer access for other students to open them.
- Before a public launch, review Firestore rules, add abuse protection/App Check and consider moderation. Do not put service-account private keys in this frontend.
- The Firebase web API key is client configuration, not a password. Restrict it appropriately in Google Cloud API key settings after testing.
