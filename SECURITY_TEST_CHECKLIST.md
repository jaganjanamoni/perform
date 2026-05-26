# Security Test Checklist

## Authentication and Authorization
- [ ] Verify login rejects missing credentials
- [ ] Verify invalid credentials are rejected
- [ ] Verify valid JWT token grants access to protected routes
- [ ] Verify missing or malformed Authorization header returns 401
- [ ] Verify expired/invalid token returns 403
- [ ] Verify logout does not allow access to protected routes afterward
- [ ] Verify password change requires current password and strong new password

## Input Validation
- [ ] Verify required fields are enforced on login and patient forms
- [ ] Verify numeric fields reject invalid values (age, weight, amount)
- [ ] Verify text fields do not execute scripts or inject markup
- [ ] Verify file upload routes reject unsupported file types
- [ ] Verify backend rejects malformed JSON and invalid request body shapes

## Database Security
- [ ] Verify SQL injection payloads are not executed
- [ ] Verify foreign key constraints are enabled and enforce referential integrity
- [ ] Verify passwords are stored hashed, not plaintext
- [ ] Verify no sensitive data is returned in API error messages
- [ ] Verify database file permissions are restricted to the app user where possible

## File and Resource Access
- [ ] Verify `/uploads` only serves files from the designated uploads folder
- [ ] Verify requests cannot traverse outside allowed directories
- [ ] Verify static file serving does not expose `.env`, database, or config files
- [ ] Verify file downloads return correct MIME types and content headers

## Application Security Headers
- [ ] Verify `X-Content-Type-Options: nosniff` is present
- [ ] Verify `X-Frame-Options: DENY` is present
- [ ] Verify `X-XSS-Protection` is present
- [ ] Verify `Strict-Transport-Security` is present when HTTPS is used

## Dependency and Environment Checks
- [ ] Run `npm audit` for backend and frontend dependencies
- [ ] Verify no high-risk vulnerabilities remain unfixed
- [ ] Verify development-only packages are not included in production build
- [ ] Verify Electron and Node engine compatibility requirements are met

## Post-Deployment Security Validation
- [ ] Verify installed production app does not include source maps or debug-only artifacts
- [ ] Verify configuration files do not leak secrets
- [ ] Verify backups and export files do not expose sensitive patient data unintentionally

## Notes
- Automated security tests are a strong baseline, but manual review is also required for local file handling and Electron-specific risks.
