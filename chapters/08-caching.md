[Course home](../README.md) | Previous: [Chapter 7](07-reliability.md) | Next: [Chapter 9](09-authentication-and-authorization.md)

# Chapter 8: Caching

Caching lets a stored response answer a new request, which is the cheapest performance gain an API can get.

## 8.1 Where caches live

| Cache | Where it sits | Shared between users |
| --- | --- | --- |
| Client cache | In the browser or app on the user’s device | No |
| CDN or reverse proxy | Between the client and your servers | Yes |
| Application cache | Inside your backend, such as Redis | Your code decides |

HTTP caching rules, defined in RFC 9111, control the first two. The third is ordinary application code.

## 8.2 Cache-Control

The server sets `Cache-Control` on a response to say who may store it and for how long.

| Directive | Meaning |
| --- | --- |
| `max-age=60` | Fresh for 60 seconds. Reuse it without asking the server. |
| `s-maxage=300` | The same, but only for shared caches such as CDNs |
| `public` | Any cache may store it |
| `private` | Only the end user’s own cache may store it. Use this for per-user data. |
| `no-cache` | May be stored, but must be checked with the server before every reuse |
| `no-store` | Never store it. Use this for sensitive data. |
| `must-revalidate` | Once stale, never serve it without checking |
| `immutable` | It will never change, so do not even check |
| `stale-while-revalidate=30` | For 30 more seconds, serve the stale copy while fetching a fresh one in the background |

`no-cache` does not mean “do not cache”. `no-store` does. This trips up many people.

## 8.3 Validation with ETags

When a stored copy goes stale, the client asks whether it changed instead of downloading it again.

1. The first response is 200 with `ETag: "abc123"`, `Cache-Control: max-age=60` and the full body.
2. After 60 seconds the client repeats the GET and adds `If-None-Match: "abc123"`.
3. If nothing changed, the server answers 304 Not Modified with no body, and the client reuses its copy.
4. If it changed, the server answers 200 with the new body and a new ETag.

![Animation: the first GET returns 200 with an ETag. A later GET with If-None-Match returns 304 with no body.](../assets/cache-etag.svg)

```http
GET /books/42 HTTP/1.1
If-None-Match: "abc123"
```

```http
HTTP/1.1 304 Not Modified
ETag: "abc123"
Cache-Control: max-age=60
```

The same check exists with dates: `Last-Modified` in the response and `If-Modified-Since` in the request. ETags are more exact, because dates only resolve to one second.

ETags have two separate jobs. `If-None-Match` on a GET saves bandwidth. `If-Match` on a PUT or PATCH prevents lost updates, as [Chapter 7](07-reliability.md) showed.

## 8.4 Vary

`Vary` lists the request headers that change the response. `Vary: Accept-Language` tells a cache to keep a separate copy per language. Leave it out, and a cache may serve the French copy to an English reader.

## 8.5 What to send for each kind of data

| Data | Example | Header |
| --- | --- | --- |
| Public, rarely changes | List of genres | `Cache-Control: public, max-age=3600` |
| Public, changes often | Stock level | `Cache-Control: public, max-age=5, stale-while-revalidate=30` |
| Personal | My orders | `Cache-Control: private, no-cache` plus an ETag |
| Sensitive | Payment details | `Cache-Control: no-store` |

Caches store GET and HEAD responses. When a successful POST, PUT, PATCH or DELETE passes through a cache, the cache drops its stored copy for that URL.

## 8.6 Invalidation

Knowing when to throw a stored copy away is the hard part of caching. You have three tools: short `max-age` values, ETag checks, and purge calls to your CDN when data changes. Start with short lifetimes plus ETags. Add purging only when you need long lifetimes.

**Rule of thumb:** give every GET response a deliberate `Cache-Control` header, even when the decision is `no-store`.

## Check yourself

Answer each question, then open the answer to compare.

**1. What does `Cache-Control: no-cache` mean?**

- A. Never store the response anywhere
- B. Store it only in shared caches such as CDNs
- C. Store it for one second at most
- D. Store it, but check with the server before every reuse

<details>
<summary>Show answer</summary>

**D.** `no-store` is the directive that forbids storing.

</details>

**2. A client sends `If-None-Match` and the resource has not changed. What comes back?**

- A. 200 with the full body
- B. 204 with no body
- C. 304 with no body
- D. 412 with an error body

<details>
<summary>Show answer</summary>

**C.** 304 Not Modified tells the client to reuse its copy.

</details>

**3. Which header suits a response that holds one user's own orders?**

- A. `Cache-Control: private, no-cache`
- B. `Cache-Control: public, max-age=3600`
- C. `Cache-Control: s-maxage=300`
- D. `Cache-Control: immutable`

<details>
<summary>Show answer</summary>

**A.** Personal data must stay out of shared caches, so it is `private`.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 7](07-reliability.md) | Next: [Chapter 9](09-authentication-and-authorization.md)
