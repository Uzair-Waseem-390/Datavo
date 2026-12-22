"""SQLGenerator turns an approved schema into SQL for PostgreSQL, MySQL and SQLite.

These are pure-function tests: no database server, network or AI call is needed.
The SQLite output is also executed for real to prove it is valid SQL.
"""
import sqlite3

import pytest

from services.sql_generator import SQLGenerator


@pytest.fixture
def tables():
    """Two related tables: users, and posts that reference users."""
    return [
        {
            "table_name": "users",
            "table_description": "People who can sign in",
            "schema": {
                "columns": [
                    {"name": "id", "type": "INTEGER", "nullable": False, "primary_key": True},
                    {"name": "email", "type": "VARCHAR(255)", "nullable": False, "unique": True},
                    {"name": "is_active", "type": "BOOLEAN", "nullable": False, "default": "1"},
                    {"name": "bio", "type": "TEXT"},
                ],
                "primary_key": "id",
                "foreign_keys": [],
                "indexes": [{"name": "idx_users_email", "columns": ["email"], "unique": True}],
            },
        },
        {
            "table_name": "posts",
            "schema": {
                "columns": [
                    {"name": "id", "type": "INTEGER", "nullable": False, "primary_key": True},
                    {"name": "user_id", "type": "INTEGER", "nullable": False},
                    {"name": "title", "type": "VARCHAR", "nullable": False},
                ],
                "primary_key": ["id"],
                "foreign_keys": [
                    {
                        "column": "user_id",
                        "references_table": "users",
                        "references_column": "id",
                        "on_delete": "CASCADE",
                    }
                ],
                "indexes": [{"columns": ["user_id"]}],
            },
        },
    ]


class TestMapType:
    @pytest.mark.parametrize(
        "generic, dialect, expected",
        [
            ("INTEGER", "postgresql", "INTEGER"),
            ("INTEGER", "mysql", "INT"),
            ("INTEGER", "sqlite", "INTEGER"),
            ("BOOLEAN", "sqlite", "INTEGER"),
            ("JSON", "postgresql", "JSONB"),
            ("JSON", "mysql", "JSON"),
            ("UUID", "mysql", "CHAR(36)"),
            ("DATETIME", "postgresql", "TIMESTAMP"),
            ("DOUBLE", "postgresql", "DOUBLE PRECISION"),
            ("BLOB", "postgresql", "BYTEA"),
        ],
    )
    def test_base_types_are_translated_per_dialect(self, generic, dialect, expected):
        assert SQLGenerator.map_type(generic, dialect) == expected

    def test_length_parameters_are_kept(self):
        assert SQLGenerator.map_type("VARCHAR(50)", "postgresql") == "VARCHAR(50)"
        assert SQLGenerator.map_type("DECIMAL(10,2)", "mysql") == "DECIMAL(10,2)"

    def test_type_names_are_case_insensitive(self):
        assert SQLGenerator.map_type("varchar(50)", "postgresql") == "VARCHAR(50)"
        assert SQLGenerator.map_type("integer", "mysql") == "INT"

    def test_varchar_without_length_gets_a_sensible_default(self):
        assert SQLGenerator.map_type("VARCHAR", "postgresql") == "TEXT"
        assert SQLGenerator.map_type("VARCHAR", "mysql") == "VARCHAR(255)"
        assert SQLGenerator.map_type("VARCHAR", "sqlite") == "TEXT"

    def test_unknown_types_pass_through(self):
        assert SQLGenerator.map_type("GEOMETRY", "postgresql") == "GEOMETRY"


