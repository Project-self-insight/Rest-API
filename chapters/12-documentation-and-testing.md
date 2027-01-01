[Course home](../README.md) | Previous: [Chapter 11](11-versioning.md) | Next: [Chapter 13](13-advanced-patterns.md)

# Chapter 12: Documentation and testing

An API that clients cannot understand or trust is not finished, so a machine-readable contract and automated tests are part of the product.

## 12.1 OpenAPI

The OpenAPI Specification is the standard way to describe a REST API in YAML or JSON. It used to be called Swagger. The newest line is 3.2, [announced in September 2025](https://www.openapis.org/blog), and the [spec site](https://spec.openapis.org/oas/) lists 3.2.1 as the latest version as of 1 January 2027. Many tools and existing projects still target 3.0 or 3.1, so check what your tools support.

One file describes the paths, methods, parameters, request and response schemas, and auth. Tools turn that file into interactive docs, client SDKs, server stubs, mock servers and request validation.

```yaml
openapi: 3.1.0
info:
  title: Bookstore API
  version: 1.0.0
paths:
  /books/{bookId}:
    get:
      summary: Get one book
      parameters:
        - name: bookId
          in: path
          required: true
          schema:
            type: integer
      responses:
        "200":
          description: The book
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Book"
        "404":
          description: No book with this ID
components:
  schemas:
    Book:
      type: object
      required: [id, title, price]
      properties:
        id:
          type: integer
        title:
          type: string
        price:
          type: integer
          description: Price in cents
```

## 12.2 Design-first and code-first

| Approach | How it works | Strength | Weakness |
| --- | --- | --- | --- |
| Design-first | Write the OpenAPI file, review it, then build | Frontend and backend work in parallel against a mock. Design mistakes are cheap to fix. | The file and the code drift apart unless tests compare them |
| Code-first | Write the code and generate the file from it | The file always matches the code | The API tends to mirror internal code instead of client needs |

## 12.3 What good docs contain

Good docs get a new developer to a first successful call in five minutes. They cover authentication, every endpoint with a real request and response, the error catalog, rate limits and a changelog. Examples that can be copied and run are worth more than paragraphs.

## 12.4 Tools

| Job | Common tools |
| --- | --- |
| Send requests by hand | curl, HTTPie, Postman, Bruno |
| Interactive docs from an OpenAPI file | Swagger UI, Redoc |
| Mock server from an OpenAPI file | Prism |
| Check an OpenAPI file for style problems | Spectral |
| Contract testing | Schemathesis, Pact |
| Load testing | k6, Locust |

## 12.5 Test layers

| Layer | What it checks | Example |
| --- | --- | --- |
| Unit | One function, with no network | Price validation rejects negative numbers |
| Integration | The API running against a real database | `POST /books` then `GET /books/1` returns the same data |
| Contract | Responses match the OpenAPI file | Every response body validates against its schema |
| End to end | A whole user flow across services | Sign up, add to cart, check out |
| Load | Behavior under traffic | 500 requests per second for 10 minutes, watching p95 latency |
| Security | Known attack patterns | Request another user’s order, send a huge body |

## 12.6 What to test on every endpoint

Cover the success case first. Then cover each validation failure, a missing token (401), a valid token without permission (403) and another user’s object. Add the missing resource (404), the same request sent twice, and the paging edges: an empty list, the last page and a limit above the maximum.

Here is a small integration test with pytest and the Flask test client. It runs against the API from [Chapter 16](16-build-one.md). Both files are in [`code/`](../code).

```python
import pytest
from app import app


@pytest.fixture
def client():
    return app.test_client()


def test_create_then_read_book(client):
    new_book = {"title": "Dune", "price": 1299}

    create_response = client.post("/books", json=new_book)
    assert create_response.status_code == 201

    created_book = create_response.get_json()
    book_url = create_response.headers["Location"]

    read_response = client.get(book_url)
    assert read_response.status_code == 200

    read_book = read_response.get_json()
    assert read_book["id"] == created_book["id"]
    assert read_book["title"] == "Dune"
```

The test reads like the story of one client. First it creates a book and checks for 201. Then it follows the `Location` header, the way a real client would. Last, it checks that what comes back is what went in.

**Rule of thumb:** the OpenAPI file is the contract, and the build should fail when code and contract disagree.

## Check yourself

Answer each question, then open the answer to compare.

**1. What is an OpenAPI file?**

- A. A log of every request that the API has served
- B. A report that a load test writes when it ends
- C. A machine-readable description of an API's paths, inputs and outputs
- D. A list of the client keys that may call the API

<details>
<summary>Show answer</summary>

**C.** Tools turn it into docs, SDKs, mock servers and validation.

</details>

**2. In design-first development, what is written first?**

- A. The database schema, followed by the code
- B. The server code, followed by generated docs
- C. The OpenAPI file, reviewed before any code
- D. The client SDK, followed by the server

<details>
<summary>Show answer</summary>

**C.** Design mistakes are cheap to fix while the API is still only a file.

</details>

**3. Which test layer checks that responses match the OpenAPI file?**

- A. Unit tests
- B. Load tests
- C. End-to-end tests
- D. Contract tests

<details>
<summary>Show answer</summary>

**D.** A contract test fails the build when code and contract disagree.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 11](11-versioning.md) | Next: [Chapter 13](13-advanced-patterns.md)
