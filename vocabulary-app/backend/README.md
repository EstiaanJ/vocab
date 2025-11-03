# Vocabulary Backend (Rust)

RESTful API backend for the vocabulary game, written in Rust using Axum.

## Setup

1. Install Rust (if not already installed):
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

2. Build and run:
   ```bash
   cd vocabulary-app/backend
   cargo run
   ```

The server will start on `http://0.0.0.0:8080`

## Endpoints

- `GET /health` - Health check
- `GET /words` - Get all words
- `GET /words/:id` - Get a specific word by ID

## Configuration

By default, the server runs on port 8080. You can change this in `src/main.rs`.