@pytest.mark.parametrize("dialect", ["postgresql", "mysql", "sqlite"])
class TestEveryDialect:
    def test_creates_both_tables(self, dialect, tables):
        sql = SQLGenerator.generate(dialect, tables)

        assert "CREATE TABLE users (" in sql
        assert "CREATE TABLE posts (" in sql

    def test_not_null_unique_and_primary_key_are_emitted(self, dialect, tables):
        sql = SQLGenerator.generate(dialect, tables)

        assert "NOT NULL" in sql
        assert "UNIQUE" in sql
        assert "PRIMARY KEY (id)" in sql

    def test_foreign_key_with_on_delete(self, dialect, tables):
        sql = SQLGenerator.generate(dialect, tables)

        assert "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE" in sql

    def test_foreign_keys_can_be_left_out(self, dialect, tables):
        sql = SQLGenerator.generate(dialect, tables, include_foreign_keys=False)

        assert "FOREIGN KEY" not in sql

    def test_indexes_use_the_given_or_a_generated_name(self, dialect, tables):
        sql = SQLGenerator.generate(dialect, tables)

        assert "CREATE UNIQUE INDEX idx_users_email ON users (email);" in sql
        assert "CREATE INDEX idx_posts_user_id ON posts (user_id);" in sql

    def test_indexes_can_be_left_out(self, dialect, tables):
        assert "INDEX" not in SQLGenerator.generate(dialect, tables, include_indexes=False)

    def test_drop_statements_are_optional(self, dialect, tables):
        assert "DROP TABLE" not in SQLGenerator.generate(dialect, tables)
        assert "DROP TABLE IF EXISTS users" in SQLGenerator.generate(
            dialect, tables, include_drop=True
        )

    def test_create_statements_can_be_left_out(self, dialect, tables):
        sql = SQLGenerator.generate(dialect, tables, include_create=False, include_drop=True)

        assert "CREATE TABLE" not in sql
        assert "DROP TABLE" in sql

    def test_empty_schema_still_returns_a_header(self, dialect):
        sql = SQLGenerator.generate(dialect, [])

        assert "Database Schema" in sql
        assert "CREATE TABLE" not in sql


class TestDialectSpecifics:
    def test_postgresql_adds_the_uuid_extension_and_column_comments(self, tables):
        tables[0]["schema"]["columns"][1]["description"] = "Login address"
        sql = SQLGenerator.generate("postgresql", tables)

        assert 'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";' in sql
        assert "COMMENT ON COLUMN users.email IS 'Login address';" in sql
        assert "COMMENT ON TABLE users IS 'People who can sign in';" in sql

    def test_mysql_uses_innodb_utf8mb4_and_auto_increment(self, tables):
        sql = SQLGenerator.generate("mysql", tables)

        assert "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4" in sql
        assert "id INT NOT NULL AUTO_INCREMENT" in sql
        assert "CONSTRAINT fk_posts_user_id FOREIGN KEY" in sql
        assert sql.rstrip().endswith("SET FOREIGN_KEY_CHECKS = 1;")

    def test_sqlite_turns_foreign_keys_on(self, tables):
        assert "PRAGMA foreign_keys = ON;" in SQLGenerator.generate("sqlite", tables)


class TestGenerate:
    def test_unsupported_dialect_is_an_error(self, tables):
        with pytest.raises(ValueError, match="Unsupported dialect"):
            SQLGenerator.generate("oracle", tables)


class TestGeneratedSqliteReallyRuns:
    """The strongest check: feed the output to a real SQLite engine."""

    def build_database(self, tables):
        connection = sqlite3.connect(":memory:")
        connection.executescript(SQLGenerator.generate("sqlite", tables))
        return connection

    def test_script_executes_and_creates_the_tables(self, tables):
        connection = self.build_database(tables)

        names = {
            row[0]
            for row in connection.execute("SELECT name FROM sqlite_master WHERE type='table'")
        }
        assert {"users", "posts"} <= names

    def test_foreign_key_is_enforced(self, tables):
        connection = self.build_database(tables)
        connection.execute("PRAGMA foreign_keys = ON")

        with pytest.raises(sqlite3.IntegrityError):
            connection.execute("INSERT INTO posts (user_id, title) VALUES (999, 'orphan')")

    def test_unique_constraint_is_enforced(self, tables):
        connection = self.build_database(tables)
        connection.execute("INSERT INTO users (id, email) VALUES (1, 'a@b.com')")

        with pytest.raises(sqlite3.IntegrityError):
            connection.execute("INSERT INTO users (id, email) VALUES (2, 'a@b.com')")

    def test_valid_rows_are_accepted(self, tables):
        connection = self.build_database(tables)
        connection.execute("INSERT INTO users (id, email) VALUES (1, 'a@b.com')")
        connection.execute("INSERT INTO posts (user_id, title) VALUES (1, 'hello')")

        assert connection.execute("SELECT COUNT(*) FROM posts").fetchone() == (1,)
