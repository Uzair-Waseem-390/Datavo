def test_root_responds(client):
    response = client.get("/")

    assert response.status_code == 200


def test_openapi_schema_lists_the_main_route_groups(client):
    paths = client.get("/openapi.json").json()["paths"]

    assert "/auth/login/" in paths
    assert "/projects/" in paths
    assert "/projects/{project_id}/schema/assemble" in paths
    assert "/projects/{project_id}/export/sql" in paths


def test_project_routes_require_authentication(client):
    assert client.get("/projects/").status_code == 401
    assert client.post("/projects/", json={}).status_code in (401, 422)
