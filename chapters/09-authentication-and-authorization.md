[Course home](../README.md) | Previous: [Chapter 8](08-caching.md) | Next: [Chapter 10](10-security-hardening.md)

# Chapter 9: Authentication and authorization

Authentication proves who is calling, authorization decides what they may do, and an API needs both on every request.

## 9.1 Two different questions

| Aspect | Authentication | Authorization |
| --- | --- | --- |
| Question | Who are you? | Are you allowed to do this? |
| Failure code | 401 | 403 |
| Example | This token belongs to user 7 | User 7 may read order 9 only if it is theirs |

REST is stateless, so credentials travel with every request, almost always in the `Authorization` header.

## 9.2 Authentication schemes

| Scheme | How it works | Good for | Watch out for |
| --- | --- | --- | --- |
| API key | A long random string sent in a header | Server-to-server calls. Identifying an app. | It names an app, not a user. It never expires unless you build that. |
| HTTP Basic | `Authorization: Basic` plus base64 of `user:password` | Internal tools and quick tests | Base64 is not encryption. The password travels on every call. |
| Session cookie | The server keeps a session and the browser sends a cookie | Web apps on the same site as the API | Needs server-side state and CSRF protection |
| Bearer token | `Authorization: Bearer <token>` | Most modern APIs | Whoever holds the token is the user, so keep lifetimes short |
| OAuth 2.0 | A protocol for obtaining bearer tokens without sharing passwords | Third-party access, mobile apps, single-page apps, “sign in with” buttons | Many moving parts. Use a well-tested library. |
| Mutual TLS | Client and server both present certificates | High-security traffic between services | Certificates must be issued and rotated |

## 9.3 JSON Web Tokens

A JWT is three base64url parts joined by dots: `header.payload.signature`.

| Part | Holds | Example |
| --- | --- | --- |
| Header | The token type and signing algorithm | `{"alg": "RS256", "typ": "JWT"}` |
| Payload | Claims about the user and the token | `{"sub": "user_7", "exp": 1798765200, "scope": "books:read"}` |
| Signature | Proof that the header and payload were not altered | Created with the issuer’s private key |

The standard claims are `iss` (who issued it), `sub` (who it is about), `aud` (which API it is for), `exp` (when it expires), `iat` (when it was issued) and `jti` (a unique ID).

An API can verify a JWT with only the issuer’s public key, without a database lookup. That fits stateless design and scales well. The price is that a JWT is hard to revoke before it expires.

The payload is encoded, not encrypted, so anyone holding the token can read it. Never put secrets in it.

Validate a JWT in this order.

1. Verify the signature with a key you trust.
2. Accept only the algorithms you expect, and reject `alg: none`.
3. Check that `exp` is in the future.
4. Check that `iss` and `aud` match your API.
5. Only then read the other claims.

Keep access tokens short lived, around 5 to 15 minutes. A longer-lived refresh token fetches new access tokens, so a leaked access token dies quickly. Refresh tokens should rotate: each use returns a new one and cancels the old one.

The alternative to a JWT is an opaque token, which is a random string. The API must look it up to learn what it means. That costs a lookup on every call but makes revocation instant.

In a browser, an `HttpOnly`, `Secure`, `SameSite` cookie is a safer place for a token than `localStorage`, because page scripts cannot read it.

## 9.4 OAuth 2.0

OAuth 2.0 (RFC 6749) lets a user give an app limited access to their data without giving the app their password.

Think of a hotel. You show your ID once at the front desk. The desk gives you a key card that opens your room and the gym, and stops working at checkout. The door locks never see your ID. They only check the card. The front desk is the authorization server, the card is the access token, the doors are the API, and “room and gym” are the scopes.

| Role | Who it is | Bookstore example |
| --- | --- | --- |
| Resource owner | The user | You |
| Client | The app that wants access | A reading-tracker app |
| Authorization server | Logs the user in and issues tokens | `auth.example.com` |
| Resource server | The API that holds the data | `api.example.com` |

| Flow | Use it for | Status |
| --- | --- | --- |
| Authorization code with PKCE | Any app with a user: web, mobile, single-page | The default choice |
| Client credentials | One service calling another, with no user | Current |
| Device code | TVs, command-line tools and other devices without a browser | Current |
| Refresh token | Getting a new access token without asking the user again | Current |
| Implicit | An old flow that returned tokens in the URL | Do not use. Dropped from OAuth 2.1. |
| Password | The app collects the user’s password itself | Do not use. Dropped from OAuth 2.1. |

