[Course home](../README.md) | Previous: [Chapter 1](01-what-rest-is.md) | Next: [Chapter 3](03-resources-and-urls.md)

# Chapter 2: HTTP, the language REST speaks

Every REST call is one HTTP request and one HTTP response, so reading HTTP fluently is the base skill.

![Animation: a request travels from the client to the server, and a response with a status code travels back.](../assets/request-response.svg)

## 2.1 Anatomy of a URL

```
https://api.example.com:443/v1/books/42/reviews?sort=-rating&limit=10#top
```

| Part | Value | Role |
| --- | --- | --- |
| Scheme | `https` | The protocol. Always HTTPS for APIs. |
| Host | `api.example.com` | Which server |
| Port | `443` | Default for HTTPS, so usually left out |
| Path | `/v1/books/42/reviews` | Which resource |
| Query string | `sort=-rating&limit=10` | Options such as filters, sorting and paging |
| Fragment | `top` | Used by browsers only. Never sent to the server. |

## 2.2 Anatomy of a request

```http
POST /v1/books HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json
Accept: application/json

{"title": "Dune", "authorId": 7, "price": 1299}
```

The first line is the request line: method, path and HTTP version. Headers follow, one per line. A blank line ends the headers, and the optional body comes last.

## 2.3 Anatomy of a response

```http
HTTP/1.1 201 Created
Location: /v1/books/42
Content-Type: application/json

{"id": 42, "title": "Dune", "authorId": 7, "price": 1299}
```

The first line is the status line: version, status code and reason phrase. Then come headers, a blank line and the body.

## 2.4 Methods at a glance

| Method | Purpose | Safe | Idempotent | Request body |
| --- | --- | --- | --- | --- |
| GET | Read a resource | Yes | Yes | No |
| HEAD | Same as GET, headers only | Yes | Yes | No |
| OPTIONS | Ask what a URL allows | Yes | Yes | No |
| QUERY | Read, with the query in the body | Yes | Yes | Yes |
| POST | Create a resource or run an action | No | No | Yes |
| PUT | Replace a resource completely | No | Yes | Yes |
| PATCH | Change part of a resource | No | Not guaranteed | Yes |
| DELETE | Remove a resource | No | Yes | Usually no |

Safe means the request does not change anything on the server. Idempotent means sending it ten times leaves the server in the same state as sending it once. These two words decide what can be retried and cached, and Chapters 7 and 8 build on them.

