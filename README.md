# Hosting Platform Database Setup

This project contains the PostgreSQL schema for a web hosting platform.

## Database Schema
The database consists of two primary tables:
1. `users`: Stores account information for clients.
2. `websites`: Stores metadata and content for the hosted sites.

## How to Run (SQLite)

Since we are using SQLite for local development, you don't need to install a database server.

### 1. Initialize the Database
This creates the `hosting.db` file and sets up the tables:
```bash
node db-connect-sqlite.js
```

### 2. Verify and Test
This script inserts test data and displays the current state of the database:
```bash
node verify-db.js
```

## Database Files
- `hosting.db`: The actual database file containing your data.
- `schema_sqlite.sql`: The SQL blueprints used to build the database.

## Features
- **Data Integrity**: Uses foreign key constraints with `ON DELETE CASCADE` to ensure that when a user is deleted, their websites are also removed.
- **Performance**: Includes indexes on `email`, `user_id`, `domain_name`, and `status` to ensure fast lookups and efficient joins.
- **Flexible Content**: Stores HTML content in a `JSONB` column, allowing for structured data storage while maintaining high performance.
- **Status Management**: Uses a custom Enum type for website status (`active`, `suspended`, `pending`).
