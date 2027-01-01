[Course home](../README.md) | Previous: [Chapter 10](10-security-hardening.md) | Next: [Chapter 12](12-documentation-and-testing.md)

# Chapter 11: Versioning and change

An API is a promise to its clients, so the aim is to change it without breaking them and to create a new version only when you must.

## 11.1 Breaking and non-breaking changes

| Safe to ship | Breaks clients |
| --- | --- |
| Add a new endpoint | Remove or rename an endpoint |
| Add an optional request field or query parameter | Add a required request field |
| Add a field to a response | Remove or rename a response field |
| Add a new optional header | Change a field’s type or meaning |
| Loosen a validation rule | Tighten validation, or change a status code or the error format |

Adding response fields is only safe when clients ignore fields they do not recognise. State that rule in your docs, so client authors write tolerant readers.

## 11.2 Versioning strategies

| Strategy | Example | Strength | Weakness |
| --- | --- | --- | --- |
| URL path | `/v1/books` | Obvious. Easy to route, test and cache. | A resource’s URL changes between versions |
| Custom header | `API-Version: 2` | URLs stay clean | Easy to forget, and harder to try in a browser |
| Query parameter | `/books?version=2` | Easy to try | Mixes versioning with filtering |
| Media type | `Accept: application/vnd.example.v2+json` | Closest to REST theory | Wordy, with weak tool support |

URL path versioning is the most common choice and the easiest to run. Use a whole number only, such as `v1` and `v2`, never `v1.3`.

## 11.3 Retiring a version

1. Announce the end date early in the docs, the changelog and by email.
2. Mark every response from the old version with the `Deprecation` header (RFC 9745) and the `Sunset` header (RFC 8594). The first says the version is deprecated. The second gives the date it stops working.
3. Track which clients still call the old version, and contact them.
4. After the date, return 410 Gone with a link to the migration guide.

```http
HTTP/1.1 200 OK
Deprecation: @1798761600
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
Link: <https://api.example.com/docs/migrate-to-v2>; rel="deprecation"
```

The `Deprecation` value is a Unix timestamp with an `@` in front. Here it is 1 January 2027. `Sunset` uses the normal HTTP date format.

## 11.4 Changing without versions

Prefer additive change. Add the new field beside the old one and serve both for a while. Make new behavior opt-in through a parameter. Many large APIs have run for years on `v1` this way.

**Rule of thumb:** add freely, and never remove or rename without a new version and a sunset date.

## Check yourself

Answer each question, then open the answer to compare.

**1. Which change is safe to ship without a new version?**

- A. Adding an optional field to a response
- B. Renaming a field in a response
- C. Making an optional input required
- D. Changing a field from string to number

<details>
<summary>Show answer</summary>

**A.** Additive changes are safe when clients ignore fields they do not know.

</details>

**2. What does the `Sunset` header tell clients?**

- A. The date this version was released
- B. The time this cache entry expires
- C. The date this version stops working
- D. The time the rate limit resets

<details>
<summary>Show answer</summary>

**C.** `Deprecation` says a version is deprecated. `Sunset` gives its end date.

</details>

**3. Which versioning strategy is the most common and the easiest to run?**

- A. A version in a custom media type
- B. A version in the request body
- C. A version in a cookie
- D. A version in the URL path

<details>
<summary>Show answer</summary>

**D.** `/v1/books` is obvious and easy to route, test and cache.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 10](10-security-hardening.md) | Next: [Chapter 12](12-documentation-and-testing.md)
