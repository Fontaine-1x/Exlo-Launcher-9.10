use serde::Serialize;
use std::ffi::OsString;
use std::fs::File;
use std::io::Read;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::time::Instant;
use tauri::AppHandle;
use tauri::Emitter;

#[derive(Clone, Serialize)]
struct DownloadProgress {
    file: String,
    downloaded: u64,
    total: u64,
    progress: f64,
    speed: f64,
}

fn find_end(data: &[u8]) -> Option<usize> {
    let mut i = 0;
    while i + 1 < data.len() {
        if data[i] == 0 && data[i + 1] == 0 {
            return Some(i);
        }
        i += 2;
    }
    None
}

fn remove_optional_pak_files(pak_dir: &PathBuf, base_name: &str) {
    for ext in ["pak", "sig"] {
        let path = pak_dir.join(format!("{}.{}", base_name, ext));
        if path.exists() {
            if let Err(err) = std::fs::remove_file(&path) {
                println!("[cleanup] failed to remove {}: {}", path.display(), err);
            } else {
                println!("[cleanup] removed optional pak file: {}", path.display());
            }
        }
    }
}

#[tauri::command]
pub fn search_for_version(path: &str) -> Result<Vec<String>, String> {
    let mut file = File::open(path).map_err(|e| e.to_string())?;
    let mut buffer = Vec::new();
    file.read_to_end(&mut buffer).map_err(|e| e.to_string())?;

    let pattern = [
        0x2b, 0x00, 0x2b, 0x00, 0x46, 0x00, 0x6f, 0x00, 0x72, 0x00, 0x74, 0x00, 0x6e, 0x00, 0x69,
        0x00, 0x74, 0x00, 0x65, 0x00, 0x2b, 0x00,
    ];

    let mut matches = Vec::new();
    for (i, window) in buffer.windows(pattern.len()).enumerate() {
        if window == pattern {
            let _start = i.saturating_sub(32);
            let end = (i + pattern.len() + 64).min(buffer.len());

            let end_index = find_end(&buffer[i + pattern.len()..end]);
            if let Some(end) = end_index {
                let utf16_slice = unsafe {
                    std::slice::from_raw_parts(
                        buffer[i..i + pattern.len() + end].as_ptr() as *const u16,
                        (pattern.len() + end) / 2,
                    )
                };
                let s = String::from_utf16_lossy(utf16_slice);
                matches.push(s.trim_end_matches('\0').to_string());
            }
        }
    }

    Ok(matches)
}

#[tauri::command]
pub fn import_build(path: String) -> Result<serde_json::Value, String> {
    use base64::Engine;
    use serde_json::json;
    use sha2::{Digest, Sha256};
    use std::fs;
    use std::io::Read;
    use std::path::Path;

    println!("import_build called with path: {}", path);

    let p = Path::new(&path);
    let ff = p.join("FortniteGame");
    let eng = p.join("Engine");

    if !ff.exists() || !ff.is_dir() {
        return Err("selected folder missing FortniteGame/".into());
    }
    if !eng.exists() || !eng.is_dir() {
        return Err("selected folder missing Engine/".into());
    }

    let binary = ff
        .join("Binaries")
        .join("Win64")
        .join("FortniteClient-Win64-Shipping.exe");

    if !binary.exists() {
        return Err("FortniteClient-Win64-Shipping.exe not found".into());
    }

    let mut f = fs::File::open(&binary).map_err(|e| e.to_string())?;
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 8192];

    loop {
        let n = f.read(&mut buf).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }

    let hash = hex::encode(hasher.finalize());

    let matches = search_for_version(&binary.to_string_lossy()).unwrap_or_default();

    let version = matches
        .get(0)
        .cloned()
        .unwrap_or_else(|| "Unknown".to_string());

    let splash = ff.join("Content").join("Splash").join("Splash.bmp");

    if !splash.exists() {
        return Err("Splash.bmp not found in build".into());
    }

    let mut returned_splash = splash.to_string_lossy().to_string();

    match image::open(&splash) {
        Ok(img) => {
            let mut tmp = std::env::temp_dir();
            let filename = format!("exlo_splash_{}.png", &hash[..8]);
            tmp.push(filename);

            if img.save_with_format(&tmp, image::ImageFormat::Png).is_ok() {
                if let Ok(bytes) = std::fs::read(&tmp) {
                    let encoded = base64::engine::general_purpose::STANDARD.encode(&bytes);
                    returned_splash = format!("data:image/png;base64,{}", encoded);
                }
            }
        }
        Err(_) => {}
    }

    let resp = json!({
        "path": path,
        "binaryPath": binary.to_string_lossy().to_string(),
        "binaryHash": hash,
        "version": version,
        "splashPath": returned_splash,
    });

    Ok(resp)
}

