package com.sanad4all.app;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/**
 * الجسر بين صفحة سند (assets/www) والمنبّه الحقيقي في أندرويد.
 * الصفحة بتنادي: SanadNative.setAlarms(json)
 * شكل الـjson: [{"id":"med|09:00|الضغط","time":"09:00","title":"سند — تذكير دوا","body":"وقت دوا الضغط","daily":true}]
 */
public class SanadNative {

    public static final String CHANNEL_ID = "sanad_reminders";
    public static final String PREFS = "sanad_alarms";
    public static final String KEY_ALARMS = "alarms_json";

    private final Context ctx;

    public SanadNative(Context ctx) { this.ctx = ctx; }

    @JavascriptInterface
    public void setAlarms(String json) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit().putString(KEY_ALARMS, json).apply();
        scheduleAll(ctx, json);
    }

    @JavascriptInterface
    public void clearAlarms() {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit().remove(KEY_ALARMS).apply();
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        JSONArray old = readSaved(ctx);
        for (int i = 0; i < old.length(); i++) {
            JSONObject o = old.optJSONObject(i);
            if (o == null) continue;
            PendingIntent pi = pending(ctx, o.optString("id"), o.optString("time"), o.optString("title"), o.optString("body"), PendingIntent.FLAG_UPDATE_CURRENT);
            if (pi != null) am.cancel(pi);
        }
    }

    @JavascriptInterface
    public boolean canScheduleExact() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            return am.canScheduleExactAlarms();
        }
        return true;
    }

    /* ---------------- helpers ---------------- */

    public static JSONArray readSaved(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String s = sp.getString(KEY_ALARMS, "[]");
        try { return new JSONArray(s); } catch (Exception e) { return new JSONArray(); }
    }

    public static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm.getNotificationChannel(CHANNEL_ID) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "تذكيرات سند", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("تذكيرات سند والدوا");
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[]{0, 300, 200, 300});
        nm.createNotificationChannel(ch);
    }

    public static PendingIntent pending(Context ctx, String id, String time, String title, String body, int flags) {
        if (id == null || time == null || time.length() < 5) return null;
        Intent i = new Intent(ctx, SanadAlarmReceiver.class);
        i.setAction("com.sanad4all.app.ALARM");
        i.putExtra("id", id);
        i.putExtra("title", title == null ? "سند" : title);
        i.putExtra("body", body == null ? "تذكير" : body);
        int req = (id + "|" + time).hashCode();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            return PendingIntent.getBroadcast(ctx, req, i, flags | PendingIntent.FLAG_IMMUTABLE);
        }
        return PendingIntent.getBroadcast(ctx, req, i, flags);
    }

    public static long nextTrigger(String time, boolean daily) {
        int h = 8, m = 0;
        try {
            String[] parts = time.split(":");
            h = Integer.parseInt(parts[0]);
            m = Integer.parseInt(parts[1]);
        } catch (Exception ignored) {}
        Calendar c = Calendar.getInstance();
        c.set(Calendar.HOUR_OF_DAY, h);
        c.set(Calendar.MINUTE, m);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= System.currentTimeMillis()) {
            c.add(Calendar.DAY_OF_YEAR, daily ? 1 : 1);
        }
        return c.getTimeInMillis();
    }

    public static void scheduleAll(Context ctx, String json) {
        ensureChannel(ctx);
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        JSONArray arr;
        try { arr = new JSONArray(json); } catch (Exception e) { return; }
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.optJSONObject(i);
            if (o == null) continue;
            String id = o.optString("id");
            String time = o.optString("time");
            PendingIntent pi = pending(ctx, id, time, o.optString("title"), o.optString("body"), PendingIntent.FLAG_UPDATE_CURRENT);
            if (pi == null) continue;
            long when = nextTrigger(time, o.optBoolean("daily", true));
            boolean exact = true;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) exact = am.canScheduleExactAlarms();
            try {
                if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            } catch (SecurityException se) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            }
        }
    }
}
