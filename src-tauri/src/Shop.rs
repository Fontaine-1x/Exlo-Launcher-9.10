use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone)]
pub struct ShopItem {
    pub id: i32,
    pub name: String,
    pub rarity: String,
    pub vbucks: i32,
    pub icon: String,
    pub description: String,
}

#[derive(Serialize, Deserialize)]
pub struct ShopResponse {
    pub success: bool,
    pub updatedAt: String,
    pub itemCount: i32,
    pub items: Vec<ShopItem>,
}

#[tauri::command]
pub async fn fetch_shop() -> Result<ShopResponse, String> {
    let url = "https://services.exlo.site/api/exlo/shop/data";

    let res = reqwest::get(url).await.map_err(|e| e.to_string())?;

    let data = res
        .json::<ShopResponse>()
        .await
        .map_err(|e| e.to_string())?;

    Ok(data)
}
