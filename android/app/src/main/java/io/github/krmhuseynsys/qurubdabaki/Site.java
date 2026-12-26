package io.github.krmhuseynsys.qurubdabaki;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * The game's own address, answered from inside the app.
 * The page keeps the public address (so records, friends and links work exactly as on the web), but every file of it
 * comes out of the app: no download, no waiting, and it drives without the internet.
 */
final class Site {
    static final String HOST = "krmhuseyn-sys.github.io";
    static final String ROOT = "/qurubda-baki/";
    static final String HOME = "https://" + HOST + ROOT;

    private static final Map<String, String> TYPES = new HashMap<>();
    static {
        TYPES.put("html", "text/html"); TYPES.put("js", "text/javascript"); TYPES.put("json", "application/json"); TYPES.put("txt", "text/plain");
        TYPES.put("css", "text/css"); TYPES.put("jpg", "image/jpeg"); TYPES.put("png", "image/png"); TYPES.put("webp", "image/webp");
        TYPES.put("mp3", "audio/mpeg"); TYPES.put("wav", "audio/wav"); TYPES.put("woff2", "font/woff2"); TYPES.put("wasm", "application/wasm");
    }

    private final AssetManager assets;

    Site(AssetManager assets) { this.assets = assets; }

    /** true for every address below the game's own folder */
    static boolean ours(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equalsIgnoreCase(u.getHost()) && u.getPath() != null && u.getPath().startsWith(ROOT);
    }

    /** true for the start page itself, whatever stands after the question mark */
    static boolean page(Uri u) {
        return ours(u) && (u.getPath().equals(ROOT) || u.getPath().equals(ROOT + "index.html"));
    }

    /** the answer for one request, or null when the address is not ours and the network has to answer */
    WebResourceResponse answer(WebResourceRequest q) {
        Uri u = q.getUrl();
        if (!ours(u)) return null;
        String name = u.getPath().substring(ROOT.length());
        if (name.isEmpty()) name = "index.html";
        if (!"GET".equals(q.getMethod()) || name.contains("..") || name.endsWith("/")) return missing();
        String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        String type = TYPES.get(ext);
        if (type == null) return missing();
        String charset = type.startsWith("text/") || type.endsWith("json") ? "utf-8" : null;
        Map<String, String> head = new HashMap<>();
        head.put("Cache-Control", "no-cache");
        try {
            if (ext.equals("mp3") || ext.equals("wav")) return sound(name, type, header(q, "Range"), head);
            return new WebResourceResponse(type, charset, 200, "OK", head, assets.open(name, AssetManager.ACCESS_STREAMING));
        } catch (IOException e) {
            return missing();
        }
    }

    /** songs are asked for piece by piece: "Range: bytes=from-to" */
    private WebResourceResponse sound(String name, String type, String range, Map<String, String> head) throws IOException {
        AssetFileDescriptor f = assets.openFd(name);
        long size = f.getLength(), from = 0, to = size - 1;
        head.put("Accept-Ranges", "bytes");
        boolean part = false;
        if (range != null && range.startsWith("bytes=") && range.indexOf(',') < 0) {
            int d = range.indexOf('-');
            try {
                String a = range.substring(6, d).trim(), b = range.substring(d + 1).trim();
                if (a.isEmpty()) from = Math.max(0, size - Long.parseLong(b));
                else { from = Long.parseLong(a); if (!b.isEmpty()) to = Math.min(to, Long.parseLong(b)); }
                part = true;
            } catch (RuntimeException e) { from = 0; to = size - 1; }
            if (from > to) {
                f.close();
                head.put("Content-Range", "bytes */" + size);
                return new WebResourceResponse(type, null, 416, "Range Not Satisfiable", head, new ByteArrayInputStream(new byte[0]));
            }
        }
        InputStream in = f.createInputStream();
        long skip = from;
        while (skip > 0) { long n = in.skip(skip); if (n <= 0) throw new IOException("skip"); skip -= n; }
        long len = to - from + 1;
        head.put("Content-Length", Long.toString(len));
        if (!part) return new WebResourceResponse(type, null, 200, "OK", head, in);
        head.put("Content-Range", "bytes " + from + "-" + to + "/" + size);
        return new WebResourceResponse(type, null, 206, "Partial Content", head, new Piece(in, len));
    }

    private static String header(WebResourceRequest q, String name) {
        if (q.getRequestHeaders() != null) for (Map.Entry<String, String> e : q.getRequestHeaders().entrySet()) if (name.equalsIgnoreCase(e.getKey())) return e.getValue();
        return null;
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }

    /** the first {@code left} bytes of a stream */
    private static final class Piece extends InputStream {
        private final InputStream in; private long left;
        Piece(InputStream in, long left) { this.in = in; this.left = left; }
        @Override public int read() throws IOException { if (left <= 0) return -1; int b = in.read(); if (b >= 0) left--; return b; }
        @Override public int read(byte[] b, int off, int len) throws IOException { if (left <= 0) return -1; int n = in.read(b, off, (int) Math.min(len, left)); if (n > 0) left -= n; return n; }
        @Override public int available() throws IOException { return (int) Math.min(in.available(), left); }
        @Override public void close() throws IOException { in.close(); }
    }
}
