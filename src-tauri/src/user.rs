use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
pub struct UserResponse {
    pub accountId: String,
    pub vbucks: i32,
    pub arenahype: i32,
    pub role: String,
}

#[derive(Deserialize)]
struct RawUserResponse {
    accountId: String,
    vbucks: i32,
    arenahype: i32,
    discordRoles: Vec<String>,
}

#[tauri::command]
pub async fn fetch_user(username: String) -> Result<UserResponse, String> {
    let url = format!("https://services.exlo.site/api/user/{}", username);

    let res = reqwest::get(url).await.map_err(|e| e.to_string())?;

    let raw = res
        .json::<RawUserResponse>()
        .await
        .map_err(|e| e.to_string())?;

    let role = raw
        .discordRoles
        .first()
        .cloned()
        .unwrap_or("User".to_string());

    Ok(UserResponse {
        accountId: raw.accountId,
        vbucks: raw.vbucks,
        arenahype: raw.arenahype,
        role,
    })
}
