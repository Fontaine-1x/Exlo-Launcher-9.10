use tauri::command;

#[command]
pub async fn open_premium_donator() -> Result<(), String> {
    open::that("https://exlo.mysellauth.com/product/premium-donator").map_err(|e| e.to_string())?;
    Ok(())
}

#[command]
pub async fn open_elite_donator() -> Result<(), String> {
    open::that("https://exlo.mysellauth.com/product/elite-donator").map_err(|e| e.to_string())?;
    Ok(())
}

#[command]
pub async fn open_prime_donator() -> Result<(), String> {
    open::that("https://exlo.mysellauth.com/product/prime-donator").map_err(|e| e.to_string())?;
    Ok(())
}
