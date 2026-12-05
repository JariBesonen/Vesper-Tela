# Backend environment

Set `SESSION_SECRET` in `Backend/.env` to a cryptographically random value of at least 32 characters.

Generate a temporary local value in a shell instead of placing it in source control:

```bash
openssl rand -hex 32
```

Copy `Backend/.env.example` to `Backend/.env`, then set `SESSION_SECRET` to the generated value. The backend will refuse to start if `SESSION_SECRET` is missing, shorter than 32 characters, or uses a known placeholder value.