QUERY is new. It became a standard in June 2026 as [RFC 10008](https://datatracker.ietf.org/doc/rfc10008/), for searches too large for a query string. Check that your framework, proxies and clients support it before you rely on it. The long-standing workaround is `POST /books/search`.

## 2.5 Status codes

The first digit gives the class.

| Class | Meaning | What the client should do |
| --- | --- | --- |
| 1xx | Informational | Keep waiting |
| 2xx | Success | Carry on |
| 3xx | Redirection | Look at another URL, or use the cached copy |
| 4xx | Client error | Fix the request before sending it again |
| 5xx | Server error | Retry later |

These are the codes a REST API uses day to day.

| Code | Name | Use it when |
| --- | --- | --- |
| 200 | OK | A GET, PUT or PATCH worked and the response has a body |
| 201 | Created | A POST created a resource. Add a `Location` header. |
| 202 | Accepted | The work was queued and is not finished yet |
| 204 | No Content | It worked and there is nothing to send back, as with DELETE |
| 301 | Moved Permanently | The resource has a new permanent URL |
| 304 | Not Modified | The client’s cached copy is still good |
| 307, 308 | Temporary and Permanent Redirect | Redirect, and keep the same method and body |
| 400 | Bad Request | The request is malformed, such as broken JSON |
| 401 | Unauthorized | Credentials are missing or invalid |
| 403 | Forbidden | Credentials are valid, but this caller may not do this |
| 404 | Not Found | Nothing exists at this URL |
| 405 | Method Not Allowed | The URL exists but does not support this method |
| 406 | Not Acceptable | The server cannot produce the format named in `Accept` |
| 409 | Conflict | The request clashes with current state, such as a duplicate |
| 410 | Gone | The resource existed and was removed for good |
| 412 | Precondition Failed | An `If-Match` check failed |
| 415 | Unsupported Media Type | The server cannot read the request’s `Content-Type` |
| 422 | Unprocessable Content | The body parses but fails validation |
| 428 | Precondition Required | The server insists on a conditional request |
| 429 | Too Many Requests | A rate limit was hit |
| 500 | Internal Server Error | An unhandled bug on the server |
| 502 | Bad Gateway | A proxy got an invalid answer from the server behind it |
| 503 | Service Unavailable | The server is overloaded or down for maintenance |
| 504 | Gateway Timeout | A proxy got no answer in time |

Two pairs cause most confusion. 401 means “I do not know who you are”, and 403 means “I know who you are and the answer is no”. 400 means the request is malformed, and 422 means it is well formed but the values break a rule. Many APIs use 400 for both, which is fine if you are consistent.

## 2.6 Headers to know

| Header | Sent in | Job |
| --- | --- | --- |
| `Content-Type` | Both | Format of the body being sent, such as `application/json` |
| `Accept` | Request | Formats the client wants back |
| `Authorization` | Request | Credentials, such as `Bearer <token>` |
| `Location` | Response | URL of a newly created resource, or a redirect target |
| `Cache-Control` | Both | Caching rules |
| `ETag` | Response | Version tag of this representation |
| `If-None-Match`, `If-Match` | Request | Conditions based on an ETag |
| `Retry-After` | Response | How long to wait before trying again |
| `Allow` | Response | Methods this URL supports |
| `Vary` | Response | Request headers that change the response, for caches |
| `Content-Length`, `Content-Encoding` | Both | Body size, and compression such as `gzip` |
| `User-Agent` | Request | Which client software is calling |

Header names are not case sensitive. Custom headers do not need an `X-` prefix any more. That convention was retired in 2012 by RFC 6648, though many `X-` names live on.

## 2.7 HTTP versions and HTTPS

| Version | Runs on | What changed |
| --- | --- | --- |
| HTTP/1.1 | TCP | Text format. One request at a time per connection. |
| HTTP/2 | TCP | Binary format. Many requests share one connection. Headers are compressed. |
| HTTP/3 | QUIC over UDP | Faster connection setup. One lost packet no longer stalls every request. |

Methods, status codes and headers mean the same thing in all three versions. They are defined once in RFC 9110, so your API design does not depend on the version. HTTPS is HTTP inside TLS, which encrypts the traffic and proves the server’s identity.

## 2.8 Try it with curl

```bash
# Read one book and show the response headers
curl -i https://api.example.com/v1/books/42

# Create a book
curl -i -X POST https://api.example.com/v1/books \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title": "Dune", "authorId": 7, "price": 1299}'
```

`-i` prints the response headers, `-X` sets the method, `-H` adds a header and `-d` sends a body.

**Rule of thumb:** the method says what to do, the URL says to what, and the status code says how it went.

## Check yourself

Answer each question, then open the answer to compare.

**1. Which method is idempotent but not safe?**

- A. GET
- B. POST
- C. PUT
- D. OPTIONS

<details>
<summary>Show answer</summary>

**C.** PUT changes data, so it is not safe. Sending the same PUT twice leaves the same state, so it is idempotent.

</details>

**2. A request has a valid token, but this user may not delete the book. Which status code fits?**

- A. 403 Forbidden
- B. 401 Unauthorized
- C. 400 Bad Request
- D. 405 Method Not Allowed

<details>
<summary>Show answer</summary>

**A.** 403 means the server knows who you are and the answer is no. 401 means it does not know who you are.

</details>

**3. Which part of a URL is never sent to the server?**

- A. The query string after `?`
- B. The path
- C. The port number
- D. The fragment after `#`

<details>
<summary>Show answer</summary>

**D.** Fragments are used by the browser only.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 1](01-what-rest-is.md) | Next: [Chapter 3](03-resources-and-urls.md)
