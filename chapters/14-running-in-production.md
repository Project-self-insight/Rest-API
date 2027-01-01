[Course home](../README.md) | Previous: [Chapter 13](13-advanced-patterns.md) | Next: [Chapter 15](15-rest-vs-alternatives.md)

# Chapter 14: Running in production

A production API needs limits, layers and visibility, so one bad client or one slow dependency cannot take everything down.

## 14.1 The request path

A request passes through several layers before it reaches your code, and each layer has one job.

![Animation: a request passes through the client, CDN, API gateway, load balancer and app servers, then reaches the cache, database and queue.](../assets/request-path.svg)

Read it from the top down. A request crosses every layer on its way in, and the response returns the same way.

Because the app servers are stateless, any of them can take any request. That single property is what lets the load balancer add and remove servers freely.

## 14.2 Rate limiting

Rate limiting caps how many requests a client may send in a period. It protects the service and keeps use fair.

| Algorithm | How it works | Trade-off |
| --- | --- | --- |
| Fixed window | Count requests per clock window, such as 100 per minute, and reset at the boundary | Simple. Lets a client send a double burst across the boundary. |
| Sliding window log | Store a timestamp per request and count those in the last 60 seconds | Exact, but uses more memory |
| Sliding window counter | Blend the counts of the current and previous windows | Close to exact with little memory |
| Token bucket | A bucket refills at a steady rate, and each request spends one token | Allows short bursts up to the bucket size |
| Leaky bucket | Requests queue and leave at a steady rate | Smooth output. Bursts wait or are dropped. |

Picture the token bucket as a jar that holds 10 coins. One coin drops in every second, and each request costs one coin. A quiet client saves up 10 coins and can send 10 requests at once. A client that never stops gets one request per second.

![Animation: a bucket of four tokens. A burst of four requests passes, a fifth gets 429, then the tokens refill one at a time.](../assets/token-bucket.svg)

Limit by API key or user ID, not only by IP address, because many users can share one IP. When you run several servers, keep the counters in a shared store such as Redis.

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
Content-Type: application/problem+json

{"type": "https://api.example.com/problems/rate-limited", "title": "Too many requests", "status": 429, "detail": "Limit is 100 requests per minute. Try again in 30 seconds."}
```

`Retry-After` is the standard header, and clients should obey it. Many APIs also report the quota in the unofficial headers `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`. An IETF draft defines standard `RateLimit` and `RateLimit-Policy` headers to replace them. As of 1 January 2027 it is [still a draft](https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-ratelimit-headers) (version 12, November 2026), and its syntax has changed between versions.

## 14.3 Scaling

| Technique | What it does |
| --- | --- |
| Horizontal scaling | Adds more identical stateless servers behind the load balancer |
| Caching | Answers repeat reads from the CDN or from Redis |
| Read replicas | Sends reads to database copies and writes to the primary |
| Connection pooling | Reuses database connections instead of opening one per request |
| Async processing | Moves slow work to a queue and workers |
| Fixing N+1 queries | Loads related rows in one query instead of one query per row |

The N+1 problem looks like this. You fetch 50 orders, then run one more query per order to get its customer. That is 51 queries. Fetch all 50 customers in one query with `WHERE id IN (...)`, or use a join.

## 14.4 Resilience

| Pattern | Idea |
| --- | --- |
| Timeout | Give up on a slow call after a set time |
| Retry with backoff and jitter | Try again, waiting longer each time, with some randomness |
| Circuit breaker | After repeated failures, stop calling the broken dependency for a while and fail fast |
| Bulkhead | Give each dependency its own limited pool, so one slow one cannot use up every worker |
| Graceful degradation | Return a reduced answer instead of an error, such as a book without its recommendations |
| Load shedding | When overloaded, reject extra requests early with 503 |

## 14.5 Observability

| Signal | Question it answers | Example |
| --- | --- | --- |
| Logs | What happened on this request? | Structured JSON lines with request ID, route, status and duration |
| Metrics | How is the system doing overall? | Request rate, error rate and latency percentiles |
| Traces | Where did the time go across services? | Spans joined by the W3C `traceparent` header |

Watch percentiles, not averages. An average of 100 ms can hide that one user in a hundred waits five seconds. The RED method gives a starting dashboard for every endpoint: rate, errors and duration.

## 14.6 Health checks

| Check | Question | Who acts on it |
| --- | --- | --- |
| Liveness, often `/livez` | Is the process running? | The orchestrator restarts it on failure |
| Readiness, often `/readyz` | Can it take traffic now? | The load balancer stops sending it requests on failure |

## 14.7 Deploying safely

Ship new versions without downtime by using rolling deploys, blue-green switches, or canary releases that send a small share of traffic to the new version first. Old and new code run side by side during a rollout, so database changes must work with both.

**Rule of thumb:** every call gets a timeout, every client gets a limit, and every request gets an ID you can trace.

## Check yourself

Answer each question, then open the answer to compare.

**1. A token bucket holds 10 tokens and gains 1 per second. What can a client do after a quiet spell?**

- A. Send 1 request per second, with no bursts
- B. Send 20 requests at once, then wait 10 seconds
- C. Send any number of requests for one second
- D. Send 10 requests at once, then about 1 per second

<details>
<summary>Show answer</summary>

**D.** A full bucket allows a burst of its size. After that, the refill rate is the limit.

</details>

**2. Why watch p95 or p99 latency, not the average?**

- A. Percentiles are cheaper to compute than averages
- B. An average can hide that some users wait far longer
- C. Averages cannot be drawn on a dashboard
- D. Percentiles leave out the slowest requests

<details>
<summary>Show answer</summary>

**B.** An average of 100 ms can hide one user in a hundred waiting five seconds.

</details>

**3. What does a circuit breaker do?**

- A. Restarts the server when its memory runs low
- B. Blocks clients that go over their rate limit
- C. Encrypts traffic between internal services
- D. Stops calling a failing dependency for a while and fails fast

<details>
<summary>Show answer</summary>

**D.** Failing fast keeps your own workers from piling up behind a broken dependency.

</details>

**4. Why can a load balancer add and remove app servers freely?**

- A. The servers share one process, so they always start together
- B. The servers cache every response, so none is computed twice
- C. The servers are stateless, so any of them can take any request
- D. The servers are versioned, so old ones are kept as backups

<details>
<summary>Show answer</summary>

**C.** No server holds session memory, so none of them is special.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 13](13-advanced-patterns.md) | Next: [Chapter 15](15-rest-vs-alternatives.md)
