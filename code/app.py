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
