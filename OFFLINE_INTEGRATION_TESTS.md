# Offline Integration Test Examples

This document contains sample offline test scenarios for the packaged desktop application.

## Local-first Application Behavior
- Verify the app launches with no internet connection available.
- Verify the app loads the SQLite database from the local data directory.
- Verify existing patient records are displayed correctly while offline.
- Verify adding a new patient works and persists to the local database.
- Verify updating and deleting records work while no network is present.
- Verify file uploads (reports) are saved to local `uploads/` storage.

## Offline Load Sequence
- Start the app with airplane mode enabled.
- Confirm the UI does not hang waiting for backend or remote services.
- Confirm the home/dashboard page loads from local backend.
- Confirm the app shows only local storage status and does not report network errors for expected offline state.

## Offline Data Recovery
- Create a patient record while offline.
- Close the app and re-open it.
- Confirm the patient record still exists.
- Confirm `clinic.db` file size increased appropriately.

## Backup and Restore Offline
- Generate a backup while offline.
- Confirm the backup file is created locally and the app reports success.
- Restore the backup from the local backup file.
- Confirm patient data returns after restore.

## Installable App Offline Scenarios
- Install the NSIS installer on a fresh Windows machine with no internet.
- Launch the installed app immediately after install.
- Confirm the app can create its initial local database and admin account.
- Confirm the app does not require internet to open or save local data.

## Edge Cases
- Start the app while `backend` port 5000 is unavailable and confirm it can still function if configured to use local Electron backend.
- Verify the application does not attempt to contact external APIs in offline mode.
- Verify error messages remain user-friendly and do not display raw network stack traces.

## Suggested Automated Offline Test Steps
- Use a desktop automation tool (e.g. Spectron, Playwright Electron, or a manual checklist) to:
  1. Launch the packaged app.
  2. Disable network adapters.
  3. Perform login with local default admin credentials.
  4. Create/edit patient and visit records.
  5. Export or backup data.
  6. Close and re-open app to verify persistence.
