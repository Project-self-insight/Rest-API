# REST API crash course

A course that goes from HTTP basics to running an API in production. It has 17 chapters, a working example API, animated diagrams and a quiz.

![Animation: a request travels from the client to the server, and a response with a status code travels back.](assets/request-response.svg)

## Course map

This course has 17 chapters in six parts. Read them in order the first time, since later chapters build on earlier ones.

| Part | Chapters | What you can do after it |
| --- | --- | --- |
| Foundations | 1 to 2 | Explain REST and read any HTTP request or response |
| Core design | 3 to 6 | Design clean URLs, pick the right method and status code, shape JSON bodies and errors |
| Reliability and speed | 7 to 8 | Make retries safe, stop lost updates, cache responses |
| Security | 9 to 10 | Choose an auth scheme and defend against the common API attacks |
| Shipping and scale | 11 to 15 | Version, document, test and run an API, and know when REST is the wrong tool |
| Practice | 16 to 17 | Build a small API end to end and test yourself |

One running example is used throughout: a bookstore API with books, authors and orders at `api.example.com`. Examples use raw HTTP, curl and Python with Flask. The Python is written with plain loops and explicit steps.

Chapters 1 to 16 each open with the main point and end with a rule of thumb and a short quiz. Type the curl commands against the [Chapter 16](chapters/16-build-one.md) API as you go. Seeing a 412 come back teaches more than reading about it.

## Chapters

| # | Chapter | What it covers |
| --- | --- | --- |
| 1 | [What REST is](chapters/01-what-rest-is.md) | APIs, resources, the six REST constraints and the maturity levels |
| 2 | [HTTP, the language REST speaks](chapters/02-http.md) | URLs, requests, responses, methods, status codes and headers |
| 3 | [Designing resources and URLs](chapters/03-resources-and-urls.md) | Naming, nesting, path or query string, actions and IDs |
| 4 | [Methods in depth and body design](chapters/04-methods-and-bodies.md) | CRUD mapping, PUT or PATCH, content negotiation and JSON conventions |
| 5 | [Working with collections](chapters/05-collections.md) | Filtering, sorting, search, field selection and pagination |
| 6 | [Errors](chapters/06-errors.md) | Error format, Problem Details, validation and which code to use |
| 7 | [Reliability](chapters/07-reliability.md) | Idempotency keys, retries, optimistic locking and long-running jobs |
| 8 | [Caching](chapters/08-caching.md) | Cache-Control, ETags, conditional requests and CDNs |
| 9 | [Authentication and authorization](chapters/09-authentication-and-authorization.md) | API keys, JWT, OAuth 2.0, OpenID Connect and object-level checks |
| 10 | [Security hardening](chapters/10-security-hardening.md) | TLS, CORS, CSRF, input validation and the OWASP API Top 10 |
| 11 | [Versioning and change](chapters/11-versioning.md) | Breaking changes, versioning strategies and retiring a version |
| 12 | [Documentation and testing](chapters/12-documentation-and-testing.md) | OpenAPI, design-first, tools and test layers |
| 13 | [Advanced patterns](chapters/13-advanced-patterns.md) | Bulk operations, file uploads, webhooks, hypermedia and real-time options |
| 14 | [Running in production](chapters/14-running-in-production.md) | The request path, rate limiting, scaling, resilience and observability |
| 15 | [REST vs GraphQL vs gRPC vs WebSockets](chapters/15-rest-vs-alternatives.md) | REST compared with GraphQL, gRPC and WebSockets |
| 16 | [Build one end to end](chapters/16-build-one.md) | A working Flask API with ETags, validation and cursor paging |
| 17 | [Design checklist, self-test and references](chapters/17-checklist-and-references.md) | Design checklist, self-test, exercises and sources |

Chapters 2, 8, 9 and 14 include animated diagrams. They are plain SVG files in [`assets/`](assets), so they play on GitHub without any setup.

## Run the example API

The API from Chapter 16 and the test from Chapter 12 are in [`code/`](code).

```bash
cd code
pip install -r requirements.txt
python app.py     # serves http://localhost:5000
pytest            # in a second terminal
```

## Take the quiz

Chapters 1 to 16 each end with a short "Check yourself" section. The answers are hidden until you open them.

For a scored quiz with all 51 questions, open `docs/index.html` in a browser. You can take every chapter at once or pick one. To put the quiz online, turn on GitHub Pages for the `docs` folder in the repository settings.

## Standards that are still moving

As of 1 January 2027, OAuth 2.1, the Idempotency-Key header and the RateLimit headers are still IETF drafts. [Chapter 17](chapters/17-checklist-and-references.md) links to each source, so you can check their current status.
