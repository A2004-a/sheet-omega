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

/// Only in test builds: runs the script named in SO_TEST and writes its result to SO_OUT.
#[cfg(feature = "selftest")]
fn selftest<M: tauri::Manager<tauri::Wry>>(w: WebviewWindowBuilder<'_, tauri::Wry, M>) -> WebviewWindowBuilder<'_, tauri::Wry, M> {
    let js = std::fs::read_to_string(std::env::var("SO_TEST").unwrap()).unwrap();
    w.on_page_load(move |w, p| {
        if p.event() == tauri::webview::PageLoadEvent::Finished {
            let _ = w.eval(format!("window.__soTest||(window.__soTest=1,({}).then(r=>r,e=>JSON.stringify({{ok:false,error:String(e&&e.stack||e)}})).then(r=>{{document.title='RESULT'+r}}))", js.trim()));
        }
    })
    .on_document_title_changed(|_, t| {
        if let Some(r) = t.strip_prefix("RESULT") {
            let _ = std::fs::write(std::env::var("SO_OUT").unwrap(), r);
        }
    })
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
            let window = window.on_download(|_, e| {
                if let tauri::webview::DownloadEvent::Requested { destination, .. } = e {
                    // Systems without a Downloads setting would get the file in the folder the app was started from.
                    let home = std::env::var_os("HOME").map(|h| std::path::PathBuf::from(h).join("Downloads"));
                    if let (Some(dir), Some(name)) = (home.filter(|d| d.is_dir()), destination.file_name()) {
                        if destination.parent() == std::env::current_dir().ok().as_deref() {
                            *destination = dir.join(name);
                        }
                    }
                }
                true
            });
            #[cfg(feature = "selftest")]
            let window = selftest(window);
            window.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Sheet Omega");
}
