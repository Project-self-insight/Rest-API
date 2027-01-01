[Course home](../README.md) | Next: [Chapter 2](02-http.md)

# Chapter 1: What REST is

REST is a style for building web APIs on top of HTTP, where every piece of data is a resource with its own URL.

## 1.1 What an API is

An API (application programming interface) is a contract that lets one program ask another for data or work. A web API does this over HTTP, the same protocol your browser uses.

Think of a restaurant. You are the client and the kitchen is the server. The menu is the API: it lists what you can order and how to ask for it. The waiter carries your order in and the food out, and you never walk into the kitchen.

## 1.2 What REST means

REST stands for Representational State Transfer. Roy Fielding defined it in his PhD dissertation in 2000. It is not a protocol or a standard. It is a set of design rules, and an API that follows them is called RESTful.

Three terms carry most of the idea.

| Term | Meaning | Example |
| --- | --- | --- |
| Resource | Any thing the API exposes. Always a noun. | A book, an order, a customer |
| URI | The address of a resource | `/books/42` |
| Representation | A snapshot of the resource’s current state in some format | The JSON document for book 42 |

The client never touches the resource itself, which might be a database row. It only sends and receives representations. That exchange is the “representational state transfer” in the name.

## 1.3 The six constraints

| Constraint | What it says | What you gain |
| --- | --- | --- |
| Client-server | The user interface and the data live in separate programs | Each side can change and scale on its own |
| Stateless | Every request carries everything the server needs to handle it | Any server can handle any request, so adding servers is easy |
| Cacheable | Responses say whether they may be stored and reused | Fewer requests reach the server |
| Uniform interface | Every resource is used the same way: URLs, standard methods, standard status codes | Learn one API and the next one feels familiar |
| Layered system | The client cannot tell whether it talks to the real server or to a proxy, gateway or CDN | You can add load balancers, caches and security layers freely |
| Code on demand (optional) | The server may send code, such as JavaScript, for the client to run | Rarely used in APIs |

The uniform interface has four parts of its own.

1. Resources are identified by URIs.
2. Resources are changed through representations.
3. Messages describe themselves: the method, headers and media type say how to process them.
4. Hypermedia drives the application (HATEOAS): responses contain links to the next possible actions.

Stateless is the constraint people misread most. It does not mean the server stores nothing, since the database holds plenty of state. It means the server does not remember the conversation. A token sent with each request replaces server-side session memory.

## 1.4 The Richardson Maturity Model

Leonard Richardson described four levels that measure how far an API follows REST.

| Level | Name | What the API looks like |
| --- | --- | --- |
| 0 | One endpoint | Everything is `POST /api` with the action named inside the body |
| 1 | Resources | One URL per resource, but still mostly POST |
| 2 | HTTP verbs | Correct methods and status codes. Most real APIs stop here. |
| 3 | Hypermedia | Responses include links that tell the client what it can do next |

In everyday use, “REST API” means a level 2 JSON API over HTTP. Purists keep the word for level 3. Know the difference, then use the common meaning.

**Rule of thumb:** nouns go in the URL, verbs go in the HTTP method, and the server keeps no memory of the client between requests.

## Check yourself

Answer each question, then open the answer to compare.

**1. What does stateless mean in REST?**

- A. The server stores no data of any kind between requests
- B. Each request carries everything the server needs to handle it
- C. The client keeps no data between one request and the next
- D. Responses must never be stored by caches or proxies

<details>
<summary>Show answer</summary>

**B.** The server keeps no memory of the conversation. The database can still hold plenty of state.

</details>

**2. In REST, what is a representation?**

- A. The database row where the resource is stored
- B. The URL that identifies the resource
- C. The HTTP method used to change the resource
- D. A snapshot of the resource's state in a format such as JSON

<details>
<summary>Show answer</summary>

**D.** Clients never touch the resource itself. They send and receive representations of it.

</details>

**3. An API uses the right HTTP methods and status codes but returns no links. Which Richardson level is it?**

- A. Level 0
- B. Level 1
- C. Level 3
- D. Level 2

<details>
<summary>Show answer</summary>

**D.** Level 2 means resources plus proper HTTP verbs. Level 3 adds hypermedia links.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Next: [Chapter 2](02-http.md)
