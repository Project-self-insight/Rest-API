[Course home](../README.md) | Previous: [Chapter 15](15-rest-vs-alternatives.md) | Next: [Chapter 17](17-checklist-and-references.md)

# Chapter 16: Build one end to end

This chapter builds a working books API in about 175 lines of Flask, using the ideas from Chapters 3 to 8.

## 16.1 What it does

| Request | Behavior |
| --- | --- |
| `GET /books` | Lists books with cursor paging, as in `?limit=2&after=2` |
| `GET /books/1` | Returns one book with an ETag, or 304 if the client’s copy is current |
| `POST /books` | Validates the input, creates the book and returns 201 with `Location` |
| `PATCH /books/1` | Requires `If-Match`, updates only allowed fields and raises the version |
| `DELETE /books/1` | Removes the book and returns 204 |

Errors use the Problem Details shape from [Chapter 6](06-errors.md). Data lives in a Python dictionary, so it resets when the server restarts.

## 16.2 The code

Save this as `app.py`. The same file is in [`code/app.py`](../code/app.py).

```python
from flask import Flask, request, jsonify

app = Flask(__name__)

books = {}
next_id = 1
MAX_LIMIT = 50


def problem(status, title, detail):
    body = {
        "type": "about:blank",
        "title": title,
        "status": status,
        "detail": detail,
    }
    response = jsonify(body)
    response.status_code = status
    response.headers["Content-Type"] = "application/problem+json"
    return response


def make_etag(book):
    return '"v' + str(book["version"]) + '"'


def find_errors(data, require_all):
    errors = []

    if require_all:
        if "title" not in data:
            errors.append("title is required")
        if "price" not in data:
            errors.append("price is required")

    if "title" in data:
        title = data["title"]
        if not isinstance(title, str):
            errors.append("title must be text")
        elif title.strip() == "":
            errors.append("title must not be empty")

    if "price" in data:
        price = data["price"]
        # True and False count as integers in Python, so rule them out first
        if isinstance(price, bool) or not isinstance(price, int):
            errors.append("price must be a whole number of cents")
        elif price < 0:
            errors.append("price must be 0 or more")

    return errors


@app.get("/books")
def list_books():
    limit = request.args.get("limit", default=10, type=int)
    after = request.args.get("after", default=0, type=int)

    if limit < 1:
        return problem(400, "Bad Request", "limit must be 1 or more")
    if limit > MAX_LIMIT:
        limit = MAX_LIMIT

    page = []
    has_more = False
    for book_id in sorted(books.keys()):
        if book_id <= after:
            continue
        if len(page) == limit:
            has_more = True
            break
        page.append(books[book_id])

    next_cursor = None
    if has_more:
        last_book = page[len(page) - 1]
        next_cursor = last_book["id"]

    body = {
        "data": page,
        "pagination": {
            "limit": limit,
            "nextCursor": next_cursor,
            "hasMore": has_more,
        },
    }
    return jsonify(body)


@app.get("/books/<int:book_id>")
def get_book(book_id):
    book = books.get(book_id)
    if book is None:
        return problem(404, "Not Found", "No book with id " + str(book_id))

    etag = make_etag(book)
    if request.headers.get("If-None-Match") == etag:
        response = app.response_class(status=304)
        response.headers["ETag"] = etag
        return response

    response = jsonify(book)
    response.headers["ETag"] = etag
    return response


@app.post("/books")
def create_book():
    global next_id

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return problem(400, "Bad Request", "Body must be a JSON object")

    errors = find_errors(data, require_all=True)
    if len(errors) > 0:
        return problem(422, "Unprocessable Content", "; ".join(errors))

    book = {
        "id": next_id,
        "title": data["title"],
        "price": data["price"],
        "version": 1,
    }
    books[next_id] = book
    next_id = next_id + 1

    response = jsonify(book)
    response.status_code = 201
    response.headers["Location"] = "/books/" + str(book["id"])
    response.headers["ETag"] = make_etag(book)
    return response


@app.patch("/books/<int:book_id>")
def update_book(book_id):
    book = books.get(book_id)
    if book is None:
        return problem(404, "Not Found", "No book with id " + str(book_id))

    if_match = request.headers.get("If-Match")
    if if_match is None:
        return problem(428, "Precondition Required", "Send If-Match with the ETag you last saw")
    if if_match != make_etag(book):
        return problem(412, "Precondition Failed", "The book changed. Fetch it again and retry.")

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return problem(400, "Bad Request", "Body must be a JSON object")

    errors = find_errors(data, require_all=False)
    if len(errors) > 0:
        return problem(422, "Unprocessable Content", "; ".join(errors))

    allowed_fields = ["title", "price"]
    for field in allowed_fields:
        if field in data:
            book[field] = data[field]
    book["version"] = book["version"] + 1

    response = jsonify(book)
    response.headers["ETag"] = make_etag(book)
    return response


@app.delete("/books/<int:book_id>")
def delete_book(book_id):
    if book_id not in books:
        return problem(404, "Not Found", "No book with id " + str(book_id))

    del books[book_id]
    return "", 204


if __name__ == "__main__":
    app.run(port=5000)
```