#[tauri::command]
pub fn save_builds(app: tauri::AppHandle, builds_json: String) -> Result<bool, String> {
    use std::path::PathBuf;

    let identifier = app.config().identifier.clone();
    println!("save_builds called with identifier: {}", identifier);

    let mut base_dir: PathBuf = match std::env::var("APPDATA") {
        Ok(p) => {
            println!("APPDATA found: {}", p);
            PathBuf::from(p)
        }
        Err(_) => match std::env::var("HOME") {
            Ok(h) => {
                println!("HOME fallback used: {}", h);
                PathBuf::from(h)
            }
            Err(_) => {
                let temp = std::env::temp_dir();
                println!("Temp dir fallback used: {:?}", temp);
                temp
            }
        },
    };

    base_dir.push("exlo");
    println!("Base dir resolved: {:?}", base_dir);

    if !base_dir.exists() {
        println!("Base dir does not exist, creating...");
        std::fs::create_dir_all(&base_dir).map_err(|e| {
            println!("Failed to create base dir: {}", e);
            e.to_string()
        })?;
    }

    let mut file_path = base_dir.clone();
    file_path.push(format!("{}_builds.json", identifier));
    println!("Writing builds to: {:?}", file_path);

    std::fs::write(&file_path, builds_json).map_err(|e| {
        println!("Failed to write file: {}", e);
        e.to_string()
    })?;

    println!("Builds saved successfully");
    Ok(true)
}

#[tauri::command]
pub fn load_builds(app: tauri::AppHandle) -> Result<Option<serde_json::Value>, String> {
    use std::path::PathBuf;

    let identifier = app.config().identifier.clone();
    println!("load_builds called with identifier: {}", identifier);

    let mut base_dir: PathBuf = match std::env::var("APPDATA") {
        Ok(p) => {
            println!("APPDATA found: {}", p);
            PathBuf::from(p)
        }
        Err(_) => match std::env::var("HOME") {
            Ok(h) => {
                println!("HOME fallback used: {}", h);
                PathBuf::from(h)
            }
            Err(_) => {
                let temp = std::env::temp_dir();
                println!("Temp dir fallback used: {:?}", temp);
                temp
            }
        },
    };

    base_dir.push("exlo");
    println!("Base dir resolved: {:?}", base_dir);

    let mut file_path = base_dir.clone();
    file_path.push(format!("{}_builds.json", identifier));
    println!("Reading builds from: {:?}", file_path);

    if !file_path.exists() {
        println!("File does not exist");
        return Ok(None);
    }

    println!("asdasdasdasdasd");

    let s = std::fs::read_to_string(&file_path).map_err(|e| {
        println!("Failed to read file: {}", e);
        e.to_string()
    })?;

    println!("File read successfully, parsing JSON");

    match serde_json::from_str(&s) {
        Ok(v) => {
            println!("JSON parsed successfully");
            Ok(Some(v))
        }
        Err(e) => {
            println!("Failed to parse JSON: {}", e);
            Err(e.to_string())
        }
    }
}

#[tauri::command]
pub fn open_folder_dialog() -> Result<Option<String>, String> {
    match rfd::FileDialog::new().pick_folder() {
        Some(pathbuf) => Ok(Some(pathbuf.to_string_lossy().to_string())),
        None => Ok(None),
    }
}

pub fn download_and_write(
    app: &AppHandle,
    url: &str,
    dest: &std::path::Path,
) -> Result<(), String> {
    let mut resp =
        reqwest::blocking::get(url).map_err(|e| format!("download request failed: {}", e))?;

    if !resp.status().is_success() {
        return Err(format!("download failed with status: {}", resp.status()));
    }

    let total_size = resp.content_length().unwrap_or(0);
    let file_name = dest
        .file_name()
        .unwrap_or_default()
        .to_string_lossy()
        .to_string();

    let mut file = std::fs::File::create(dest)
        .map_err(|e| format!("failed to create file {}: {}", dest.display(), e))?;

    let mut downloaded: u64 = 0;
    let mut buffer = [0u8; 8192];

    let start_time = Instant::now();
    let mut last_emit = Instant::now();

    loop {
        let n = resp
            .read(&mut buffer)
            .map_err(|e| format!("read error: {}", e))?;

        if n == 0 {
            break;
        }

        std::io::Write::write_all(&mut file, &buffer[..n])
            .map_err(|e| format!("write error: {}", e))?;

        downloaded += n as u64;

        let elapsed = start_time.elapsed().as_secs_f64();
        let speed = if elapsed > 0.0 {
            downloaded as f64 / elapsed
        } else {
            0.0
        };

        let progress = if total_size > 0 {
            (downloaded as f64 / total_size as f64) * 100.0
        } else {
            0.0
        };

        if last_emit.elapsed().as_millis() > 200 {
            let payload = DownloadProgress {
                file: file_name.clone(),
                downloaded,
                total: total_size,
                progress,
                speed,
            };

            app.emit("download-progress", payload).ok();

            last_emit = Instant::now();
        }
    }

    let elapsed = start_time.elapsed().as_secs_f64();
    let final_speed = if elapsed > 0.0 {
        downloaded as f64 / elapsed
    } else {
        0.0
    };
    let final_payload = DownloadProgress {
        file: file_name.clone(),
        downloaded,
        total: total_size,
        progress: 100.0,
        speed: final_speed,
    };

    app.emit("download-progress", final_payload).ok();

    Ok(())
}

