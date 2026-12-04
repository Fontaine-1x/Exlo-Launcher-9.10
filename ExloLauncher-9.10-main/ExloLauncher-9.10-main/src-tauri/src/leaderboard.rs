use once_cell::sync::Lazy;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use std::time::Duration;

static CLIENT: Lazy<Client> = Lazy::new(|| {
    Client::builder()
        .pool_idle_timeout(Duration::from_secs(30))
        .tcp_keepalive(Duration::from_secs(60))
        .build()
        .unwrap()
});

#[derive(Serialize, Deserialize, Clone)]
pub struct LeaderboardPlayer {
    pub id: i32,
    pub username: String,
    pub hype: i32,
    pub division: i32,
    #[serde(rename = "discordAvatar")]
    pub discord_avatar: Option<String>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct LeaderboardResponse {
    pub leaderboard: Vec<LeaderboardPlayer>,
    pub total: i32,
}

#[tauri::command]
pub async fn fetch_leaderboard() -> Result<LeaderboardResponse, String> {
    let url = "https://services.exlo.site/api/exlo/leaderboard/hype";

    let res = CLIENT
        .get(url)
        .timeout(Duration::from_secs(5))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let data: LeaderboardResponse = res.json().await.map_err(|e| e.to_string())?;

    Ok(data)
}
