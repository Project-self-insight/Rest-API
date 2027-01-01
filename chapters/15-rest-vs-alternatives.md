[Course home](../README.md) | Previous: [Chapter 14](14-running-in-production.md) | Next: [Chapter 16](16-build-one.md)

# Chapter 15: REST vs GraphQL vs gRPC vs WebSockets

REST is the right default for public and CRUD-style APIs, and each alternative wins in one specific situation.

| Aspect | REST | GraphQL | gRPC | WebSocket |
| --- | --- | --- | --- | --- |
| Shape | Many URLs, one per resource | One endpoint, and the client writes a query | Remote function calls | A lasting two-way channel |
| Data format | JSON text | JSON text | Protocol Buffers, binary | Anything |
| Contract | OpenAPI, optional | Typed schema, required | `.proto` file, required | None built in |
| HTTP caching | Built in | Hard, since most calls are POST | Not available | Not available |
| Streaming | Limited | Subscriptions | Built in, both ways | Built in, both ways |
| In browsers | Works directly | Works directly | Needs a proxy | Works directly |
| Best for | Public APIs, CRUD, cacheable reads | Many clients that each need different data | Fast calls between your own services | Chat, live updates, games |
| Main pain | Too much or too little data per call | Query cost control and caching | Hard to inspect by hand | Lasting connections are harder to scale |

“Too much or too little data” names two REST problems. Over-fetching means the endpoint returns 30 fields when the screen needs 3. Under-fetching means one screen needs five calls. GraphQL was built to fix both, and REST softens them with `fields` and `expand`.

Use these questions to choose.

1. Is the API public, or used by third parties? Choose REST.
2. Do web and mobile clients need very different slices of the same data? Consider GraphQL.
3. Are both ends your own services, with tight latency needs? Consider gRPC.
4. Must both sides send messages at any time? Use a WebSocket.

Many systems mix them: REST at the edge, gRPC between internal services, and a WebSocket for the live parts. SOAP, the older XML-based style, still runs in banks and large enterprises, but new work rarely starts there.

**Rule of thumb:** start with REST, and switch one part of the system only when you can name the problem the alternative solves.

## Check yourself

Answer each question, then open the answer to compare.

**1. A mobile app and a web app need very different slices of the same data. Which style was built for that?**

- A. REST
- B. gRPC
- C. GraphQL
- D. SOAP

<details>
<summary>Show answer</summary>

**C.** With GraphQL the client writes a query for exactly the fields it needs.

</details>

**2. Which style fits fast calls between your own internal services?**

- A. gRPC
- B. GraphQL
- C. WebSocket
- D. SOAP

<details>
<summary>Show answer</summary>

**A.** gRPC uses a typed contract and a compact binary format.

</details>

**3. What is over-fetching?**

- A. One screen needs several calls to collect its data
- B. A client retries a failed request too many times
- C. A cache keeps a response for longer than it should
- D. An endpoint returns far more fields than the screen needs

<details>
<summary>Show answer</summary>

**D.** Needing several calls for one screen is the opposite problem, called under-fetching.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 14](14-running-in-production.md) | Next: [Chapter 16](16-build-one.md)
