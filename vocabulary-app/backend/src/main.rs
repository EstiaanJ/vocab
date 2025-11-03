use axum::{
    extract::Path,
    http::{Method, StatusCode},
    response::Json,
    routing::get,
    Router,
};
use serde::{Deserialize, Serialize};
use tower_http::cors::{CorsLayer, Any};

// Word data structure matching the frontend Word type
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Word {
    pub id: u32,
    pub word: String,
    pub definition: String,
    #[serde(rename = "usageExample")]
    pub usage_example: String,
    pub synonyms: Vec<String>,
    #[serde(rename = "correctSynonym")]
    pub correct_synonym: String,
}

// Get words (in production, this would query a database)
fn get_words_data() -> Vec<Word> {
    vec![
        Word {
            id: 1,
            word: "Ephemeral".to_string(),
            definition: "Lasting for a very short time; transient".to_string(),
            usage_example: "The beauty of the cherry blossoms is ephemeral, lasting only a few weeks each spring.".to_string(),
            synonyms: vec![
                "Temporary".to_string(),
                "Fleeting".to_string(),
                "Transient".to_string(),
                "Momentary".to_string(),
            ],
            correct_synonym: "Fleeting".to_string(),
        },
        Word {
            id: 2,
            word: "Eloquent".to_string(),
            definition: "Fluent or persuasive in speaking or writing".to_string(),
            usage_example: "The speaker gave an eloquent speech that moved the entire audience to tears.".to_string(),
            synonyms: vec![
                "Articulate".to_string(),
                "Expressive".to_string(),
                "Fluent".to_string(),
                "Persuasive".to_string(),
            ],
            correct_synonym: "Articulate".to_string(),
        },
        Word {
            id: 3,
            word: "Serendipity".to_string(),
            definition: "The occurrence of pleasant events by chance".to_string(),
            usage_example: "Finding my lost ring in the park was pure serendipity.".to_string(),
            synonyms: vec![
                "Luck".to_string(),
                "Fortune".to_string(),
                "Chance".to_string(),
                "Coincidence".to_string(),
            ],
            correct_synonym: "Fortune".to_string(),
        },
        Word {
            id: 4,
            word: "Eye".to_string(),
            definition: "The bodily organ responsible for sight".to_string(),
            usage_example: "He looked into her eyes.".to_string(),
            synonyms: vec![
                "Oculus".to_string(),
            ],
            correct_synonym: "Oculus".to_string(),
        },
    ]
}

// Health check endpoint
async fn health() -> &'static str {
    "OK"
}

// Get all words
async fn get_words() -> Json<Vec<Word>> {
    Json(get_words_data())
}

// Get a specific word by ID
async fn get_word(Path(id): Path<u32>) -> Result<Json<Word>, StatusCode> {
    get_words_data()
        .into_iter()
        .find(|w| w.id == id)
        .map(Json)
        .ok_or(StatusCode::NOT_FOUND)
}

#[tokio::main]
async fn main() {
    // Build CORS layer
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
        .allow_headers(Any);

    // Build router
    let app = Router::new()
        .route("/health", get(health))
        .route("/words", get(get_words))
        .route("/words/:id", get(get_word))
        .layer(cors);

    // Start server
    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080")
        .await
        .unwrap();
    
    println!("🚀 Vocabulary backend server running on http://0.0.0.0:8080");
    println!("   Health check: http://localhost:8080/health");
    println!("   Get all words: http://localhost:8080/words");
    
    axum::serve(listener, app).await.unwrap();
}

