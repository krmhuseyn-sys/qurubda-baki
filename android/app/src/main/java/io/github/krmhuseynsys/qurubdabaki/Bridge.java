package io.github.krmhuseynsys.qurubdabaki;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.PowerManager;
import android.util.AtomicFile;
import android.webkit.JavascriptInterface;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/** The few things that a page inside an app can't do by itself. Called from android.js as window.QBAndroid. */
final class Bridge {
    private final MainActivity app;

    Bridge(MainActivity app) { this.app = app; }

    /** Android's own window for sending a text: WhatsApp, Telegram, mail... */
    @JavascriptInterface public void share(String text) {
        if (text == null || text.isEmpty() || text.length() > 4000) return;
        app.runOnUiThread(() -> {
            Intent s = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            app.startActivity(Intent.createChooser(s, app.getString(R.string.gonder)));
        });
    }

    @JavascriptInterface public void copy(String text) {
        if (text == null || text.length() > 4000) return;
        app.runOnUiThread(() -> ((ClipboardManager) app.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Qürubda Bakı", text)));
    }

    /** the screen stays lit while somebody drives, and may go dark in the menus */
    @JavascriptInterface public void awake(boolean on) { app.runOnUiThread(() -> app.awake(on)); }

    /** asks for the fastest refresh rate of the screen ("120 FPS"), or gives the choice back to the phone */
    @JavascriptInterface public void fastScreen(boolean on) { app.runOnUiThread(() -> app.fastScreen(on)); }

    /**
     * The saved game, kept by the app as well. The web view writes its own storage to disk late, sometimes a minute late,
     * and a game that is swiped away at once would lose that minute. AtomicFile: the old copy stays until the new one is whole.
     */
    @JavascriptInterface public synchronized void keep(String json) {
        if (json == null || json.length() > 2_000_000) return;
        AtomicFile f = copy();
        FileOutputStream o = null;
        try {
            o = f.startWrite();
            o.write(json.getBytes(StandardCharsets.UTF_8));
            f.finishWrite(o);
        } catch (IOException e) { if (o != null) f.failWrite(o); }
    }

    @JavascriptInterface public synchronized String kept() {
        try { return new String(copy().readFully(), StandardCharsets.UTF_8); } catch (IOException e) { return ""; }
    }

    private AtomicFile copy() { return new AtomicFile(new File(app.getFilesDir(), "oyun.json")); }

    /** the phone, for the FPS report. No serial number, no account, nothing that names the person */
    @JavascriptInterface public String phone() {
        JSONObject o = new JSONObject();
        try {
            o.put("telefon", Build.MANUFACTURER + " " + Build.MODEL);
            o.put("android", Build.VERSION.RELEASE);
            o.put("versiya", BuildConfig.VERSION_NAME);
            o.put("sinaq", BuildConfig.DEBUG);
            o.put("webview", app.engine());
            if (Build.VERSION.SDK_INT >= 31) o.put("cip", Build.SOC_MANUFACTURER + " " + Build.SOC_MODEL);
            o.put("hz", Math.round(app.hz()));
            PowerManager p = (PowerManager) app.getSystemService(Context.POWER_SERVICE);
            o.put("qenaet", p.isPowerSaveMode());
            if (Build.VERSION.SDK_INT >= 29) o.put("isti", p.getCurrentThermalStatus());
        } catch (JSONException e) { /* the report then has one line less */ }
        return o.toString();
    }
}
