# TeamFinder

TeamFinder is an ongoing personal project: an iOS-first app that helps people find a teammate for the same video game and talk through voice chat while playing.

I’m building it to become a full-stack engineer, with a particular focus on excelling at **Go**. The goal is to understand and implement a complete product—from HTTP APIs and authentication to concurrent matchmaking, real-time communication, a mobile client, and deployment.

## Version 1 goal

Deliver one complete user journey:

```text
Create an account → choose a game → find a teammate
    → both confirm within 30 seconds → join voice chat
    → mute/unmute or leave → search again
```

V1 targets one-to-one, game-specific matchmaking in arrival order, with support for **Civilization VI**, **Battlefield 6**, and **Ready or Not**. Users should be able to cancel a search, reset a password, and block another player. Blocked players must not be matched together. Reporting is planned for a future release.

The priority is a small, working end-to-end product. Features such as friends, rankings, text chat, and group matchmaking are outside V1.

## Architecture at a glance

| Component | Role |
|---|---|
| Go backend | HTTP APIs, authentication, matchmaking rules, and WebSocket notifications |
| PostgreSQL | Accounts, password-reset challenges, and reset grants |
| Redis | Temporary queues, match assignments, and confirmation deadlines |
| React Native + TypeScript, with Expo | Signup, login, session restoration, matchmaking, and voice-session UI |
| LiveKit Cloud / WebRTC | Authorized voice rooms and native microphone controls |
| Docker Compose | Local PostgreSQL, Redis, and Mailpit email capture |

The backend is a single service. Redis Lua scripts coordinate related matchmaking checks and updates atomically. WebSockets announce state changes; Redis remains the source of matchmaking state. The Go backend authorizes voice access and manages room cleanup; clients exchange audio through LiveKit rather than through the Go service.

## Current progress

Last updated: **December 4, 2026 (UTC)**.

Implemented and manually verified locally:

- **Backend authentication:** signup, Argon2id password hashing, JWT login, and protected profile retrieval, with accounts stored in PostgreSQL.
- **Matchmaking:** game listing, queue entry/cancellation, same-game pairing, a 30-second confirmation window, ready matches, and timeout/requeue behavior.
- **Real-time updates:** WebSocket notifications for pairing, readiness, cancellation, and timeout outcomes, plus idle/searching snapshots on reconnect.
- **Voice:** room-scoped tokens for ready-match participants, both participants joining the same LiveKit room, and two-way microphone audio using two browser tabs on one Mac.
- **Intentional leave:** ending the match releases both users' Redis assignments, closes the voice room, and revokes participant tokens. Repeated leave requests and rejection of saved tokens after revocation have been tested.
- **Mobile authentication:** signup with client-side validation, pending/error states, account-created confirmation, and return to sign-in. Login stores the access token in SecureStore; Redux manages shared authentication state, session restoration, authenticated screen selection, and logout.
- **Mobile matchmaking:** selectable game cards, a searching panel with cancellation, and a match-found panel with a confirmation countdown and waiting state. Game selection is disabled whenever matchmaking is not idle. Flows have been manually checked with two iOS Simulators.
- **Native voice UI:** the mobile client reaches the connected voice state and provides microphone status, mute/unmute, and intentional leave controls with pending/error feedback. Audible audio evidence remains the browser test described above; native two-device audio still needs verification.
- **Password-reset request and verification APIs:** emailed six-digit codes captured locally in Mailpit; generic request responses for registered and unregistered emails; ten-minute code expiry; replacement invalidation; and a five-failure limit. PostgreSQL stores an HMAC verifier rather than the readable code, using a reset-specific server secret.
- **Reset grants:** successful code verification atomically marks the challenge verified and creates a reset-only grant with its own ten-minute expiry. Only the SHA-256 token hash is stored; the readable random token is returned after commit with `Cache-Control: no-store`. Grant consumption during password change is the next implementation step.

The mobile code separates Expo Router route entries, feature screens, reusable UI, API calls, token storage, and session operations. Redux holds shared authentication/matchmaking state, TanStack Query handles fetched game data, and component state handles local UI interactions.

Recent live local checks covered successful reset verification, exact stored token-hash matching, replay rejection, persisted failed attempts, attempt-limit enforcement, replacement and expiry rejection, invalid inputs, and two simultaneous correct submissions producing exactly one grant. These checks exercised HTTP, Mailpit, and PostgreSQL. A focused verifier unit test file is also present; comprehensive automated coverage is not yet in place.

**V1 is not finished.** Password-change redemption and mobile password-reset screens are still pending, along with blocking and public deployment. Reset grants are not login tokens and do not authorize matchmaking.

The next steps are to finish password reset, then agree on unexpected-disconnect cleanup/recovery behavior, then address basic abuse protection for publicly reachable authentication endpoints. Session renewal and reporting are deferred to a future release. Production email delivery, native two-device audio verification, and deployment remain outstanding. Reset-request timing protection and background email processing are also deferred; generic responses alone do not eliminate timing-based account enumeration.

Development currently runs locally with the Go backend on the host and PostgreSQL, Redis, and Mailpit in Docker Compose. Mailpit captures development email at `127.0.0.1:1025`; its inbox is available at `http://localhost:8025`. Local email capture does not establish delivery to a real email provider.
