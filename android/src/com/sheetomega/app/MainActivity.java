package com.sheetomega.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private static final int FILE_CHOOSER_REQ = 1001;
    private static final int STORAGE_PERM_REQ = 1002;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private String pendingFilename;
    private String pendingDataUrl;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setStatusBarColor(0xFF14201C);
        getWindow().setNavigationBarColor(0xFF14201C);

        // Only in test builds: lets the build machine run the checks inside the app.
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        webView = new WebView(this);
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        setContentView(webView);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setAllowFileAccess(true);
        configureFileUrlAccess(ws);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setSupportZoom(true);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setSupportMultipleWindows(false);

        webView.addJavascriptInterface(new SheetAndroidBridge(), "SheetAndroidBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
                if ("file".equals(scheme) || "about".equals(scheme) || "data".equals(scheme) || "blob".equals(scheme)) {
                    return false;
                }
                if ("http".equals(scheme) || "https".equals(scheme) || "mailto".equals(scheme) || "tel".equals(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception ignored) {}
                    return true;
                }
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                injectAndroidBridgeHooks();
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                Intent intent;
                try {
                    intent = params.createIntent();
                    intent.setType("*/*");
                } catch (Exception e) {
                    intent = new Intent(Intent.ACTION_GET_CONTENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("*/*");
                }
                try {
                    startActivityForResult(Intent.createChooser(intent, "Open spreadsheet"), FILE_CHOOSER_REQ);
                } catch (Exception ex) {
                    filePathCallback = null;
                    Toast.makeText(MainActivity.this, "Cannot open file picker", Toast.LENGTH_SHORT).show();
                    return false;
                }
                return true;
            }
        });

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                if (url != null && url.startsWith("data:")) {
                    saveDataUrlToDownloads("sheet-omega-export", url);
                } else if (url != null && url.startsWith("blob:")) {
                    String js = "(function(){var b=window.__sheetBlobMap&&window.__sheetBlobMap[" + quoteJs(url) + "];function send(bl){var fr=new FileReader();fr.onloadend=function(){SheetAndroidBridge.saveDataUrl('sheet-omega-export',fr.result)};fr.readAsDataURL(bl)}if(b){send(b);return}fetch(" + quoteJs(url) + ").then(function(r){return r.blob()}).then(send)})()";
                    webView.evaluateJavascript(js, null);
                }
            }
        });

        webView.loadUrl("file:///android_asset/www/index.html");
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                0,
                () -> handleBackNavigation(this::finish)
            );
        }
    }

    @SuppressWarnings("deprecation")
    private static void configureFileUrlAccess(WebSettings ws) {
        ws.setAllowFileAccessFromFileURLs(true);
        ws.setAllowUniversalAccessFromFileURLs(true);
    }

    private void injectAndroidBridgeHooks() {
        String js = "(function(){"
            + "if(window.__sheetAndroidHooked)return;window.__sheetAndroidHooked=1;"
            + "window.__sheetBlobMap=window.__sheetBlobMap||{};"
            + "var origCreate=URL.createObjectURL.bind(URL),origRevoke=URL.revokeObjectURL.bind(URL);"
            + "URL.createObjectURL=function(obj){var u=origCreate(obj);try{window.__sheetBlobMap[u]=obj}catch(e){}return u};"
            + "URL.revokeObjectURL=function(u){setTimeout(function(){try{delete window.__sheetBlobMap[u];origRevoke(u)}catch(e){}},4000)};"
            + "function exportHref(name,href){"
            + "  if(href.indexOf('data:')===0){SheetAndroidBridge.saveDataUrl(name,href);return;}"
            + "  var b=window.__sheetBlobMap&&window.__sheetBlobMap[href];"
            + "  function send(bl){var fr=new FileReader();fr.onloadend=function(){SheetAndroidBridge.saveDataUrl(name,fr.result)};fr.readAsDataURL(bl)}"
            + "  if(b){send(b);return;}"
            + "  fetch(href).then(function(r){return r.blob()}).then(send).catch(function(){});"
            + "}"
            + "document.addEventListener('click',function(e){"
            + "  var a=e.target&&e.target.closest?e.target.closest('a[download],a[href^=\"blob:\"],a[href^=\"data:\"]'):null;"
            + "  if(!a)return;"
            + "  var href=a.getAttribute('href')||'';if(!href)return;"
            + "  var name=a.getAttribute('download')||'sheet-omega-export';"
            + "  if(href.indexOf('data:')===0||href.indexOf('blob:')===0){e.preventDefault();exportHref(name,href);}"
            + "},true);"
            + "var origClick=HTMLAnchorElement.prototype.click;"
            + "HTMLAnchorElement.prototype.click=function(){"
            + "  var href=this.getAttribute('href')||'';"
            + "  var dl=this.getAttribute('download');"
            + "  if(dl&&(href.indexOf('blob:')===0||href.indexOf('data:')===0)){"
            + "    exportHref(dl||'sheet-omega-export',href);return;"
            + "  }"
            + "  return origClick.apply(this,arguments);"
            + "};"
            + "window.print=function(){SheetAndroidBridge.printPage()};"
            + "})();";
        webView.evaluateJavascript(js, null);
    }

    private static String quoteJs(String s) {
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_REQ) {
            if (filePathCallback == null) return;
            Uri[] results = null;
            if (resultCode == Activity.RESULT_OK && data != null) {
                ClipData clip = data.getClipData();
                if (clip != null && clip.getItemCount() > 0) {
                    results = new Uri[clip.getItemCount()];
                    for (int i = 0; i < results.length; i++) results[i] = clip.getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    private void handleBackNavigation(Runnable onExit) {
        if (webView != null) {
            webView.evaluateJavascript(
                "(function(){var m=[].slice.call(document.querySelectorAll('.modal-overlay')).filter(function(el){return el.style.display==='flex'});if(m.length||document.getElementById('amiyoMenuPanel')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));return 'modal'}if(window.AmiyoLinks&&window.__AmiyoNavHistory&&window.__AmiyoNavHistory.length&&window.AmiyoLinks.back()){return 'nav'}return 'none'})()",
                val -> {
                    if (val != null && (val.contains("modal") || val.contains("nav"))) return;
                    if (webView.canGoBack()) {
                        webView.goBack();
                    } else {
                        onExit.run();
                    }
                }
            );
            return;
        }
        onExit.run();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBackNavigation(() -> MainActivity.super.onBackPressed());
    }

    private void saveDataUrlToDownloads(final String filename, final String dataUrl) {
        runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
                if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                    pendingFilename = filename;
                    pendingDataUrl = dataUrl;
                    requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, STORAGE_PERM_REQ);
                    return;
                }
            }
            writeFileNow(filename, dataUrl);
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == STORAGE_PERM_REQ && pendingDataUrl != null) {
            String f = pendingFilename;
            String d = pendingDataUrl;
            pendingFilename = null;
            pendingDataUrl = null;
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                writeFileNow(f, d);
            } else {
                Toast.makeText(this, "Storage permission needed to save export", Toast.LENGTH_SHORT).show();
            }
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }

    private void writeFileNow(String rawName, String dataUrl) {
        try {
            String name = (rawName == null || rawName.trim().isEmpty()) ? "sheet-omega-export.bin" : rawName.replaceAll("[\\\\/:*?\"<>|]", "_");
            String mime = "application/octet-stream";
            String b64 = dataUrl;
            int comma = dataUrl.indexOf(',');
            if (comma > 0) {
                String hdr = dataUrl.substring(5, comma);
                int semi = hdr.indexOf(';');
                if (semi > 0) mime = hdr.substring(0, semi);
                else if (!hdr.isEmpty()) mime = hdr;
                b64 = dataUrl.substring(comma + 1);
            }
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = getContentResolver();
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
                cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Sheet Omega");
                Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (uri != null) {
                    try (OutputStream os = resolver.openOutputStream(uri)) {
                        if (os != null) os.write(bytes);
                    }
                }
            } else {
                File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Sheet Omega");
                if (!dir.exists()) dir.mkdirs();
                File out = new File(dir, name);
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    fos.write(bytes);
                }
            }
            Toast.makeText(this, "Saved to Downloads/Sheet Omega/" + name, Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "Save failed: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    public class SheetAndroidBridge {
        @JavascriptInterface
        public void saveDataUrl(String filename, String dataUrl) {
            saveDataUrlToDownloads(filename, dataUrl);
        }

        @JavascriptInterface
        public void printPage() {
            runOnUiThread(() -> {
                try {
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    if (pm != null) {
                        pm.print("Sheet Omega", webView.createPrintDocumentAdapter("Sheet Omega"), new PrintAttributes.Builder().build());
                    }
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Print unavailable: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        }
    }
}
