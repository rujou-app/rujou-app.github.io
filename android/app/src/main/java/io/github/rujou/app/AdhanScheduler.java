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
    private static final int[] SLOT = {0, 2, 3, 4, 5}; /* فجر، ظهر، عصر، مغرب، عشاء */


    /* ---- حساب المواقيت (طريقة الهيئة المصرية العامة للمساحة) ---- */
    private static double dtr(double d) { return d * Math.PI / 180.0; }
    private static double rtd(double r) { return r * 180.0 / Math.PI; }
    private static double sn(double d) { return Math.sin(dtr(d)); }
    private static double cs(double d) { return Math.cos(dtr(d)); }
    private static double tn(double d) { return Math.tan(dtr(d)); }
    private static double fixAngle(double a) { a = a - 360.0 * Math.floor(a / 360.0); return a < 0 ? a + 360.0 : a; }
    private static double fixHour(double a) { a = a - 24.0 * Math.floor(a / 24.0); return a < 0 ? a + 24.0 : a; }

    private static double julian(int y, int m, int d) {
        if (m <= 2) { y -= 1; m += 12; }
        double a = Math.floor(y / 100.0);
        double b = 2 - a + Math.floor(a / 4.0);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
    }
    private static double[] sunPos(double jd) {
        double d = jd - 2451545.0;
        double g = fixAngle(357.529 + 0.98560028 * d);
        double q = fixAngle(280.459 + 0.98564736 * d);
        double l = fixAngle(q + 1.915 * sn(g) + 0.020 * sn(2 * g));
        double e = 23.439 - 0.00000036 * d;
        double ra = rtd(Math.atan2(cs(e) * sn(l), cs(l))) / 15.0;
        return new double[]{rtd(Math.asin(sn(e) * sn(l))), q / 15.0 - fixHour(ra)};
    }
    private static double midDay(double jd) { return fixHour(12.0 - sunPos(jd)[1]); }
    private static double angleTime(double jd, double angle, boolean ccw, double lat) {
        double decl = sunPos(jd)[0];
        double noon = midDay(jd);
        double t = rtd(Math.acos((-sn(angle) - sn(decl) * sn(lat)) / (cs(decl) * cs(lat)))) / 15.0;
        return noon + (ccw ? -t : t);
    }
    private static double asrTime(double jd, double lat) {
        double decl = sunPos(jd)[0];
        double angle = -rtd(Math.atan(1.0 / (1.0 + tn(Math.abs(lat - decl)))));
        return angleTime(jd, angle, false, lat);
    }

    /* ترجع ساعات اليوم: فجر، شروق، ظهر، عصر، مغرب، عشاء */
    public static double[] times(int y, int m, int d, double lat, double lon, double tz) {
        double jd = julian(y, m, d) - lon / (15.0 * 24.0);
        double fajr = angleTime(jd, 19.5, true, lat);
        double sunrise = angleTime(jd, 0.833, true, lat);
        double dhuhr = midDay(jd);
        double asr = asrTime(jd, lat);
        double sunset = angleTime(jd, 0.833, false, lat);
        double isha = angleTime(jd, 17.5, false, lat);
        double[] raw = {fajr, sunrise, dhuhr, asr, sunset, isha};
        double[] out = new double[6];
        for (int i = 0; i < 6; i++) out[i] = fixHour(raw[i] - lon / 15.0 + tz);
        return out;
    }

    public static void scheduleAll(Context ctx) {
        Calendar now = Calendar.getInstance();
        int day = now.get(Calendar.DAY_OF_MONTH);
        double[] t = times(now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1, day, City.lat(ctx), City.lon(ctx), 2.0);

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