#[tauri::command]
pub fn close_game() -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;

        println!("[close_game] Launching elevated PowerShell...");

        let ps_script = r#"
        $procs = @(
            "FortniteClient-Win64-Shipping",
            "Arc",
            "FortniteClient-Win64-Shipping_BE",
            "FortniteLauncher"
        )

        foreach ($p in $procs) {
            Write-Host "Killing $p"
            Get-Process -Name $p -ErrorAction SilentlyContinue | Stop-Process -Force
        }
        "#;

        let result = Command::new("powershell")
            .args([
                "-Command",
                &format!(
                    "Start-Process powershell -ArgumentList '-NoProfile -ExecutionPolicy Bypass -Command \"{}\"' -Verb runAs",
                    ps_script.replace('"', "\\\"")
                ),
            ])
            .spawn();

        match result {
            Ok(_) => {
                println!("[close_game] Elevated kill launched");
                Ok(true)
            }
            Err(e) => {
                println!("[close_game] Failed: {}", e);
                Err(e.to_string())
            }
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        use std::process::Command;

        let processes = [
            "FortniteClient-Win64-Shipping",
            "Arc",
            "FortniteClient-Win64-Shipping_BE",
            "FortniteLauncher",
        ];

        for proc in processes {
            let _ = Command::new("pkill").args(["-f", proc]).output();
        }

        Ok(true)
    }
}

