use discord_rich_presence::{activity, DiscordIpc, DiscordIpcClient};
use std::{thread, time::Duration};
use tauri::command;

pub fn start_discord_presence() {
    thread::spawn(|| {
        let mut client = match DiscordIpcClient::new("1480641917892165805") {
            Ok(c) => c,
            Err(_) => return,
        };

        if client.connect().is_err() {
            return;
        }

        loop {
            let _ = client.set_activity(
                activity::Activity::new()
                    .state("Playing Chapter 1 Season 9")
                    .assets(
                        activity::Assets::new()
                            .large_image("exlo_main")
                            .large_text("Exlo"),
                    )
                    .buttons(vec![activity::Button::new(
                        "Join Exlo",
                        "https://discord.gg/b2DAmbcM3D",
                    )]),
            );

            thread::sleep(Duration::from_secs(15));
        }
    });
}

#[command]
pub async fn discord_auth() -> Result<(), String> {
    open::that("https://services.exlo.site/api/exlo/auth/discord").map_err(|e| e.to_string())?;
    Ok(())
}
