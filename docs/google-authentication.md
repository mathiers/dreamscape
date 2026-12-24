# Google Authentication

## Configuration
- Android package: com.mathiers.dreamscape
- Google Sheets API
- Google Drive API
- OAuth scope: https://www.googleapis.com/auth/drive.file

## Implementation Requirements
- Register Android signing certificate SHA-1.
- Configure native Google Sign-In.
- Keep authentication optional for offline usage.
- Never store OAuth client secrets in the application.
- Handle expired sessions without losing local data.
