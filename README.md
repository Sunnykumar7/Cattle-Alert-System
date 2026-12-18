# Cattle Alert System - Backend

An Android-based cattle reporting and road safety alert system using GPS, Node.js, MongoDB, MapLibre, and Firebase Cloud Messaging.

## Run locally

Requires Node.js 20 or newer.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGO_URI` and any optional API credentials.
3. Configure Firebase credentials using `FIREBASE_SERVICE_ACCOUNT_JSON`, Google Application Default Credentials, or a local `firebase-service-account.json` file.
4. Start the server with `npm start`.

The server listens on `PORT` (default `5000`) and binds to `0.0.0.0`.

## Deployment notes

Deploy this folder as the Node.js service root. Configure environment variables in the hosting provider; do not upload `.env` or Firebase credential files. `MONGO_URI` is required. Set `FIREBASE_SERVICE_ACCOUNT_JSON` to the complete service-account JSON when the host does not provide Google Application Default Credentials. `GROQ_API_KEY` enables AI report analysis.

Uploaded images are written to `UPLOAD_DIR` (default `uploads`). Use a persistent disk or external object storage on hosts with ephemeral filesystems; otherwise images may disappear after a restart or redeployment.