## 16.3 How it works

Think of the server as a librarian at a desk with a box of index cards. The `books` dictionary is the box. Each route is one kind of request slip the librarian knows how to handle.

Creating a book goes like this.

1. First the librarian reads the slip. `request.get_json` parses the body, and anything that is not a JSON object gets a 400.
2. Then the slip is checked. `find_errors` collects every problem into a list, so the client hears about all of them in one 422.
3. Then a new card is written with the next free number and version 1.
4. Last, the librarian hands back a receipt: status 201, the card’s address in `Location`, its version in `ETag` and the card itself as the body.

Updating a book goes like this.

1. First the librarian finds the card, or answers 404.
2. Then the librarian asks which version you last saw. No `If-Match` means 428. A stale one means 412, and nothing is changed.
3. Then the new values are checked the same way as on create.
4. Then only `title` and `price` are copied onto the card. A `role` or `id` field in the body is ignored, which blocks mass assignment.
5. Last, the version goes up by one and the new ETag is returned.

Listing books walks the IDs in order. It skips every ID at or below `after`, collects up to `limit` books and stops. If at least one more book is left, `hasMore` is true and `nextCursor` is the last ID on the page.

## 16.4 Run it

```bash
pip install flask
python app.py
```

In a second terminal, run these in order. The comment under each command is what you should see.

```bash
curl -i -X POST http://localhost:5000/books \
  -H "Content-Type: application/json" \
  -d '{"title": "Dune", "price": 1299}'
# 201 Created, Location: /books/1, ETag: "v1"

curl -i http://localhost:5000/books/1
# 200 OK, ETag: "v1"

curl -i http://localhost:5000/books/1 -H 'If-None-Match: "v1"'
# 304 Not Modified, empty body

curl -i -X PATCH http://localhost:5000/books/1 \
  -H "Content-Type: application/json" -H 'If-Match: "v1"' \
  -d '{"price": 999}'
# 200 OK, ETag: "v2"

curl -i -X PATCH http://localhost:5000/books/1 \
  -H "Content-Type: application/json" -H 'If-Match: "v1"' \
  -d '{"price": 500}'
# 412 Precondition Failed, because v1 is stale

curl -i -X POST http://localhost:5000/books \
  -H "Content-Type: application/json" \
  -d '{"title": "", "price": -5}'
# 422 with both problems listed in "detail"

curl -i "http://localhost:5000/books?limit=2"
# 200 OK with a "pagination" object

curl -i -X DELETE http://localhost:5000/books/1
# 204 No Content

curl -i http://localhost:5000/books/1
# 404 Not Found
```

This sequence was run against the code above on Flask 3.1, and every status code matched.

## 16.5 What this version leaves out

A real service also needs a database, authentication, rate limiting, idempotency keys, logging and an OpenAPI file. Add them as exercises, in this order.

1. Add a `genre` field and a `GET /books?genre=scifi` filter.
2. Add `PUT /books/<id>` that replaces the whole book.
3. Require an `X-API-Key` header and return 401 without it.
4. Support `Idempotency-Key` on `POST /books`.
5. Replace the dictionary with SQLite.
6. Write the OpenAPI file for the API.

**Rule of thumb:** build the smallest version that returns correct status codes, then add one concern at a time.

## Check yourself

Answer each question, then open the answer to compare.

**1. In the example API, what does PATCH return when `If-Match` is missing?**

- A. 400 Bad Request
- B. 428 Precondition Required
- C. 412 Precondition Failed
- D. 422 Unprocessable Content

<details>
<summary>Show answer</summary>

**B.** 428 tells the client it must send a condition. 412 is for a stale one.

</details>

**2. Why does the PATCH handler copy only `title` and `price` from the body?**

- A. To keep the response body small
- B. To block mass assignment of fields such as `id`
- C. To make the request idempotent
- D. To avoid parsing the JSON twice

<details>
<summary>Show answer</summary>

**B.** Unknown fields are ignored, so a client cannot overwrite fields it should not touch.

</details>

**3. What does `find_errors` return when both `title` and `price` are invalid?**

- A. Only the first problem that it finds
- B. A list with both problems, so the client sees them in one 422
- C. An exception that Flask turns into a 500
- D. An empty list and a warning in the log

<details>
<summary>Show answer</summary>

**B.** Reporting every invalid field at once saves the client one round trip per mistake.

</details>

For a scored version of these questions, run the quiz in `docs/index.html`. The [README](../README.md#take-the-quiz) explains how.

---

[Course home](../README.md) | Previous: [Chapter 15](15-rest-vs-alternatives.md) | Next: [Chapter 17](17-checklist-and-references.md)
