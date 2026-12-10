package com.timozer.patronslibres;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private WebView web;
    private final ExecutorService pool = Executors.newFixedThreadPool(6);
    private final ExecutorService images = Executors.newFixedThreadPool(4);
    private static final String UA = "PatronsLibres/1.3 (https://github.com/timo12000-hub/patrons-libres; appli Android de patrons libres)";
    private static final int MAX = 15 * 1024 * 1024;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setGeolocationEnabled(false);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new WebViewClient() {
            /* Certaines images (musée de Chicago) refusent la WebView : l'appli les télécharge elle-même. */
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String host = u.getHost() == null ? "" : u.getHost();
                boolean wiki = host.equals("upload.wikimedia.org");
                boolean aic = (host.equals("www.artic.edu") || host.endsWith(".artic.edu")) && u.getPath().startsWith("/iiif/");
                if (!"https".equals(u.getScheme()) || !(wiki || aic)) return null;
                // Réponse immédiate ; le téléchargement remplit un tuyau en arrière-plan, sans bloquer la WebView.
                try {
                    final java.io.PipedInputStream in = new java.io.PipedInputStream(64 * 1024);
                    final java.io.PipedOutputStream out = new java.io.PipedOutputStream(in);
                    final String src = u.toString();
                    images.execute(() -> {
                        HttpURLConnection c = null;
                        try {
                            c = (HttpURLConnection) new URL(src).openConnection();
                            c.setConnectTimeout(12000); c.setReadTimeout(20000);
                            c.setRequestProperty("User-Agent", UA);
                            c.setRequestProperty("AIC-User-Agent", UA);
                            int code = c.getResponseCode();
                            if (code == 429) { Thread.sleep(1500); c.disconnect(); c = (HttpURLConnection) new URL(src).openConnection(); c.setRequestProperty("User-Agent", UA); code = c.getResponseCode(); }
                            if (code == 200) {
                                InputStream is = c.getInputStream(); byte[] buf = new byte[16384]; int n;
                                while ((n = is.read(buf)) > 0) out.write(buf, 0, n);
                                is.close();
                            }
                        } catch (Exception ignored) {
                        } finally { try { out.close(); } catch (Exception ignored) { } if (c != null) c.disconnect(); }
                    });
                    return new WebResourceResponse(src.toLowerCase().contains(".png") ? "image/png" : "image/jpeg", null, in);
                } catch (Exception e) { return null; }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith("file:///android_asset/")) return false;
                openExternal(u); return true;
            }
        });
        setContentView(web);
        if (b != null) web.restoreState(b); else web.loadUrl("file:///android_asset/www/index.html");
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.__back?window.__back():false", v -> { if (!"true".equals(v)) finish(); });
    }

    @Override protected void onDestroy() { pool.shutdownNow(); images.shutdownNow(); web.destroy(); super.onDestroy(); }

    private void openExternal(String u) {
        if (u == null || !u.startsWith("https://")) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception ignored) { }
    }

    private void reply(int id, int code, String body) {
        final String js = "window.__net&&window.__net(" + id + "," + code + "," + JSONObject.quote(body == null ? "" : body) + ")";
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    private class Bridge {
        @JavascriptInterface public void get(final int id, final String url) { getT(id, url, 15000); }
        @JavascriptInterface public void getT(final int id, final String url, final int ms) {
            final int readMs = Math.max(5000, Math.min(60000, ms));
            if (url == null || !url.startsWith("https://")) { reply(id, 0, "URL refusée"); return; }
            pool.execute(() -> {
                HttpURLConnection c = null;
                try {
                    c = (HttpURLConnection) new URL(url).openConnection();
                    c.setConnectTimeout(12000); c.setReadTimeout(readMs);
                    c.setRequestProperty("User-Agent", UA);
                    c.setRequestProperty("Accept", "application/json, application/atom+xml, */*");
                    c.setRequestProperty("AIC-User-Agent", UA);
                    c.setInstanceFollowRedirects(true);
                    int code = c.getResponseCode();
                    InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    if (in != null) {
                        byte[] buf = new byte[16384]; int n;
                        while ((n = in.read(buf)) > 0) { bo.write(buf, 0, n); if (bo.size() > MAX) break; }
                        in.close();
                    }
                    String body = bo.toString("UTF-8");
                    reply(id, code, code >= 400 ? ("HTTP " + code + " " + body.substring(0, Math.min(200, body.length()))) : body);
                } catch (Exception e) {
                    reply(id, 0, e.getClass().getSimpleName());
                } finally { if (c != null) c.disconnect(); }
            });
        }
        @JavascriptInterface public void open(final String url) { runOnUiThread(() -> openExternal(url)); }
    }
}
