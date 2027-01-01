[Course home](../README.md) | Previous: [Chapter 3](03-resources-and-urls.md) | Next: [Chapter 5](05-collections.md)

# Chapter 4: Methods in depth and body design

Each HTTP method has a fixed meaning, and using it correctly lets clients, caches and proxies behave correctly without extra work.

## 4.1 CRUD mapping

| Action | Request | Success response |
| --- | --- | --- |
| List | `GET /books` | 200 with a list |
| Read one | `GET /books/42` | 200 with the book |
| Create | `POST /books` | 201, a `Location` header and the new book |
| Replace | `PUT /books/42` | 200 with the book, or 204 |
| Partial update | `PATCH /books/42` | 200 with the book, or 204 |
| Delete | `DELETE /books/42` | 204 |

## 4.2 GET

GET reads and never changes anything. Because it is safe, browsers, proxies and CDNs may cache it, prefetch it and retry it. Never put a side effect behind GET. Never put secrets in the query string either, because URLs end up in logs and browser history.

## 4.3 POST

POST to a collection creates a new item, and the server picks the ID. POST is not idempotent: send it twice and you get two books. [Chapter 7](07-reliability.md) shows how idempotency keys fix that.

```http
POST /books HTTP/1.1
Content-Type: application/json

{"title": "Dune", "authorId": 7, "price": 1299}
```

```http
HTTP/1.1 201 Created
Location: /books/43
Content-Type: application/json

{"id": 43, "title": "Dune", "authorId": 7, "price": 1299, "createdAt": "2027-01-01T18:13:00Z"}
```

## 4.4 PUT and PATCH

PUT replaces the whole resource with the body you send. Fields you leave out are removed or reset. PATCH changes only the fields you send.

Start with this book: `{"id": 42, "title": "Dune", "price": 1299, "stock": 5}`.

| Request | Body | Result |
| --- | --- | --- |
| `PUT /books/42` | `{"title": "Dune", "price": 999}` | `stock` is removed or reset, because PUT replaces everything |
| `PATCH /books/42` | `{"price": 999}` | Only `price` changes. `title` and `stock` stay as they were. |

PUT is idempotent, since sending the same full document twice leaves the same result. PUT can also create a resource when the client chooses the URL, as in `PUT /settings/theme`.

PATCH has two standard body formats.

| Format | Media type | Body that sets price to 999 and removes stock |
| --- | --- | --- |
| JSON Merge Patch (RFC 7396) | `application/merge-patch+json` | `{"price": 999, "stock": null}` |
| JSON Patch (RFC 6902) | `application/json-patch+json` | `[{"op": "replace", "path": "/price", "value": 999}, {"op": "remove", "path": "/stock"}]` |

Merge Patch is simple and covers most needs. Its limits: `null` means “delete this field”, so you cannot store a null, and you cannot change a single item inside an array. JSON Patch handles both but is wordier.

## 4.5 DELETE

DELETE removes the resource and returns 204 with no body. A second DELETE on the same URL may return 404. That is still idempotent, because the server ends in the same state both times: the book is gone. Many systems soft delete, which means they set a `deletedAt` timestamp and hide the row.

## 4.6 HEAD and OPTIONS

HEAD returns the headers GET would return, without the body. Use it to check whether something exists or how large it is. OPTIONS asks which methods a URL supports. Browsers send it on their own as the CORS preflight, which [Chapter 10](10-security-hardening.md) explains.

## 4.7 Content negotiation

The client says what it can read. The server picks a format and labels what it sends.

| Header | Sent in | Example | Meaning |
| --- | --- | --- | --- |
| `Accept` | Request | `application/json` | Send me JSON |
| `Content-Type` | Both | `application/json; charset=utf-8` | This body is JSON |
| `Accept-Language` | Request | `en-US, hi;q=0.8` | Languages I prefer, in order |
| `Accept-Encoding` | Request | `gzip, br` | Compression I can decode |

If the server cannot produce what `Accept` asks for, it returns 406. If it cannot read the request’s `Content-Type`, it returns 415.

## 4.8 JSON body conventions

| Topic | Convention | Example |
| --- | --- | --- |
| Field names | One case style everywhere. camelCase and snake\_case are both common. | `createdAt` or `created_at` |
| Dates and times | ISO 8601 strings in UTC | `"2027-01-01T18:13:00Z"` |
| Money | Whole minor units plus a currency code. Never floats. | `{"amount": 1299, "currency": "USD"}` |
| Large numbers and IDs | Strings. JavaScript loses precision above 2^53. | `"id": "9007199254740993"` |
| Fixed sets of values | Readable strings, not magic numbers | `"status": "shipped"` |
| Missing values | Choose between leaving the field out and sending `null`, then do the same everywhere | `"subtitle": null` |
| Top level | An object, never a bare array, so you can add fields later | `{"data": [], "pagination": {}}` |

An envelope wraps the payload in a standard outer object such as `{"data": ..., "pagination": ...}`. Use one for lists, where paging details are needed. A single resource can be returned as a bare object. Do not make a `status` field in the body the only success signal, because the HTTP status line already carries it.

**Rule of thumb:** POST creates, PUT replaces, PATCH edits, DELETE removes, and GET never changes anything.

## Check yourself

Answer each question, then open the answer to compare.

**1. A book has `title`, `price` and `stock`. You send PUT with only `title` and `price`. What happens to `stock`?**

- A. It keeps its old value, because PUT merges the fields
- B. It stays, and the server returns 409 Conflict
- C. It is removed or reset, because PUT replaces the whole resource
- D. It is copied from the client's last GET response

<details>
<summary>Show answer</summary>

**C.** PUT replaces everything. PATCH is the method that changes only the fields you send.

</details>

**2. What should a successful POST that creates a book return?**

- A. 201 Created with a `Location` header
- B. 200 OK with an `Allow` header
- C. 202 Accepted with a `Retry-After` header
- D. 204 No Content with a `Vary` header

<details>
<summary>Show answer</summary>

**A.** 201 says a resource was created, and `Location` says where it lives.

</details>

**3. How should a price be sent in JSON?**

- A. As whole minor units plus a currency code
- B. As a float such as 12.99
- C. As a float rounded to two places
- D. As a string with a currency symbol

<details>
<summary>Show answer</summary>

**A.** Floats cannot store most decimal amounts exactly. Whole cents can.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 3](03-resources-and-urls.md) | Next: [Chapter 5](05-collections.md)