The authorization code flow with PKCE runs in seven steps.

![Animation: the seven steps of the OAuth authorization code flow with PKCE, between the user, the authorization server, the app and the API.](../assets/oauth-pkce.svg)

Steps 2 to 4 travel through the user’s browser. Steps 5 to 7 are direct calls from the app.

1. The app creates a random secret, the `code_verifier`, and hashes it into a `code_challenge`.
2. The app sends the user’s browser to the authorization server with the `code_challenge`, the `scope` it wants and a `redirect_uri`.
3. The user logs in there and approves. The app never sees the password.
4. The authorization server sends the browser back to the app with a one-time `code`.
5. The app sends the `code` and the original `code_verifier` straight to the token endpoint.
6. The server hashes the verifier and compares it with the challenge from step 2. If they match, it returns an access token and usually a refresh token.
7. The app calls the API with `Authorization: Bearer <access token>`.

PKCE (RFC 7636, said “pixy”) protects step 4. A stolen code is useless without the verifier, which never left the app.

OAuth 2.1 gathers today’s best practice into one document: PKCE is required, the implicit and password flows are gone, and redirect URIs must match exactly. As of 1 January 2027 it is [still an IETF draft](https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/) (version 18, December 2026), but build to it now. The same advice is already published as RFC 9700.

Scopes are strings that limit what a token can do, such as `books:read` or `orders:write`. Request the fewest you need.

## 9.5 OpenID Connect

OAuth 2.0 grants access to an API. It does not tell the app who the user is. OpenID Connect adds that on top. Along with the access token, the app receives an ID token, which is a JWT with claims such as `sub`, `name` and `email`. Use the ID token to log the user into your app, and the access token to call APIs. Do not swap them.

## 9.6 Authorization models

| Model | The decision depends on | Example |
| --- | --- | --- |
| Role-based (RBAC) | The caller’s role | Admins may delete books |
| Attribute-based (ABAC) | Attributes of the user, the resource and the context | Editors may edit books in their own region |
| Relationship-based (ReBAC) | How the user relates to the object | You may edit a document you own or that was shared with you |
| Scopes | What the token was granted | This token carries `orders:read` only |

## 9.7 Object-level authorization

The most common serious API bug is an endpoint that checks the caller is logged in, but not that the object belongs to them.

```
GET /orders/1001    my order, returns 200
GET /orders/1002    someone else's order, also returns 200
```

This is called BOLA (broken object level authorization) or IDOR. It is the first item on the OWASP API Security Top 10. The fix is to check the specific object against the caller on every request. Put the owner into the query itself, as in `WHERE id = ? AND customer_id = ?`. Return 404 for objects the caller may not see, so you do not confirm they exist.

**Rule of thumb:** authenticate every request, authorize every object, and keep tokens short lived.

## Check yourself

Answer each question, then open the answer to compare.

**1. What is the first step when validating a JWT?**

- A. Read the role from the payload
- B. Verify the signature with a key you trust
- C. Decode the header and trust its `alg` value
- D. Compare the token with the last one you saw

<details>
<summary>Show answer</summary>

**B.** Nothing in the token can be trusted until the signature checks out.

</details>

**2. What does PKCE protect?**

- A. The user's password, which is hashed in the browser
- B. The refresh token, which is stored in a cookie
- C. The API key, which is sent by the server
- D. The authorization code, which is useless without the verifier

<details>
<summary>Show answer</summary>

**D.** A stolen code cannot be exchanged, because the verifier never left the app.

</details>

**3. `GET /orders/1002` returns another user's order to a logged-in user. What is this bug?**

- A. CSRF, a forged request from another site
- B. CORS, a misconfigured allowed origin
- C. Mass assignment, an unfiltered request body
- D. BOLA, a missing object-level authorization check

<details>
<summary>Show answer</summary>

**D.** The endpoint checked that the caller is logged in, but not that the order is theirs.

</details>

**4. Which OAuth flow fits one backend service calling another, with no user involved?**

- A. Client credentials
- B. Authorization code with PKCE
- C. Device code
- D. Implicit

<details>
<summary>Show answer</summary>

**A.** Client credentials is the flow for machine-to-machine calls.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 8](08-caching.md) | Next: [Chapter 10](10-security-hardening.md)
