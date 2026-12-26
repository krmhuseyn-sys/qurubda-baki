package io.github.krmhuseynsys.qurubdabaki;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Display;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Qürubda Bakı on Android: one full screen with the game in it. */
public class MainActivity extends Activity {
    private static final String TAG = "Qurubda";
    private static final int OLDEST_ENGINE = 100;

    private final Handler later = new Handler(Looper.getMainLooper());
    private WebView web;
    private final Runnable sleep = () -> { if (web != null) web.pauseTimers(); };
    private Site site;
    private long lostAt;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        site = new Site(getAssets());
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        wholeScreen();
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        String to = Links.of(getIntent());
        open(to == null ? Site.HOME : to);
    }

    /* ---------- the page ---------- */

    private void open(String address) {
        try { web = new WebView(this); }
        catch (RuntimeException e) { Log.e(TAG, "no web view", e); oldEngine(); return; }   /* the engine is missing or being updated right now */
        web.setBackgroundColor(Color.rgb(0x13, 0x1a, 0x22));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);   /* the dials have fixed places */
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.addJavascriptInterface(new Bridge(this), "QBAndroid");
        setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        int v = engineMajor();
        if (v > 0 && v < OLDEST_ENGINE) { oldEngine(); return; }
        web.loadUrl(address);
        web.requestFocus();
    }

    private final class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return site.answer(q); }

        /* only the game itself opens here. Every other link goes to the browser of the phone */
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if (Site.page(u)) return false;
            if ("https".equals(u.getScheme())) outside(u);
            return true;
        }

        /* the phone took the memory of the page away: start again instead of closing. Twice within 20 s: give up, or it would go round for ever */
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            Log.w(TAG, "page process gone, crashed " + d.didCrash());
            ViewGroup p = (ViewGroup) v.getParent();
            if (p != null) p.removeView(v);
            v.destroy();
            if (v != web) return true;
            web = null;
            long now = android.os.SystemClock.elapsedRealtime();
            if (now - lostAt < 20000) { finish(); return true; }
            lostAt = now;
            open(Site.HOME);
            return true;
        }
    }

    private static final class Chrome extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest r) { r.deny(); }   /* no camera, no microphone */
        @Override public boolean onConsoleMessage(ConsoleMessage m) {
            if (BuildConfig.DEBUG) Log.println(m.messageLevel() == ConsoleMessage.MessageLevel.ERROR ? Log.ERROR : Log.INFO, TAG, "page: " + m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
            return true;
        }
    }

    private void outside(Uri u) {
        /* asked for by its own scheme and category, so that the phone's browser takes it and not this app again */
        Intent i = new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE);
        i.setSelector(new Intent(Intent.ACTION_VIEW, Uri.parse("https:")).addCategory(Intent.CATEGORY_BROWSABLE));
        try { startActivity(i); } catch (ActivityNotFoundException e) { Log.w(TAG, "no browser"); }
    }

    /* ---------- the engine ---------- */

    String engine() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        return p == null ? "" : p.versionName;
    }

    private int engineMajor() {
        Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(web.getSettings().getUserAgentString());
        return m.find() ? Integer.parseInt(m.group(1)) : 0;
    }

    private void oldEngine() {
        new AlertDialog.Builder(this).setMessage(R.string.webview_kohne).setCancelable(false)
            .setPositiveButton(R.string.yenile, (d, w) -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.webview"))); }
                catch (ActivityNotFoundException e) { Log.w(TAG, "no store"); }
                finish();
            }).show();
    }

    /* ---------- screen ---------- */

    private void wholeScreen() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams a = w.getAttributes();
            a.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            w.setAttributes(a);
        }
        hideBars();
    }

    @SuppressWarnings("deprecation")   /* the old way is the only one before Android 11 */
    private void hideBars() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getDecorView().getWindowInsetsController();
            if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
        } else {
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) hideBars(); }

    void awake(boolean on) {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    @SuppressWarnings("deprecation")
    private Display screen() { return Build.VERSION.SDK_INT >= 30 ? getDisplay() : getWindowManager().getDefaultDisplay(); }

    float hz() { Display d = screen(); return d == null ? 0 : d.getRefreshRate(); }

    void fastScreen(boolean on) {
        Display d = screen();
        if (d == null) return;
        Display.Mode now = d.getMode(), best = now;
        for (Display.Mode m : d.getSupportedModes())
            if (m.getPhysicalWidth() == now.getPhysicalWidth() && m.getPhysicalHeight() == now.getPhysicalHeight() && m.getRefreshRate() > best.getRefreshRate()) best = m;
        WindowManager.LayoutParams a = getWindow().getAttributes();
        a.preferredDisplayModeId = on ? best.getModeId() : 0;
        getWindow().setAttributes(a);
    }

    /* ---------- back ---------- */

    /* the game closes its own windows first; from the start page the app goes to the background, as everywhere on Android */
    private void back() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("!!(window.__qb&&__qb.back())", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
    }

    /* before Android 13; later ones go through the callback in onCreate */
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }

    /* ---------- coming and going ---------- */

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        String to = Links.of(i);
        if (to != null && web != null) web.loadUrl(to);
    }

    /* the page hears "hidden": sound stops, the drive waits in its menu */
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }

    @Override protected void onResume() { super.onResume(); later.removeCallbacks(sleep); if (web != null) { web.resumeTimers(); web.onResume(); } hideBars(); }

    /* a little later, so that the page can still save */
    @Override protected void onStop() { super.onStop(); later.postDelayed(sleep, 1500); }

    @Override protected void onDestroy() {
        later.removeCallbacks(sleep);
        if (web != null) { web.resumeTimers(); ((ViewGroup) web.getParent()).removeView(web); web.destroy(); web = null; }
        super.onDestroy();
    }
}
