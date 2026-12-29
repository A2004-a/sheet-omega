#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::process::Command;
use tauri::webview::NewWindowResponse;
use tauri::{Url, WebviewUrl, WebviewWindowBuilder};

/// Web pages and mail links open in the usual browser, never inside the app.
fn is_external(u: &Url) -> bool {
    match u.scheme() {
        "mailto" | "tel" => true,
        "http" | "https" => !matches!(u.host_str(), Some("tauri.localhost") | Some("localhost")),
        _ => false,
    }
}

fn open_external(u: &Url) {
    #[cfg(target_os = "windows")]
    let _ = Command::new("rundll32").args(["url.dll,FileProtocolHandler", u.as_str()]).spawn();
    #[cfg(target_os = "macos")]
    let _ = Command::new("open").arg(u.as_str()).spawn();
    #[cfg(target_os = "linux")]
    let _ = Command::new("xdg-open").arg(u.as_str()).spawn();
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let window = WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("Sheet Omega")
                .inner_size(1360.0, 860.0)
                .min_inner_size(800.0, 540.0)
                .maximized(true)
                .disable_drag_drop_handler() // files are dropped on the page itself
                .on_navigation(|u| {
                    let out = is_external(u);
                    if out {
                        open_external(u);
                    }
                    !out
                })
                .on_new_window(|u, _| {
                    if is_external(&u) {
                        open_external(&u);
                        return NewWindowResponse::Deny;
                    }
                    NewWindowResponse::Allow
                });
            // Without this, WebKitGTK drops every export. It saves to Downloads under the suggested name.
            #[cfg(target_os = "linux")]
            let window = window.on_download(|_, _| true);
            window.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Sheet Omega");
}
