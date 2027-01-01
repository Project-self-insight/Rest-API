// Quiz data. The first option of every question is the correct one. The page shuffles the options.
var REPO_URL = "https://github.com/Project-self-insight/Rest-API";
var CHAPTERS = [
  {
    "number": 1,
    "title": "What REST is",
    "file": "01-what-rest-is.md"
  },
  {
    "number": 2,
    "title": "HTTP, the language REST speaks",
    "file": "02-http.md"
  },
  {
    "number": 3,
    "title": "Designing resources and URLs",
    "file": "03-resources-and-urls.md"
  },
  {
    "number": 4,
    "title": "Methods in depth and body design",
    "file": "04-methods-and-bodies.md"
  },
  {
    "number": 5,
    "title": "Working with collections",
    "file": "05-collections.md"
  },
  {
    "number": 6,
    "title": "Errors",
    "file": "06-errors.md"
  },
  {
    "number": 7,
    "title": "Reliability",
    "file": "07-reliability.md"
  },
  {
    "number": 8,
    "title": "Caching",
    "file": "08-caching.md"
  },
  {
    "number": 9,
    "title": "Authentication and authorization",
    "file": "09-authentication-and-authorization.md"
  },
  {
    "number": 10,
    "title": "Security hardening",
    "file": "10-security-hardening.md"
  },
  {
    "number": 11,
    "title": "Versioning and change",
    "file": "11-versioning.md"
  },
  {
    "number": 12,
    "title": "Documentation and testing",
    "file": "12-documentation-and-testing.md"
  },
  {
    "number": 13,
    "title": "Advanced patterns",
    "file": "13-advanced-patterns.md"
  },
  {
    "number": 14,
    "title": "Running in production",
    "file": "14-running-in-production.md"
  },
  {
    "number": 15,
    "title": "REST vs GraphQL vs gRPC vs WebSockets",
    "file": "15-rest-vs-alternatives.md"
  },
  {
    "number": 16,
    "title": "Build one end to end",
    "file": "16-build-one.md"
  }
];
var QUESTIONS = [
  {
    "chapter": 1,
    "question": "What does stateless mean in REST?",
    "options": [
      "Each request carries everything the server needs to handle it",
      "The server stores no data of any kind between requests",
      "The client keeps no data between one request and the next",
      "Responses must never be stored by caches or proxies"
    ],
    "why": "The server keeps no memory of the conversation. The database can still hold plenty of state."
  },
  {
    "chapter": 1,
    "question": "In REST, what is a representation?",
    "options": [
      "A snapshot of the resource's state in a format such as JSON",
      "The database row where the resource is stored",
      "The URL that identifies the resource",
      "The HTTP method used to change the resource"
    ],
    "why": "Clients never touch the resource itself. They send and receive representations of it."
  },
  {
    "chapter": 1,
    "question": "An API uses the right HTTP methods and status codes but returns no links. Which Richardson level is it?",
    "options": [
      "Level 2",
      "Level 0",
      "Level 1",
      "Level 3"
    ],
    "why": "Level 2 means resources plus proper HTTP verbs. Level 3 adds hypermedia links."
  },
  {
    "chapter": 2,
    "question": "Which method is idempotent but not safe?",
    "options": [
      "PUT",
      "GET",
      "POST",
      "OPTIONS"
    ],
    "why": "PUT changes data, so it is not safe. Sending the same PUT twice leaves the same state, so it is idempotent."
  },
  {
    "chapter": 2,
    "question": "A request has a valid token, but this user may not delete the book. Which status code fits?",
    "options": [
      "403 Forbidden",
      "401 Unauthorized",
      "400 Bad Request",
      "405 Method Not Allowed"
    ],
    "why": "403 means the server knows who you are and the answer is no. 401 means it does not know who you are."
  },
  {
    "chapter": 2,
    "question": "Which part of a URL is never sent to the server?",
    "options": [
      "The fragment after `#`",
      "The query string after `?`",
      "The path",
      "The port number"
    ],
    "why": "Fragments are used by the browser only."
  },
  {
    "chapter": 3,
    "question": "Which URL follows the naming rules in this chapter?",
    "options": [
      "`/books/42/reviews`",
      "`/getBooks`",
      "`/Book/42.json`",
      "`/books/42/delete`"
    ],
    "why": "Use plural nouns and lowercase, with no verbs and no file extensions."
  },
  {
    "chapter": 3,
    "question": "Where does an optional sort order belong?",
    "options": [
      "In the query string",
      "In the path",
      "In the fragment",
      "In the `Host` header"
    ],
    "why": "The path says which resource. The query string tunes how you want it."
  },
  {
    "chapter": 3,
    "question": "Why must an action such as cancelling an order never use GET?",
    "options": [
      "GET must stay safe, and clients may repeat or prefetch it",
      "GET cannot be sent to a nested URL",
      "GET cannot carry an `Authorization` header",
      "GET responses are always cached for a day"
    ],
    "why": "Crawlers, browsers and proxies feel free to repeat GET requests, so a GET must not change anything."
  },
  {
    "chapter": 4,
    "question": "A book has `title`, `price` and `stock`. You send PUT with only `title` and `price`. What happens to `stock`?",
    "options": [
      "It is removed or reset, because PUT replaces the whole resource",
      "It keeps its old value, because PUT merges the fields",
      "It stays, and the server returns 409 Conflict",
      "It is copied from the client's last GET response"
    ],
    "why": "PUT replaces everything. PATCH is the method that changes only the fields you send."
  },
  {
    "chapter": 4,
    "question": "What should a successful POST that creates a book return?",
    "options": [
      "201 Created with a `Location` header",
      "200 OK with an `Allow` header",
      "202 Accepted with a `Retry-After` header",
      "204 No Content with a `Vary` header"
    ],
    "why": "201 says a resource was created, and `Location` says where it lives."
  },
  {
    "chapter": 4,
    "question": "How should a price be sent in JSON?",
    "options": [
      "As whole minor units plus a currency code",
      "As a float such as 12.99",
      "As a float rounded to two places",
      "As a string with a currency symbol"
    ],
    "why": "Floats cannot store most decimal amounts exactly. Whole cents can."
  },
  {
    "chapter": 5,
    "question": "Why is offset pagination slow on deep pages?",
    "options": [
      "The database reads and throws away every skipped row",
      "The database sorts the whole table twice",
      "The client downloads the skipped rows first",
      "The server opens a new connection per page"
    ],
    "why": "`OFFSET 1000000` reads a million rows to return twenty."
  },
  {
    "chapter": 5,
    "question": "Why end every sort with a unique field such as `id`?",
    "options": [
      "So rows with equal values keep a stable order across pages",
      "So the database can skip its index",
      "So the client can sort the page again",
      "So the total count comes back faster"
    ],
    "why": "Without a unique tie-breaker, equal rows can swap places between pages."
  },
  {
    "chapter": 5,
    "question": "What should a client do with a cursor?",
    "options": [
      "Pass it back unchanged to get the next page",
      "Decode it and add one to the ID inside",
      "Keep it forever as a permanent bookmark",
      "Send it in the `Authorization` header"
    ],
    "why": "A cursor is opaque. Clients never build or edit one."
  },
  {
    "chapter": 6,
    "question": "Why is returning 200 with an error in the body a bad idea?",
    "options": [
      "Monitoring, retries and caches all act on the status code",
      "JSON cannot describe an error in a 200 response",
      "Browsers refuse to read a 200 with an error body",
      "It makes the response too large to parse"
    ],
    "why": "Tools read the status code, not your body."
  },
  {
    "chapter": 6,
    "question": "In Problem Details, which field should client code branch on?",
    "options": [
      "`type`",
      "`title`",
      "`detail`",
      "`instance`"
    ],
    "why": "`type` is the stable identifier of the problem kind. The wording of `title` and `detail` can change."
  },
  {
    "chapter": 6,
    "question": "A client receives 503. What does the split between 4xx and 5xx tell it?",
    "options": [
      "Trying again later may work, because the fault is on the server",
      "The request is wrong and must be changed first",
      "The token has expired and must be refreshed",
      "The resource was deleted and will not return"
    ],
    "why": "4xx means fix the request. 5xx and 429 mean trying again later may work."
  },
  {
    "chapter": 7,
    "question": "`POST /orders` times out. How can the client retry without risking two orders?",
    "options": [
      "Send the retry with the same `Idempotency-Key`",
      "Send the retry as a GET request",
      "Wait one minute before sending it again",
      "Add a random query parameter to the URL"
    ],
    "why": "The server stores the key with the result and replays it for a repeat."
  },
  {
    "chapter": 7,
    "question": "A client sends `If-Match` with an old ETag. What does the server return?",
    "options": [
      "412 Precondition Failed",
      "304 Not Modified",
      "409 Conflict",
      "428 Precondition Required"
    ],
    "why": "The version check failed, so nothing is changed. 428 is for a missing `If-Match`."
  },
  {
    "chapter": 7,
    "question": "Why add jitter to retry delays?",
    "options": [
      "So many clients do not all retry at the same instant",
      "So each retry uses a different connection",
      "So the server can tell the clients apart",
      "So the request body changes on each attempt"
    ],
    "why": "Random delays spread the retries out and give the server room to recover."
  },
  {
    "chapter": 8,
    "question": "What does `Cache-Control: no-cache` mean?",
    "options": [
      "Store it, but check with the server before every reuse",
      "Never store the response anywhere",
      "Store it only in shared caches such as CDNs",
      "Store it for one second at most"
    ],
    "why": "`no-store` is the directive that forbids storing."
  },
  {
    "chapter": 8,
    "question": "A client sends `If-None-Match` and the resource has not changed. What comes back?",
    "options": [
      "304 with no body",
      "200 with the full body",
      "204 with no body",
      "412 with an error body"
    ],
    "why": "304 Not Modified tells the client to reuse its copy."
  },
  {
    "chapter": 8,
    "question": "Which header suits a response that holds one user's own orders?",
    "options": [
      "`Cache-Control: private, no-cache`",
      "`Cache-Control: public, max-age=3600`",
      "`Cache-Control: s-maxage=300`",
      "`Cache-Control: immutable`"
    ],
    "why": "Personal data must stay out of shared caches, so it is `private`."
  },
  {
    "chapter": 9,
    "question": "What is the first step when validating a JWT?",
    "options": [
      "Verify the signature with a key you trust",
      "Read the role from the payload",
      "Decode the header and trust its `alg` value",
      "Compare the token with the last one you saw"
    ],
    "why": "Nothing in the token can be trusted until the signature checks out."
  },
  {
    "chapter": 9,
    "question": "What does PKCE protect?",
    "options": [
      "The authorization code, which is useless without the verifier",
      "The user's password, which is hashed in the browser",
      "The refresh token, which is stored in a cookie",
      "The API key, which is sent by the server"
    ],
    "why": "A stolen code cannot be exchanged, because the verifier never left the app."
  },
  {
    "chapter": 9,
    "question": "`GET /orders/1002` returns another user's order to a logged-in user. What is this bug?",
    "options": [
      "BOLA, a missing object-level authorization check",
      "CSRF, a forged request from another site",
      "CORS, a misconfigured allowed origin",
      "Mass assignment, an unfiltered request body"
    ],
    "why": "The endpoint checked that the caller is logged in, but not that the order is theirs."
  },
  {
    "chapter": 9,
    "question": "Which OAuth flow fits one backend service calling another, with no user involved?",
    "options": [
      "Client credentials",
      "Authorization code with PKCE",
      "Device code",
      "Implicit"
    ],
    "why": "Client credentials is the flow for machine-to-machine calls."
  },
  {
    "chapter": 10,
    "question": "Who enforces CORS?",
    "options": [
      "The browser",
      "The API server",
      "The load balancer",
      "The CDN"
    ],
    "why": "The server only sends headers. Browsers enforce them, and tools such as curl ignore them."
  },
  {
    "chapter": 10,
    "question": "Why is an API that reads its token from the `Authorization` header not exposed to CSRF?",
    "options": [
      "Another site cannot make the browser add that header",
      "Tokens in headers are always encrypted twice",
      "CSRF can only affect GET requests",
      "The CDN checks that header first"
    ],
    "why": "CSRF relies on credentials the browser attaches by itself, which means cookies."
  },
  {
    "chapter": 10,
    "question": "An attacker adds `\"role\": \"admin\"` to a profile update and it is saved. Which defense stops this?",
    "options": [
      "Copy only an approved list of fields from the body",
      "Use parameterized SQL queries",
      "Require HTTPS on every request",
      "Return 404 in place of 403"
    ],
    "why": "This is mass assignment. An allowlist of fields blocks it."
  },
  {
    "chapter": 11,
    "question": "Which change is safe to ship without a new version?",
    "options": [
      "Adding an optional field to a response",
      "Renaming a field in a response",
      "Making an optional input required",
      "Changing a field from string to number"
    ],
    "why": "Additive changes are safe when clients ignore fields they do not know."
  },
  {
    "chapter": 11,
    "question": "What does the `Sunset` header tell clients?",
    "options": [
      "The date this version stops working",
      "The date this version was released",
      "The time this cache entry expires",
      "The time the rate limit resets"
    ],
    "why": "`Deprecation` says a version is deprecated. `Sunset` gives its end date."
  },
  {
    "chapter": 11,
    "question": "Which versioning strategy is the most common and the easiest to run?",
    "options": [
      "A version in the URL path",
      "A version in a custom media type",
      "A version in the request body",
      "A version in a cookie"
    ],
    "why": "`/v1/books` is obvious and easy to route, test and cache."
  },
  {
    "chapter": 12,
    "question": "What is an OpenAPI file?",
    "options": [
      "A machine-readable description of an API's paths, inputs and outputs",
      "A log of every request that the API has served",
      "A report that a load test writes when it ends",
      "A list of the client keys that may call the API"
    ],
    "why": "Tools turn it into docs, SDKs, mock servers and validation."
  },
  {
    "chapter": 12,
    "question": "In design-first development, what is written first?",
    "options": [
      "The OpenAPI file, reviewed before any code",
      "The database schema, followed by the code",
      "The server code, followed by generated docs",
      "The client SDK, followed by the server"
    ],
    "why": "Design mistakes are cheap to fix while the API is still only a file."
  },
  {
    "chapter": 12,
    "question": "Which test layer checks that responses match the OpenAPI file?",
    "options": [
      "Contract tests",
      "Unit tests",
      "Load tests",
      "End-to-end tests"
    ],
    "why": "A contract test fails the build when code and contract disagree."
  },
  {
    "chapter": 13,
    "question": "Why use a presigned URL for large uploads?",
    "options": [
      "The client uploads straight to storage, so your servers never carry the bytes",
      "The API compresses the file first, so the upload finishes much sooner",
      "The upload skips validation, so every file type and size is accepted",
      "The file is split across API servers, so no single one is overloaded"
    ],
    "why": "The API only hands out a short-lived URL. Storage does the heavy lifting."
  },
  {
    "chapter": 13,
    "question": "How does a webhook receiver know a call really came from you?",
    "options": [
      "It checks an HMAC signature made with a shared secret",
      "It checks that the request method is POST",
      "It checks the sender's `User-Agent` header",
      "It checks that the body is valid JSON"
    ],
    "why": "Only someone with the secret can produce a matching signature."
  },
  {
    "chapter": 13,
    "question": "Webhook delivery is \"at least once\". What must a receiver do?",
    "options": [
      "Skip event IDs it has already handled",
      "Answer 500 to stop the retries",
      "Handle events strictly in arrival order",
      "Ask the sender to resend every event"
    ],
    "why": "The same event can arrive twice, so receivers dedupe on the event ID."
  },
  {
    "chapter": 13,
    "question": "Which technique gives a two-way connection for chat?",
    "options": [
      "WebSocket",
      "Long polling",
      "Server-Sent Events",
      "Webhook"
    ],
    "why": "Server-Sent Events only flow from server to client. A WebSocket carries messages both ways."
  },
  {
    "chapter": 14,
    "question": "A token bucket holds 10 tokens and gains 1 per second. What can a client do after a quiet spell?",
    "options": [
      "Send 10 requests at once, then about 1 per second",
      "Send 1 request per second, with no bursts",
      "Send 20 requests at once, then wait 10 seconds",
      "Send any number of requests for one second"
    ],
    "why": "A full bucket allows a burst of its size. After that, the refill rate is the limit."
  },
  {
    "chapter": 14,
    "question": "Why watch p95 or p99 latency, not the average?",
    "options": [
      "An average can hide that some users wait far longer",
      "Percentiles are cheaper to compute than averages",
      "Averages cannot be drawn on a dashboard",
      "Percentiles leave out the slowest requests"
    ],
    "why": "An average of 100 ms can hide one user in a hundred waiting five seconds."
  },
  {
    "chapter": 14,
    "question": "What does a circuit breaker do?",
    "options": [
      "Stops calling a failing dependency for a while and fails fast",
      "Restarts the server when its memory runs low",
      "Blocks clients that go over their rate limit",
      "Encrypts traffic between internal services"
    ],
    "why": "Failing fast keeps your own workers from piling up behind a broken dependency."
  },
  {
    "chapter": 14,
    "question": "Why can a load balancer add and remove app servers freely?",
    "options": [
      "The servers are stateless, so any of them can take any request",
      "The servers share one process, so they always start together",
      "The servers cache every response, so none is computed twice",
      "The servers are versioned, so old ones are kept as backups"
    ],
    "why": "No server holds session memory, so none of them is special."
  },
  {
    "chapter": 15,
    "question": "A mobile app and a web app need very different slices of the same data. Which style was built for that?",
    "options": [
      "GraphQL",
      "REST",
      "gRPC",
      "SOAP"
    ],
    "why": "With GraphQL the client writes a query for exactly the fields it needs."
  },
  {
    "chapter": 15,
    "question": "Which style fits fast calls between your own internal services?",
    "options": [
      "gRPC",
      "GraphQL",
      "WebSocket",
      "SOAP"
    ],
    "why": "gRPC uses a typed contract and a compact binary format."
  },
  {
    "chapter": 15,
    "question": "What is over-fetching?",
    "options": [
      "An endpoint returns far more fields than the screen needs",
      "One screen needs several calls to collect its data",
      "A client retries a failed request too many times",
      "A cache keeps a response for longer than it should"
    ],
    "why": "Needing several calls for one screen is the opposite problem, called under-fetching."
  },
  {
    "chapter": 16,
    "question": "In the example API, what does PATCH return when `If-Match` is missing?",
    "options": [
      "428 Precondition Required",
      "400 Bad Request",
      "412 Precondition Failed",
      "422 Unprocessable Content"
    ],
    "why": "428 tells the client it must send a condition. 412 is for a stale one."
  },
  {
    "chapter": 16,
    "question": "Why does the PATCH handler copy only `title` and `price` from the body?",
    "options": [
      "To block mass assignment of fields such as `id`",
      "To keep the response body small",
      "To make the request idempotent",
      "To avoid parsing the JSON twice"
    ],
    "why": "Unknown fields are ignored, so a client cannot overwrite fields it should not touch."
  },
  {
    "chapter": 16,
    "question": "What does `find_errors` return when both `title` and `price` are invalid?",
    "options": [
      "A list with both problems, so the client sees them in one 422",
      "Only the first problem that it finds",
      "An exception that Flask turns into a 500",
      "An empty list and a warning in the log"
    ],
    "why": "Reporting every invalid field at once saves the client one round trip per mistake."
  }
];
