[Course home](../README.md) | Previous: [Chapter 6](06-errors.md) | Next: [Chapter 8](08-caching.md)

# Chapter 7: Reliability

Networks drop requests, so a reliable API makes retries safe and stops two clients from overwriting each other.

## 7.1 The retry problem

A client sends `POST /orders` and the connection times out. The client cannot tell whether the order went through. If it retries, it may create two orders. If it gives up, it may have created none. Idempotency solves this.

## 7.2 Idempotency keys

The client creates a unique key, usually a UUID, and sends it with the request. The server stores the key together with the result. When the same key arrives again, the server returns the stored result and does not repeat the work.

```http
POST /orders HTTP/1.1
Idempotency-Key: "b3f1c2d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d"
Content-Type: application/json

{"bookId": 42, "quantity": 1}
```

The server handles it in this order.

1. Read the key from the header. If the endpoint requires one and it is missing, return 400.
2. Look the key up in a shared store such as Redis or a database table.
3. Key not found: save it as “in progress”, do the work, save the response under the key, and return it.
4. Key found and finished: return the saved response without doing any work.
5. Key found and still in progress: return 409, so the client waits and tries again.
6. Key found with a different request body: return 422, because a key must not be reused for a different request.

Those status codes follow the IETF draft for the [Idempotency-Key header](https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header). As of 1 January 2027 it is still a draft (version 09, November 2026), but the header is already a common convention in payment APIs. The draft writes the value in quotes, and many existing APIs accept it without. Keys usually expire after a set time, such as 24 hours.

## 7.3 Retrying well on the client

| Rule | Reason |
| --- | --- |
| Retry only on network errors, 429, 502, 503 and 504 | Other 4xx responses will fail the same way again |
| Retry GET, PUT and DELETE freely. Retry POST and PATCH only with an idempotency key. | A repeated non-idempotent call can do the work twice |
| Wait longer each time: 1s, 2s, 4s, 8s | Exponential backoff gives the server room to recover |
| Add a random extra delay, called jitter | It stops thousands of clients from retrying at the same instant |
| Obey `Retry-After` when the server sends it | The server knows when it will be ready |
| Cap the attempts and put a timeout on every call | A retry loop without a limit makes an outage worse |

## 7.4 Lost updates and optimistic locking

Alice and Bob both open book 42 and see a price of 1299. Alice saves a new price of 999. Bob, still looking at the old data, changes the title and saves with a PUT that sends the whole book. His request writes the old price back. Alice’s change is gone and nobody was warned. This is the lost update problem.

The fix uses ETags. An ETag is a version tag for a representation, such as a hash or a version number.

1. `GET /books/42` returns the book with `ETag: "v7"`.
2. The client sends its change with `If-Match: "v7"`.
3. If the book is still at v7, the server applies the change and returns `ETag: "v8"`.
4. If someone else changed it first, the tags differ. The server returns 412 Precondition Failed and changes nothing.
5. The client fetches the new version, reapplies its edit and tries again.

```http
PATCH /books/42 HTTP/1.1
If-Match: "v7"
Content-Type: application/merge-patch+json

{"title": "Dune: Deluxe Edition"}
```

This is optimistic locking: assume there is no conflict and check at write time. To make clients use it, return 428 Precondition Required when `If-Match` is missing.

## 7.5 Long-running work

Some jobs take minutes, such as building a report or importing a large file. Do not hold the connection open. Accept the job, and give the client a URL where it can check progress.

```http
POST /reports HTTP/1.1
Content-Type: application/json

{"type": "sales", "month": "2026-12"}
```

```http
HTTP/1.1 202 Accepted
Location: /jobs/j_123
Retry-After: 5
```

```http
GET /jobs/j_123 HTTP/1.1
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id": "j_123", "status": "running", "progress": 40}
```

When the job ends, the status resource reports `"status": "succeeded"` and links to the result, for example `"result": "/reports/r_77"`. The client can poll that URL, or you can call its webhook when the job is done ([Chapter 13](13-advanced-patterns.md)).

## 7.6 Timeouts

Every network call needs a timeout. That covers the client calling your API and your API calling its database and other services. Without one, a single slow dependency ties up every worker and turns into a full outage.

**Rule of thumb:** assume every request will be sent twice and every resource will be edited by two people at once.

## Check yourself

Answer each question, then open the answer to compare.

**1. `POST /orders` times out. How can the client retry without risking two orders?**

- A. Send the retry as a GET request
- B. Wait one minute before sending it again
- C. Send the retry with the same `Idempotency-Key`
- D. Add a random query parameter to the URL

<details>
<summary>Show answer</summary>

**C.** The server stores the key with the result and replays it for a repeat.

</details>

**2. A client sends `If-Match` with an old ETag. What does the server return?**

- A. 412 Precondition Failed
- B. 304 Not Modified
- C. 409 Conflict
- D. 428 Precondition Required

<details>
<summary>Show answer</summary>

**A.** The version check failed, so nothing is changed. 428 is for a missing `If-Match`.

</details>

**3. Why add jitter to retry delays?**

- A. So each retry uses a different connection
- B. So many clients do not all retry at the same instant
- C. So the server can tell the clients apart
- D. So the request body changes on each attempt

<details>
<summary>Show answer</summary>

**B.** Random delays spread the retries out and give the server room to recover.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 6](06-errors.md) | Next: [Chapter 8](08-caching.md)
