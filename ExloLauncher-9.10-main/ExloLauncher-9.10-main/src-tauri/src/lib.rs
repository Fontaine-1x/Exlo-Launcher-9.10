use tauri::Emitter;
mod Discord;
mod Donations;
mod Shop;
mod leaderboard;
mod library;
mod user;

#[tauri::command]
fn minimize_window(window: tauri::Window) {
    let _ = window.minimize();
}

#[tauri::command]
fn close_window(window: tauri::Window) {
    let _ = window.close();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    Discord::start_discord_presence();

    tauri::Builder::default()
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            if let Some(url) = argv.iter().find(|a| a.starts_with("exlo://")) {
                let _ = app.emit("deep-link", url.clone());
            }
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_http::init())
        .invoke_handler(tauri::generate_handler![
            Discord::discord_auth,
            library::open_folder_dialog,
            library::save_builds,
            library::load_builds,
            library::close_game,
            library::launch,
            library::import_build,
            user::fetch_user,
            Shop::fetch_shop,
            leaderboard::fetch_leaderboard,
            Donations::open_premium_donator,
            Donations::open_elite_donator,
            Donations::open_prime_donator,
            minimize_window,
            close_window
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
