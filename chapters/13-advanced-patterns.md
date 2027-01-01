[Course home](../README.md) | Previous: [Chapter 12](12-documentation-and-testing.md) | Next: [Chapter 14](14-running-in-production.md)

# Chapter 13: Advanced patterns

These patterns cover what plain CRUD does not: many items at once, large files, events pushed by the server and live updates.

## 13.1 Bulk operations

Creating 1,000 books with 1,000 requests is slow. A bulk endpoint accepts many items in one call.

```http
POST /books/bulk HTTP/1.1
Content-Type: application/json

{"items": [{"title": "Dune", "price": 1299}, {"title": "", "price": -5}]}
```

Decide the failure rule before you build it.

| Rule | Behavior | Response |
| --- | --- | --- |
| All or nothing | One bad item rejects the whole batch | 201 on success, 422 on failure |
| Partial success | Good items are saved and bad ones are reported | 207 Multi-Status, or 200, with one result per item |

```json
{
  "results": [
    {"index": 0, "status": 201, "id": 43},
    {"index": 1, "status": 422, "error": "title must not be empty"}
  ]
}
```

Always cap the batch size. For very large imports, switch to the long-running job pattern from [Chapter 7](07-reliability.md).

## 13.2 File uploads and downloads

| Method | How it works | Use it when |
| --- | --- | --- |
| Raw body | `PUT /books/42/cover` with `Content-Type: image/png` and the bytes as the body | One small file |
| Multipart form | `POST` with `Content-Type: multipart/form-data`, carrying the file and other fields | A file plus metadata, or a browser form |
| Presigned URL | The API returns a short-lived URL, and the client uploads straight to object storage | Large files. Your servers never carry the bytes. |
| Resumable upload | The file goes up in parts and can resume after a failure | Very large files or weak networks |

The presigned flow has three calls. The client asks the API for an upload URL, sends the file to storage with a PUT, then tells the API the upload is done. Check file type and size on the server, and never trust the file name or `Content-Type` the client sent.

For downloads, support `Range` requests so clients can resume. The response to a range request is 206 Partial Content.

## 13.3 Webhooks

A webhook reverses the direction of the call. The client does not keep asking whether something happened. Your server sends an HTTP POST to a URL the client registered, at the moment the event happens.

```http
POST /hooks/bookstore HTTP/1.1
Host: client.example.com
Content-Type: application/json
Webhook-Id: evt_901
Webhook-Timestamp: 1798827180
Webhook-Signature: sha256=9b2f...c41e

{"type": "order.shipped", "createdAt": "2027-01-01T18:13:00Z", "data": {"orderId": 9}}
```

| Concern | Practice |
| --- | --- |
| Proof of sender | Sign the body with HMAC and a shared secret. The receiver computes the same signature and compares. |
| Replay | Include a timestamp in the signed content, and reject old events |
| Failed delivery | Retry with backoff until the receiver returns a 2xx. Delivery is “at least once”. |
| Duplicates | Give every event a unique ID. Receivers skip IDs they have already handled. |
| Order | Not guaranteed. Include a timestamp or sequence number. |
| Slow receivers | Receivers should answer 200 quickly and do the work from a queue |

## 13.4 Hypermedia

At Richardson level 3, a response includes links to related resources and to the actions allowed right now. The client follows links instead of building URLs. This is HATEOAS.

```json
{
  "id": 9,
  "status": "pending",
  "total": 2598,
  "_links": {
    "self": {"href": "/orders/9"},
    "cancel": {"href": "/orders/9/cancellation"},
    "customer": {"href": "/customers/7"}
  }
}
```

Once the order ships, the `cancel` link disappears, so the client learns what is possible from the response itself. HAL, JSON:API and Siren are formats for this. Few public APIs go all the way, but almost all adopt the idea for paging links.

## 13.5 Real-time options

REST is request and response. When the server must push data, choose one of these.

| Technique | How it works | Direction | Use it for |
| --- | --- | --- | --- |
| Short polling | The client asks again every few seconds | Client pulls | Simple, infrequent status checks |
| Long polling | The server holds the request open until it has news | Client pulls | Where nothing better is available |
| Server-Sent Events | One long HTTP response that the server keeps writing events to | Server to client | Feeds, notifications, streamed text |
| WebSocket | A two-way connection that starts as an HTTP request | Both ways | Chat, games, shared editing |
| Webhook | Your server calls the client’s server | Server to server | Events between backends |

## 13.6 Compression

Support `gzip` or Brotli through `Accept-Encoding` and `Content-Encoding`. JSON compresses very well. Combine compression with paging and field selection before you reach for a binary format.

**Rule of thumb:** when an endpoint gets complicated, check whether an async job, a webhook or a presigned URL makes it simple again.

## Check yourself

Answer each question, then open the answer to compare.

**1. Why use a presigned URL for large uploads?**

- A. The API compresses the file first, so the upload finishes much sooner
- B. The client uploads straight to storage, so your servers never carry the bytes
- C. The upload skips validation, so every file type and size is accepted
- D. The file is split across API servers, so no single one is overloaded

<details>
<summary>Show answer</summary>

**B.** The API only hands out a short-lived URL. Storage does the heavy lifting.

</details>

**2. How does a webhook receiver know a call really came from you?**

- A. It checks that the request method is POST
- B. It checks the sender's `User-Agent` header
- C. It checks an HMAC signature made with a shared secret
- D. It checks that the body is valid JSON

<details>
<summary>Show answer</summary>

**C.** Only someone with the secret can produce a matching signature.

</details>

**3. Webhook delivery is "at least once". What must a receiver do?**

- A. Answer 500 to stop the retries
- B. Skip event IDs it has already handled
- C. Handle events strictly in arrival order
- D. Ask the sender to resend every event

<details>
<summary>Show answer</summary>

**B.** The same event can arrive twice, so receivers dedupe on the event ID.

</details>

**4. Which technique gives a two-way connection for chat?**

- A. WebSocket
- B. Long polling
- C. Server-Sent Events
- D. Webhook

<details>
<summary>Show answer</summary>

**A.** Server-Sent Events only flow from server to client. A WebSocket carries messages both ways.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 12](12-documentation-and-testing.md) | Next: [Chapter 14](14-running-in-production.md)
