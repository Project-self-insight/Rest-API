[Course home](../README.md) | Previous: [Chapter 9](09-authentication-and-authorization.md) | Next: [Chapter 11](11-versioning.md)

# Chapter 10: Security hardening

Most API breaches come from a short list of known mistakes, and each one has a standard defense.

## 10.1 Transport security

Serve everything over HTTPS with TLS 1.2 or 1.3. Redirecting HTTP to HTTPS is not enough for an API, because the first plain request may already have leaked a token. Refuse plain HTTP outright, and send `Strict-Transport-Security` so browsers never try it again.

## 10.2 CORS

Browsers enforce the same-origin policy. A page from `https://app.example.com` may not read responses from `https://api.example.com` unless the API allows it. An origin is the scheme, host and port together. CORS (cross-origin resource sharing) is how the API grants that permission.

Before a request with JSON or an `Authorization` header, the browser sends a preflight to ask first.

```http
OPTIONS /books HTTP/1.1
Origin: https://app.example.com
Access-Control-Request-Method: POST
Access-Control-Request-Headers: authorization, content-type
```

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Max-Age: 600
```

If the answer allows it, the browser sends the real request. Three facts clear up most CORS confusion.

1. Only browsers enforce CORS. curl, Postman and other servers ignore it.
2. CORS is therefore not access control, and it never replaces authentication.
3. `Access-Control-Allow-Origin: *` cannot be combined with cookies or other credentials. List exact origins, and never echo back whatever `Origin` arrives.

## 10.3 CSRF

Cross-site request forgery tricks a logged-in user’s browser into sending a request to your API. It works only when the browser attaches credentials by itself, which means cookies. An API that reads a token from the `Authorization` header is not exposed, because another site cannot set that header. If you use cookies, set `SameSite=Lax` or `Strict` and require a CSRF token on requests that change data.

## 10.4 Input validation and injection

Treat every input as hostile: body, query string, path and headers. Check type, length, range and format against a schema. Limit the body size. Use parameterized queries, so user input can never become part of the SQL.

```python
# Wrong: the input becomes part of the SQL text
query = "SELECT * FROM books WHERE title = '" + title + "'"
cursor.execute(query)

# Right: the driver sends the value separately from the SQL
cursor.execute("SELECT * FROM books WHERE title = ?", (title,))
```

## 10.5 Mass assignment

Mass assignment happens when the server copies every field of the request body onto the stored object. An attacker adds `"role": "admin"` or `"price": 0` to the JSON and it gets saved. The fix is to copy only an approved list of fields.

```python
allowed_fields = ["title", "price"]
for field in allowed_fields:
    if field in body:
        book[field] = body[field]
```

## 10.6 Excessive data exposure

Do not return whole database rows and trust the client to hide fields. Build each response from an explicit list of fields. Password hashes, internal flags and other users’ data must never leave the server.

## 10.7 OWASP API Security Top 10

The [OWASP API Security Top 10](https://owasp.org/www-project-api-security/) is the standard checklist of API risks. The 2023 edition is the latest as of 1 January 2027.

| ID | Risk | Plain meaning | Main defense |
| --- | --- | --- | --- |
| API1 | Broken Object Level Authorization | Change the ID in the URL and see someone else’s data | Check ownership of every object |
| API2 | Broken Authentication | Weak login, token handling or password reset | Standard protocols, short-lived tokens, rate limits on login |
| API3 | Broken Object Property Level Authorization | Reading or writing fields you should not | Allowlist fields going in and coming out |
| API4 | Unrestricted Resource Consumption | No limits on rate, size or cost | Rate limits, page size caps, body size limits, timeouts |
| API5 | Broken Function Level Authorization | A normal user calls an admin endpoint | Check the role on every function and deny by default |
| API6 | Unrestricted Access to Sensitive Business Flows | Bots abuse a real feature, such as buying all the stock | Detect automation and limit use per account |
| API7 | Server Side Request Forgery | The API fetches a URL the attacker supplies and reaches internal systems | Allowlist destinations and block internal addresses |
| API8 | Security Misconfiguration | Default settings, verbose errors, wide-open CORS | Hardened configuration that is applied the same way everywhere |
| API9 | Improper Inventory Management | Old versions and forgotten endpoints stay reachable | Keep an inventory and retire old versions |
| API10 | Unsafe Consumption of APIs | Trusting data from third-party APIs blindly | Validate upstream data like user input |

## 10.8 Secrets and logs

Keep API keys and signing keys in a secret manager, never in code or git, and rotate them. Never log tokens, passwords or card numbers. Do log who did what and when, so you can audit it later.

**Rule of thumb:** validate everything that comes in, allowlist everything that goes out, and check permission on the object, not only on the endpoint.

## Check yourself

Answer each question, then open the answer to compare.

**1. Who enforces CORS?**

- A. The API server
- B. The load balancer
- C. The browser
- D. The CDN

<details>
<summary>Show answer</summary>

**C.** The server only sends headers. Browsers enforce them, and tools such as curl ignore them.

</details>

**2. Why is an API that reads its token from the `Authorization` header not exposed to CSRF?**

- A. Tokens in headers are always encrypted twice
- B. CSRF can only affect GET requests
- C. The CDN checks that header first
- D. Another site cannot make the browser add that header

<details>
<summary>Show answer</summary>

**D.** CSRF relies on credentials the browser attaches by itself, which means cookies.

</details>

**3. An attacker adds `"role": "admin"` to a profile update and it is saved. Which defense stops this?**

- A. Use parameterized SQL queries
- B. Copy only an approved list of fields from the body
- C. Require HTTPS on every request
- D. Return 404 in place of 403

<details>
<summary>Show answer</summary>

**B.** This is mass assignment. An allowlist of fields blocks it.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 9](09-authentication-and-authorization.md) | Next: [Chapter 11](11-versioning.md)
