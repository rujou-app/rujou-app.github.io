package com.sanad4all.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;

/** بيستقبل المنبّه، يعرض إشعار، ويجدول نفسه بكرة في نفس الوقت. */
public class SanadAlarmReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String id = intent.getStringExtra("id");
        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        if (title == null) title = "سند";
        if (body == null) body = "تذكير";

        PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
        PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sanad:alarm");
        wl.acquire(10000);
        try {
            SanadNative.ensureChannel(ctx);
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);

            Intent open = new Intent(Intent.ACTION_VIEW, Uri.parse("https://rujou.web.app/sanad/"));
            open.setPackage(ctx.getPackageName());
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pi = PendingIntent.getActivity(ctx, id == null ? 0 : id.hashCode(), open, flags);

            Notification.Builder b;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                b = new Notification.Builder(ctx, SanadNative.CHANNEL_ID);
            } else {
                b = new Notification.Builder(ctx);
                b.setPriority(Notification.PRIORITY_HIGH);
                b.setDefaults(Notification.DEFAULT_ALL);
            }
            b.setSmallIcon(android.R.drawable.ic_popup_reminder)
             .setContentTitle(title)
             .setContentText(body)
             .setStyle(new Notification.BigTextStyle().bigText(body))
             .setAutoCancel(true)
             .setContentIntent(pi)
             .setVibrate(new long[]{0, 400, 200, 400});

            int nid = id == null ? (int) System.currentTimeMillis() : id.hashCode();
            nm.notify(nid, b.build());

            /* جدولة بكرة */
            String time = intent.getStringExtra("time");
            if (time == null && id != null && id.contains("|")) {
                String[] parts = id.split("\\|");
                if (parts.length > 1) time = parts[1];
            }
            if (time != null) {
                android.app.AlarmManager am = (android.app.AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
                PendingIntent next = SanadNative.pending(ctx, id, time, title, body, PendingIntent.FLAG_UPDATE_CURRENT);
                if (next != null) {
                    long when = SanadNative.nextTrigger(time, true);
                    boolean exact = true;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) exact = am.canScheduleExactAlarms();
                    try {
                        if (exact) am.setExactAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, when, next);
                        else am.setAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, when, next);
                    } catch (SecurityException ignored) {
                        am.setAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, when, next);
                    }
                }
            }
        } finally {
            try { wl.release(); } catch (Exception ignored) {}
        }
    }
}
