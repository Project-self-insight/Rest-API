[Course home](../README.md) | Previous: [Chapter 2](02-http.md) | Next: [Chapter 4](04-methods-and-bodies.md)

# Chapter 3: Designing resources and URLs

A good URL names a thing, never an action, and a reader can guess it without opening the docs.

## 3.1 Find the resources first

List the nouns in your domain. For a bookstore they are books, authors, orders, customers and reviews. Each noun becomes a collection, and each item in it becomes a single resource.

| Kind | URL | Meaning |
| --- | --- | --- |
| Collection | `/books` | All books |
| Single resource | `/books/42` | One book |
| Sub-collection | `/books/42/reviews` | The reviews that belong to book 42 |
| Singleton | `/books/42/cover` | Exactly one thing, so no ID is needed |

## 3.2 Naming rules

| Rule | Good | Avoid |
| --- | --- | --- |
| Nouns, not verbs | `GET /books` | `GET /getBooks` |
| Plural collection names | `/books/42` | `/book/42` |
| Lowercase with hyphens | `/order-items` | `/orderItems`, `/Order_Items` |
| No file extensions | `/books/42` | `/books/42.json` |
| No trailing slash | `/books` | `/books/` |
| Shallow nesting | `/books/42/reviews` | `/authors/7/books/42/reviews/3/replies` |

When nesting gets deep, give the child its own top-level URL. Once you know the review ID, `/reviews/3` is enough.

## 3.3 Path or query string

The path says which resource. The query string tunes how you want it.

| Need | Where | Example |
| --- | --- | --- |
| Identify one resource | Path | `/books/42` |
| Filter, sort, page or search a collection | Query string | `/books?genre=scifi&sort=title` |
| Optional settings | Query string | `/books/42?fields=title,price` |

A quick test: if the value is required to find the thing, it goes in the path. If it is optional, it goes in the query string.

## 3.4 Actions that are not CRUD

Some operations do not fit create, read, update and delete. Cancelling an order is one. There are three ways to model it.

| Option | Example | Use it when |
| --- | --- | --- |
| Change a field | `PATCH /orders/9` with `{"status": "cancelled"}` | The action is only a state change |
| Turn the action into a resource | `POST /orders/9/cancellation` | The action has its own data, such as a reason, or its history matters |
| Verb sub-resource | `POST /orders/9/cancel` | Nothing else reads well. Many large public APIs do this. |

Always use POST for actions. Never use GET, because GET must stay safe. Crawlers, browsers and proxies feel free to repeat GET requests.

## 3.5 Choosing IDs

| ID type | Example | Strength | Weakness |
| --- | --- | --- | --- |
| Auto-increment integer | `42` | Short and readable | Guessable, and it reveals how many records exist |
| Random UUID (version 4) | `3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90` | Unguessable. Any server can create one. | Long, and random order is hard on database indexes |
| Time-ordered UUID (version 7) or ULID | `01946f3a-7c2b-7d4e-9a1f-3b5c7d9e1f20` | Unguessable and sorts by creation time | Reveals creation time |
| Prefixed ID | `ord_8fK2x` | Shows the type at a glance | You must generate it yourself |

Guessable IDs are not a security hole on their own. They become one when the authorization check is missing, which [Chapter 9](09-authentication-and-authorization.md) covers.

## 3.6 Relationships

Link related resources by ID or by URL. `"authorId": 7` is simple, and `"author": "/authors/7"` is more self-describing. Pick one style and keep it everywhere.

**Rule of thumb:** when you want a verb in the URL, first look for the noun hiding behind it.

## Check yourself

Answer each question, then open the answer to compare.

**1. Which URL follows the naming rules in this chapter?**

- A. `/books/42/reviews`
- B. `/getBooks`
- C. `/Book/42.json`
- D. `/books/42/delete`

<details>
<summary>Show answer</summary>

**A.** Use plural nouns and lowercase, with no verbs and no file extensions.

</details>

**2. Where does an optional sort order belong?**

- A. In the path
- B. In the fragment
- C. In the `Host` header
- D. In the query string

<details>
<summary>Show answer</summary>

**D.** The path says which resource. The query string tunes how you want it.

</details>

**3. Why must an action such as cancelling an order never use GET?**

- A. GET cannot be sent to a nested URL
- B. GET cannot carry an `Authorization` header
- C. GET must stay safe, and clients may repeat or prefetch it
- D. GET responses are always cached for a day

<details>
<summary>Show answer</summary>

**C.** Crawlers, browsers and proxies feel free to repeat GET requests, so a GET must not change anything.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 2](02-http.md) | Next: [Chapter 4](04-methods-and-bodies.md)
