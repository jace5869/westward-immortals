package io.github.jace5869.westward;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import java.io.IOException;
import java.util.Collections;

/** The game is the web page in assets/www. This class only gives it a full screen, its files, the back key and a quiet exit. */
public class GameActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";          // reserved by Android for files inside an app: nothing is fetched from the internet
    private static final String PAGE = "https://" + HOST + "/assets/www/index.html?low"; // "low" = the phone settings and the light heroes, on tablets too
    private static final int PICK = 1;
    private static int stops;       // how often the browser engine has just stopped, across restarts of this screen
    private static long lastStop;
    private WebView web;
    private ValueCallback<Uri[]> picked;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.preferredRefreshRate = 60f; // an even 60 beats an uneven 120, and the phone stays cooler
        getWindow().setAttributes(p);

        PackageInfo engine = WebView.getCurrentWebViewPackage();
        if (engine == null || major(engine.versionName) < 100) { message("Please update \u201cAndroid System WebView\u201d in the Play Store, then open the game again."); return; }

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x3a, 0x12, 0x10));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                   // saved progress
        s.setMediaPlaybackRequiresUserGesture(false);   // the title theme starts by itself
        s.setTextZoom(100);                             // a large system font must not push the buttons off the screen
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return file(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // the phone took back the memory: start again instead of closing. Not for ever, though
                long now = SystemClock.elapsedRealtime(); stops = now - lastStop < 180_000 ? stops + 1 : 1; lastStop = now;
                web = null; setContentView(new View(GameActivity.this)); v.destroy();
                if (stops < 3) recreate(); else message("The part of Android that draws this game keeps stopping. Please update \u201cAndroid System WebView\u201d and \u201cChrome\u201d in the Play Store, restart the phone and try again.");
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() { // "Use my own track" and "Load a .glb"
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams what) {
                if (picked != null) picked.onReceiveValue(null);
                picked = done;
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK); }
                catch (ActivityNotFoundException e) { picked = null; return false; }
                return true;
            }
        });
        setContentView(web);
        fullScreen();
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        web.loadUrl(PAGE);
    }

    /** Hands the page its own files. Everything else is refused, so nothing in the game can reach the internet. */
    private WebResourceResponse file(Uri u) {
        String path = u.getPath();
        if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme())) return null; // made by the page itself
        if (HOST.equals(u.getHost()) && path != null && path.startsWith("/assets/www/") && !path.contains("..")) try {
            String type = path.endsWith(".html") ? "text/html" : path.endsWith(".png") ? "image/png" : path.endsWith(".mp3") ? "audio/mpeg" : "application/octet-stream";
            return new WebResourceResponse(type, path.endsWith(".html") ? "utf-8" : null, getAssets().open(path.substring("/assets/".length())));
        } catch (IOException e) { /* not in the app: answered below */ }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.emptyMap(), new java.io.ByteArrayInputStream(new byte[0]));
    }

    private static int major(String v) { try { return Integer.parseInt(v.split("\\.")[0]); } catch (RuntimeException e) { return 999; } }

    private void message(String text) {
        if (isFinishing()) return;
        new AlertDialog.Builder(this).setTitle(R.string.app_name).setCancelable(false).setMessage(text)
                .setPositiveButton("Close", (d, w) -> finish()).show();
    }

    /** Back closes a panel, or pauses the match. On the title screen it leaves the game, which stays ready in the background. */
    private void back() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("!!(window.appBack && appBack())", used -> { if (!"true".equals(used)) moveTaskToBack(true); });
    }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }

    @SuppressWarnings("deprecation") private void fullScreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean on) { super.onWindowFocusChanged(on); if (on && web != null) fullScreen(); }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != PICK || picked == null) return;
        picked.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
        picked = null;
    }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}
