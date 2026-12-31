package io.github.rujou.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import java.util.Calendar;

/* جدولة تنبيهات الصلاة: خمس منبّهات كل يوم + إعادة الجدولة تلقائيًا */
public class AdhanScheduler {

    public static final String[] NAMES = {"الفجر", "الظهر", "العصر", "المغرب", "العشاء"};
    private static final int[] SLOT = {0, 2, 3, 4, 5}; /* فجر، ظهر، عصر، مغرب، عشاء في مصفوفة PrayTimes */

    public static void scheduleAll(Context ctx) {
        try { PrayTimes.setPlace(City.lat(ctx), City.lon(ctx)); } catch (Throwable t) {}
        Calendar now = Calendar.getInstance();
        int day = now.get(Calendar.DAY_OF_MONTH);
        double[] t = PrayTimes.times(now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1, day);

        for (int i = 0; i < NAMES.length; i++) {
            int mins = (int) Math.round(t[SLOT[i]] * 60.0);
            Calendar at = Calendar.getInstance();
            at.set(Calendar.HOUR_OF_DAY, 0);
            at.set(Calendar.MINUTE, 0);
            at.set(Calendar.SECOND, 0);
            at.set(Calendar.MILLISECOND, 0);
            at.add(Calendar.MINUTE, mins);
            if (at.getTimeInMillis() <= System.currentTimeMillis()) continue;
            set(ctx, at.getTimeInMillis(), i);
        }

        /* إعادة جدولة بكرة بعد آخر صلاة النهارده */
        Calendar tomorrow = Calendar.getInstance();
        tomorrow.add(Calendar.DAY_OF_MONTH, 1);
        tomorrow.set(Calendar.HOUR_OF_DAY, 1);
        tomorrow.set(Calendar.MINUTE, 5);
        tomorrow.set(Calendar.SECOND, 0);
        Intent it = new Intent(ctx, AdhanReceiver.class);
        it.putExtra("refresh", true);
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 900, it, flags());
        setExact(ctx, tomorrow.getTimeInMillis(), pi);
    }

    private static void set(Context ctx, long when, int index) {
        Intent it = new Intent(ctx, AdhanReceiver.class);
        it.putExtra("index", index);
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 100 + index, it, flags());
        setExact(ctx, when, pi);
    }

    private static int flags() {
        int f = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) f |= PendingIntent.FLAG_IMMUTABLE;
        return f;
    }

    private static void setExact(Context ctx, long when, PendingIntent pi) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
                return;
            }
            if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
            else am.setExact(AlarmManager.RTC_WAKEUP, when, pi);
        } catch (Throwable e) {
            try { am.set(AlarmManager.RTC_WAKEUP, when, pi); } catch (Throwable ignored) {}
        }
    }
}
