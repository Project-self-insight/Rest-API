[Course home](../README.md) | Previous: [Chapter 5](05-collections.md) | Next: [Chapter 7](07-reliability.md)

# Chapter 6: Errors

A good error tells the client what went wrong, whether a retry will help and how to fix it, in the same shape every time.

## 6.1 Three rules

1. Use the right status code. Never return 200 with an error in the body, because monitoring, retries and caches all read the status code.
2. Use one error format across the whole API.
3. Never leak internals. No stack traces, SQL or file paths in a response.

## 6.2 Problem Details

RFC 9457 defines a standard JSON error format called Problem Details, with the media type `application/problem+json`. It replaced the older RFC 7807 in 2023.

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://api.example.com/problems/validation-error",
  "title": "Your request is not valid.",
  "status": 422,
  "detail": "Two fields failed validation.",
  "instance": "/books",
  "errors": [
    {"field": "price", "message": "must be a whole number, 0 or more"},
    {"field": "title", "message": "is required"}
  ],
  "requestId": "req_8fK2x"
}
```

| Field | Meaning |
| --- | --- |
| `type` | A URI that identifies the kind of problem. Client code branches on this. |
| `title` | A short summary of the problem type. The same for every occurrence. |
| `status` | The HTTP status code, repeated for convenience |
| `detail` | An explanation of this specific occurrence, written for a person |
| `instance` | A URI that identifies this specific occurrence |
| Extra fields | Anything else you need, such as `errors` or `requestId` |

Client code should branch on `type` or a stable error code. It should never parse the text of `title` or `detail`, because wording changes.

## 6.3 Which code when

| Situation | Code |
| --- | --- |
| The body is not valid JSON | 400 |
| A required field is missing or a value is out of range | 422 |
| No token, or an expired token | 401 |
| A valid token, but no permission | 403 |
| The resource does not exist | 404 |
| The resource exists, but this caller must not learn that | 404 |
| A duplicate, such as an email that is already registered | 409 |
| An edit based on a stale version | 412 |
| Too many requests | 429 |
| An unexpected bug | 500 |
| A dependency is down or slow | 502, 503 or 504 |

A 4xx means the same request will fail again until the client changes it. A 5xx or a 429 means trying again later may work. Clients build retry logic on that split, so keep it clean.

## 6.4 Validation errors

Report every invalid field in one response, not one per round trip. Give each one a machine-readable field name and a human message. Always validate on the server, even when the client validates too.

## 6.5 Request IDs

Create an ID for every request. Return it in a response header such as `X-Request-Id` and in error bodies, and write it on every log line the request produces. When someone reports a failure, that ID finds the logs in seconds.

**Rule of thumb:** the status code is for machines, the `type` is for client code, and the `detail` is for people.

## Check yourself

Answer each question, then open the answer to compare.

**1. Why is returning 200 with an error in the body a bad idea?**

- A. JSON cannot describe an error in a 200 response
- B. Monitoring, retries and caches all act on the status code
- C. Browsers refuse to read a 200 with an error body
- D. It makes the response too large to parse

<details>
<summary>Show answer</summary>

**B.** Tools read the status code, not your body.

</details>

**2. In Problem Details, which field should client code branch on?**

- A. `type`
- B. `title`
- C. `detail`
- D. `instance`

<details>
<summary>Show answer</summary>

**A.** `type` is the stable identifier of the problem kind. The wording of `title` and `detail` can change.

</details>

**3. A client receives 503. What does the split between 4xx and 5xx tell it?**

- A. The request is wrong and must be changed first
- B. Trying again later may work, because the fault is on the server
- C. The token has expired and must be refreshed
- D. The resource was deleted and will not return

<details>
<summary>Show answer</summary>

**B.** 4xx means fix the request. 5xx and 429 mean trying again later may work.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 5](05-collections.md) | Next: [Chapter 7](07-reliability.md)