#[tauri::command]
pub async fn launch(
    app: AppHandle,
    path: String,
    email: String,
    password: String,
    bubble_wrap_builds: bool,
    edit_on_release: bool,
    mobile_builds: bool,
) -> Result<bool, String> {
    let base_path = PathBuf::from(&path);

    let game_directory = if base_path.join("FortniteGame").exists() {
        base_path.join("FortniteGame")
    } else if base_path.file_name().and_then(|s| s.to_str()) == Some("FortniteGame") {
        base_path.clone()
    } else {
        return Err(format!(
            "Failed to find FortniteGame directory under {}",
            base_path.display()
        ));
    };

    let pak_dir = game_directory.join("Content").join("Paks");

    if !pak_dir.exists() {
        std::fs::create_dir_all(&pak_dir)
            .map_err(|e| format!("failed creating Paks directory: {}", e))?;
    }

    let pak_path = pak_dir.clone();
    {
        let dest = pak_path.join("z_exlo_p.pak");
        if !dest.exists() {
            let app = app.clone();
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(&app, "https://exlo.site/paks/z_exlo_p.pak", &dest)
            })
            .await
            .unwrap()?;
        }
    }
    {
        let dest = pak_path.join("z_exlo_p.sig");
        if !dest.exists() {
            let app = app.clone();
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(&app, "https://exlo.site/paks/z_exlo_p.sig", &dest)
            })
            .await
            .unwrap()?;
        }
    }
    {
        let dest = pak_path.join("pakchunkMWH-WindowsClient.sig");
        if !dest.exists() {
            let app = app.clone();
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(
                    &app,
                    "https://exlo.site/paks/pakchunkMWH-WindowsClient.sig",
                    &dest,
                )
            })
            .await
            .unwrap()?;
        }
    }
    {
        let dest = pak_path.join("pakchunkMWH-WindowsClient.pak");
        if !dest.exists() {
            let app = app.clone();
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(
                    &app,
                    "https://exlo.site/paks/pakchunkMWH-WindowsClient.pak",
                    &dest,
                )
            })
            .await
            .unwrap()?;
        }
    }

    if !bubble_wrap_builds {
        remove_optional_pak_files(&pak_path, "pakchunkExloBubble-WindowsClient");
    } else {
        {
            let app = app.clone();
            let dest = pak_path.join("pakchunkExloBubble-WindowsClient.pak");
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(
                    &app,
                    "https://exlo.site/paks/pakchunkExloBubble-WindowsClient.pak",
                    &dest,
                )
            })
            .await
            .unwrap()?;
        }

        {
            let app = app.clone();
            let dest = pak_path.join("pakchunkExloBubble-WindowsClient.sig");
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(
                    &app,
                    "https://exlo.site/paks/pakchunkExloBubble-WindowsClient.sig",
                    &dest,
                )
            })
            .await
            .unwrap()?;
        }
    }

    if !mobile_builds {
        remove_optional_pak_files(&pak_path, "z_pakchunkMobileBuilds-WindowsClient");
    } else {
        {
            let app = app.clone();
            let dest = pak_path.join("z_pakchunkMobileBuilds-WindowsClient.pak");
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(
                    &app,
                    "https://exlo.site/paks/z_pakchunkMobileBuilds-WindowsClient.pak",
                    &dest,
                )
            })
            .await
            .unwrap()?;
        }

        {
            let app = app.clone();
            let dest = pak_path.join("z_pakchunkMobileBuilds-WindowsClient.sig");
            tauri::async_runtime::spawn_blocking(move || {
                download_and_write(
                    &app,
                    "https://exlo.site/paks/z_pakchunkMobileBuilds-WindowsClient.sig",
                    &dest,
                )
            })
            .await
            .unwrap()?;
        }
    }

    let cwd = game_directory.join("Binaries").join("Win64");
    if !cwd.exists() {
        return Err(format!("Win64 folder not found: {}", cwd.display()));
    }

    let fn_eac = cwd.join("FortniteClient-Win64-Shipping_BE.exe");
    let fn_launcher = cwd.join("FortniteLauncher.exe");
    let fn_shipping = cwd.join("FortniteClient-Win64-Shipping.exe");

    let mut launch_args: Vec<OsString> = vec![
        "-epicapp=Fortnite",
        "-epicenv=Prod",
        "-epiclocale=en-us",
        "-epicportal",
        "-nobe",
        "-fromfl=eac",
        "-nocodeguards",
        "-nouac",
        "-fltoken=3db3ba5dcbd2e16703f3978d",
        "-caldera=eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2NvdW50X2lkIjoiYmU5ZGE1YzJmYmVhNDQwN2IyZjQwZWJhYWQ4NTlhZDQiLCJnZW5lcmF0ZWQiOjE2Mzg3MTcyNzgsImNhbGRlcmFHdWlkIjoiMzgxMGI4NjMtMmE2NS00NDU3LTliNTgtNGRhYjNiNDgyYTg2IiwiYWNQcm92aWRlciI6IkVhc3lBbnRpQ2hlYXQiLCJub3RlcyI6IiIsImZhbGxiYWNrIjpmYWxzZX0.VAWQB67RTxhiWOxx7DBjnzDnXyyEnX7OljJm-j2d88G_WgwQ9wrE6lwMEHZHjBd1ISJdUO1UVUqkfLdU5nofBQs",
        "-skippatchcheck",
        &format!("-AUTH_LOGIN={}", email),
        &format!("-AUTH_PASSWORD={}", password),
        "-AUTH_TYPE=epic",
        "-useallavailablecores",
        "-steamimportavailable",
    ]
    .into_iter()
    .map(OsString::from)
    .collect();

    if edit_on_release {
        launch_args.push("-eor".into());
    }

    println!("Launch args: {:?}", launch_args);

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        const CREATE_SUSPENDED: u32 = 0x00000004;

        if fn_shipping.exists() {
            Command::new(&fn_shipping)
                .current_dir(&cwd)
                .creation_flags(CREATE_NO_WINDOW)
                .args(launch_args.iter().map(|a| a.as_os_str()))
                .stdout(Stdio::piped())
                .spawn()
                .map_err(|e| format!("Failed to start Fortnite: {}", e))?;
        }
        if fn_launcher.exists() {
            Command::new(&fn_launcher)
                .creation_flags(CREATE_NO_WINDOW | CREATE_SUSPENDED)
                .current_dir(&cwd)
                .args(launch_args.iter().map(|a| a.as_os_str()))
                .stdout(Stdio::piped())
                .spawn()
                .map_err(|e| format!("Failed to start Launcher: {}", e))?;
        }
        if fn_eac.exists() {
            Command::new(&fn_eac)
                .creation_flags(CREATE_NO_WINDOW | CREATE_SUSPENDED)
                .current_dir(&cwd)
                .args(launch_args.iter().map(|a| a.as_os_str()))
                .stdout(Stdio::piped())
                .spawn()
                .map_err(|e| format!("Failed to start EAC: {}", e))?;
        }
    }

    Ok(true)
}
