[Course home](../README.md) | Previous: [Chapter 4](04-methods-and-bodies.md) | Next: [Chapter 6](06-errors.md)

# Chapter 5: Working with collections

A list endpoint must let the client narrow, order and page the results, because returning everything does not scale.

## 5.1 Filtering

Use one query parameter per field.

```
GET /books?genre=scifi&inStock=true
GET /books?minPrice=500&maxPrice=2000
GET /books?publishedAfter=2020-01-01
```

Plain equality covers most cases. For ranges, pick one style and keep it. Reject unknown filter names with a 400. If you ignore a typo silently, the client gets the full list and thinks the filter worked.

## 5.2 Sorting

```
GET /books?sort=title
GET /books?sort=-price,title
```

A leading minus means descending, and commas add tie-breakers. Always end with a unique field such as `id`. Without it, rows with equal values can swap places between pages.

## 5.3 Searching

Free-text search gets its own parameter, as in `GET /books?q=desert+planet`. When a search needs a large structured body, use `POST /books/search`, or the QUERY method where it is supported.

## 5.4 Choosing fields and embedding

```
GET /books/42?fields=title,price
GET /books/42?expand=author
```

`fields` trims the response to save bandwidth. `expand` embeds a related resource to save a second call. Both are optional, so add them when clients need them.

## 5.5 Pagination

| Style | Request | Strength | Weakness |
| --- | --- | --- | --- |
| Offset | `?limit=20&offset=40` | Simple. Can jump to any page. | Slow on deep pages. Rows shift when data changes. |
| Page number | `?page=3&pageSize=20` | Natural for page buttons in a UI | Same problems as offset |
| Cursor | `?limit=20&after=eyJpZCI6NjB9` | Fast at any depth. Stable when data changes. | Cannot jump to page 50. No cheap total count. |

Offset is slow because the database must read and throw away every skipped row. `OFFSET 1000000` reads a million rows to return twenty. A cursor becomes `WHERE id > 60 ORDER BY id LIMIT 20`, which uses the index and reads only twenty.

Offset is also unstable. If a row is inserted on page 1 while you read page 2, every later row shifts down by one. You then see one item twice, and a delete makes you miss one.

A cursor is an opaque string, usually the base64 of the last row’s sort values. The one above decodes to `{"id":60}`. Clients pass it back unchanged and never build one themselves.

A paged response looks like this.

```json
{
  "data": [
    {"id": 61, "title": "Dune"},
    {"id": 62, "title": "Emma"}
  ],
  "pagination": {
    "limit": 2,
    "nextCursor": "eyJpZCI6NjJ9",
    "hasMore": true
  }
}
```

Some APIs put paging links in a `Link` header instead (RFC 8288), with `rel="next"` and `rel="prev"`. Either way, set a default `limit` and a maximum. A client that asks for `limit=1000000` should get your maximum or a 400.

A total count means running `COUNT(*)` over the whole filtered set, which is costly on big tables. Return a total only when the UI needs one.

**Rule of thumb:** use cursor pagination for any list that can grow large or changes often, and offset only for small, stable lists.

## Check yourself

Answer each question, then open the answer to compare.

**1. Why is offset pagination slow on deep pages?**

- A. The database sorts the whole table twice
- B. The client downloads the skipped rows first
- C. The database reads and throws away every skipped row
- D. The server opens a new connection per page

<details>
<summary>Show answer</summary>

**C.** `OFFSET 1000000` reads a million rows to return twenty.

</details>

**2. Why end every sort with a unique field such as `id`?**

- A. So rows with equal values keep a stable order across pages
- B. So the database can skip its index
- C. So the client can sort the page again
- D. So the total count comes back faster

<details>
<summary>Show answer</summary>

**A.** Without a unique tie-breaker, equal rows can swap places between pages.

</details>

**3. What should a client do with a cursor?**

- A. Decode it and add one to the ID inside
- B. Pass it back unchanged to get the next page
- C. Keep it forever as a permanent bookmark
- D. Send it in the `Authorization` header

<details>
<summary>Show answer</summary>

**B.** A cursor is opaque. Clients never build or edit one.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 4](04-methods-and-bodies.md) | Next: [Chapter 6](06-errors.md)
