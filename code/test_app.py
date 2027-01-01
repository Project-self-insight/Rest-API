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
