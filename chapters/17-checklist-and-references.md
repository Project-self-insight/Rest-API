[Course home](../README.md) | Previous: [Chapter 16](16-build-one.md)

# Chapter 17: Design checklist, self-test and references

Use this chapter to check a design before you ship it, and then to check yourself.

## 17.1 Design checklist

| Area | Confirm before you ship |
| --- | --- |
| URLs | Plural nouns, lowercase with hyphens, no verbs, shallow nesting |
| Methods | GET is safe, PUT and DELETE are idempotent, POST returns 201 with `Location` |
| Status codes | The right class for every outcome, and never 200 with an error body |
| Bodies | One naming style, UTC timestamps, money in minor units, an object at the top level |
| Lists | Filters, sorting with a unique tie-breaker, paging with a default and a maximum limit |
| Errors | One format, stable error types, a request ID, no internals leaked |
| Reliability | Idempotency keys on POST, `If-Match` on updates, 202 for slow work, timeouts on every call |
| Caching | `Cache-Control` on every GET, ETags, `private` or `no-store` for personal data |
| Security | HTTPS only, auth on every endpoint, an ownership check on every object, validated input, allowlisted fields, restricted CORS |
| Limits | Rate limits per client, body size limits, 429 with `Retry-After` |
| Change | A version in the path, additive changes only, a deprecation and sunset plan |
| Docs and tests | An OpenAPI file, runnable examples, tests for 401, 403, 404 and 422 |
| Operations | Structured logs, metrics for rate, errors and duration, tracing, liveness and readiness checks |

## 17.2 Self-test

Cover the right column, answer out loud, then compare.

| Question | What a good answer includes |
| --- | --- |
| What does stateless mean, and why does it help scaling? | The server keeps no session memory. Each request is complete, so any server can handle it. |
| Is PUT idempotent? Is PATCH? | PUT yes, because the same full document gives the same result. PATCH is not guaranteed, for example “add 1 to stock”. |
| Why is DELETE idempotent when the second call returns 404? | Idempotency is about server state, not the response. The resource is gone after both calls. |
| What is the difference between 401 and 403? | 401 means not authenticated. 403 means authenticated but not permitted. |
| When is 409 right, and when 412? | 409 for a clash with current state, such as a duplicate. 412 when an `If-Match` version check fails. |
| Offset or cursor pagination? | Offset is simple but slow on deep pages and unstable under writes. Cursor is fast and stable but cannot jump to a page. |
| How do you make `POST /payments` safe to retry? | An `Idempotency-Key` header. The server stores the key with the result and replays it. |
| Two users edit one record. How do you stop a lost update? | ETag on read, `If-Match` on write, 412 on mismatch, then refetch and retry. |
| What is the difference between `no-cache` and `no-store`? | `no-cache` stores but rechecks every time. `no-store` never stores. |
| What is inside a JWT, and how do you validate one? | Header, payload, signature. Verify the signature with an allowed algorithm, then check `exp`, `iss` and `aud`. |
| What does PKCE protect against? | A stolen authorization code. It cannot be exchanged without the code verifier. |
| What is BOLA? | A missing per-object permission check. Changing the ID exposes another user’s data. |
| Does CORS protect an API from attackers? | No. Only browsers enforce it. It controls which web pages may read responses. |
| Name three breaking changes. | Removing a field, renaming a field, changing a type, adding a required input. |
| How does a token bucket differ from a fixed window? | A fixed window counts per clock window and allows a double burst at the edge. A token bucket refills steadily and allows bursts up to its size. |
| A report takes five minutes. How do you design the endpoint? | POST returns 202 with a job URL. The client polls it or receives a webhook. The finished job links to the result. |
| When would you choose gRPC or GraphQL over REST? | gRPC for fast internal calls and streaming. GraphQL when many clients need different shapes of the same data. |

## 17.3 Design exercises

Design each API on paper: resources, URLs, methods, status codes, errors, paging and auth. Then compare your design with the checklist.

1. A URL shortener with click counts.
2. A bookstore order flow: cart, checkout, payment and cancellation.
3. A file sharing service with uploads of up to 5 GB.
4. A public weather API with API keys and rate limits.

## 17.4 References

The QUERY, Idempotency-Key, RateLimit, OAuth 2.1, OpenAPI and OWASP pages were opened on 1 January 2027 to confirm their current status. The other links are the standard references for further reading.

| Topic | Source |
| --- | --- |
| REST | [Fielding’s dissertation, chapter 5](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) |
| Maturity levels | [Richardson Maturity Model, by Martin Fowler](https://www.martinfowler.com/articles/richardsonMaturityModel.html) |
| HTTP semantics and caching | [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110) and [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111) |
| QUERY method | [RFC 10008](https://datatracker.ietf.org/doc/rfc10008/) |
| PATCH formats | [RFC 7396](https://www.rfc-editor.org/rfc/rfc7396) and [RFC 6902](https://www.rfc-editor.org/rfc/rfc6902) |
| Error format | [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) |
| Paging links | [RFC 8288](https://www.rfc-editor.org/rfc/rfc8288) |
| Idempotency keys | [Idempotency-Key draft](https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header) |
| Rate limit headers | [RateLimit headers draft](https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-ratelimit-headers) |
| OAuth | [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749), [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700) and the [OAuth 2.1 draft](https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/) |
| JWT | [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) and [RFC 8725](https://www.rfc-editor.org/rfc/rfc8725) |
| Deprecation | [RFC 9745](https://www.rfc-editor.org/rfc/rfc9745) and [RFC 8594](https://www.rfc-editor.org/rfc/rfc8594) |
| API description | [OpenAPI Specification](https://spec.openapis.org/oas/) and the [OpenAPI blog](https://www.openapis.org/blog) |
| Security risks | [OWASP API Security Top 10](https://owasp.org/www-project-api-security/) |

---

[Course home](../README.md) | Previous: [Chapter 16](16-build-one.md)
