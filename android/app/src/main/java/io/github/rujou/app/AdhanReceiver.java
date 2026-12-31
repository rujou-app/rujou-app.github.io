package io.github.rujou.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

/* بيوصل في وقت الصلاة: بيطلّع إشعار بصوت الأذان */
public class AdhanReceiver extends BroadcastReceiver {

    public static final String CHANNEL = "adhan_v1";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (intent != null && intent.getBooleanExtra("refresh", false)) {
            try { AdhanScheduler.scheduleAll(ctx); } catch (Throwable t) {}
            return;
        }
        int index = intent == null ? 0 : intent.getIntExtra("index", 0);
        if (index < 0 || index >= AdhanScheduler.NAMES.length) index = 0;
        String name = AdhanScheduler.NAMES[index];

        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "الأذان", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("تنبيه وقت كل صلاة بصوت الأذان");
            ch.enableVibration(true);
            ch.setSound(sound(ctx), new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            ch.setBypassDnd(false);
            nm.createNotificationChannel(ch);
        }

        Intent open = new Intent(ctx, com.google.androidbrowserhelper.trusted.LauncherActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        int pf = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) pf |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(ctx, 700 + index, open, pf);

        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) b = new Notification.Builder(ctx, CHANNEL);
        else {
            b = new Notification.Builder(ctx);
            b.setSound(sound(ctx), AudioAttributes.USAGE_ALARM);
            b.setPriority(Notification.PRIORITY_HIGH);
        }
        b.setSmallIcon(R.drawable.ic_launcher)
                .setContentTitle("حان وقت صلاة " + name)
                .setContentText("الله أكبر الله أكبر · اضغط لفتح رجوع")
                .setAutoCancel(true)
                .setContentIntent(pi)
                .setCategory(Notification.CATEGORY_ALARM)
                .setDefaults(Notification.DEFAULT_VIBRATE | Notification.DEFAULT_LIGHTS);

        try { nm.notify(500 + index, b.build()); } catch (Throwable t) {}
        try { AdhanScheduler.scheduleAll(ctx); } catch (Throwable t) {}
    }

    private static Uri sound(Context ctx) {
        try {
            int id = ctx.getResources().getIdentifier("adhan", "raw", ctx.getPackageName());
            if (id == 0) return android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION);
            return Uri.parse("android.resource://" + ctx.getPackageName() + "/" + id);
        } catch (Throwable t) {
            return android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION);
        }
    }
}
