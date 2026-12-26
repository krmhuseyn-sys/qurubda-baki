package io.github.krmhuseynsys.qurubdabaki;

import android.content.Intent;
import android.net.Uri;

import java.util.Locale;
import java.util.regex.Pattern;

/** What an address from outside may carry into the game: a friend's code and the two test words, nothing else. */
final class Links {
    private static final Pattern CODE = Pattern.compile("[0-9A-Z]{10}");

    private Links() { }

    /** the page to open for this intent, or null when it brings nothing new */
    static String of(Intent i) {
        Uri u = i == null || !Intent.ACTION_VIEW.equals(i.getAction()) ? null : i.getData();
        if (u == null || u.isOpaque()) return null;
        if ("qurubdabaki".equals(u.getScheme())) return invite(u.getLastPathSegment());
        if (!Site.page(u)) return null;
        String to = invite(u.getQueryParameter("d"));
        if (to != null) return to;
        String s = u.getQueryParameter("sinaq");
        return "0".equals(s) || "1".equals(s) ? Site.HOME + "?sinaq=" + s : null;
    }

    private static String invite(String d) {
        if (d == null) return null;
        String c = d.replaceAll("[\\s-]", "").toUpperCase(Locale.ROOT);
        return CODE.matcher(c).matches() ? Site.HOME + "?d=" + c : null;
    }
}
