/* حساب مواقيت الصلاة (طريقة الهيئة المصرية العامة للمساحة) */
public class PrayTimes {
    public static double LAT = 30.0444, LNG = 31.2357, TZ = 2.0;
    public static final double FAJR_ANGLE = 19.5, ISHA_ANGLE = 17.5;

    static double dtr(double d) { return d * Math.PI / 180.0; }
    static double rtd(double r) { return r * 180.0 / Math.PI; }
    static double sin(double d) { return Math.sin(dtr(d)); }
    static double cos(double d) { return Math.cos(dtr(d)); }
    static double tan(double d) { return Math.tan(dtr(d)); }
    static double arcsin(double x) { return rtd(Math.asin(x)); }
    static double arccos(double x) { return rtd(Math.acos(x)); }
    static double arctan2(double y, double x) { return rtd(Math.atan2(y, x)); }
    static double arccot(double x) { return rtd(Math.atan(1.0 / x)); }
    static double fixAngle(double a) { a = a - 360.0 * Math.floor(a / 360.0); return a < 0 ? a + 360.0 : a; }
    static double fixHour(double a) { a = a - 24.0 * Math.floor(a / 24.0); return a < 0 ? a + 24.0 : a; }

    /* اليوم اليولياني */
    static double julian(int y, int m, int d) {
        if (m <= 2) { y -= 1; m += 12; }
        double a = Math.floor(y / 100.0);
        double b = 2 - a + Math.floor(a / 4.0);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
    }

    static double[] sunPosition(double jd) {
        double d = jd - 2451545.0;
        double g = fixAngle(357.529 + 0.98560028 * d);
        double q = fixAngle(280.459 + 0.98564736 * d);
        double l = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
        double e = 23.439 - 0.00000036 * d;
        double ra = arctan2(cos(e) * sin(l), cos(l)) / 15.0;
        double decl = arcsin(sin(e) * sin(l));
        double eqt = q / 15.0 - fixHour(ra);
        return new double[]{decl, eqt};
    }

    static double midDay(double jd) { return fixHour(12.0 - sunPosition(jd)[1]); }

    static double sunAngleTime(double jd, double angle, boolean ccw) {
        double decl = sunPosition(jd)[0];
        double noon = midDay(jd);
        double t = arccos((-sin(angle) - sin(decl) * sin(LAT)) / (cos(decl) * cos(LAT))) / 15.0;
        return noon + (ccw ? -t : t);
    }

    static double asrTime(double jd, double factor) {
        double decl = sunPosition(jd)[0];
        double angle = -arccot(factor + tan(Math.abs(LAT - decl)));
        return sunAngleTime(jd, angle, false);
    }

    /* ترجع ساعات اليوم العشرية: فجر، شروق، ظهر، عصر، مغرب، عشاء */
    public static void setPlace(double lat, double lon) { LAT = lat; LNG = lon; }

    public static double[] times(int y, int m, int d) {
        double jd = julian(y, m, d) - LNG / (15.0 * 24.0);
        double fajr = sunAngleTime(jd, FAJR_ANGLE, true);
        double sunrise = sunAngleTime(jd, 0.833, true);
        double dhuhr = midDay(jd);
        double asr = asrTime(jd, 1);
        double sunset = sunAngleTime(jd, 0.833, false);
        double isha = sunAngleTime(jd, ISHA_ANGLE, false);
        double[] raw = {fajr, sunrise, dhuhr, asr, sunset, isha};
        double[] out = new double[6];
        for (int i = 0; i < 6; i++) out[i] = fixHour(raw[i] - LNG / 15.0 + TZ);
        return out;
    }

    public static String hhmm(double hours) {
        int total = (int) Math.round(hours * 60.0);
        total = ((total % 1440) + 1440) % 1440;
        return String.format("%02d:%02d", total / 60, total % 60);
    }

    /* للاختبار على الكمبيوتر فقط
    public static void main(String[] a) {
        double[] t = times(2026, 12, 31);
        String[] nm = {"الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"};
        for (int i = 0; i < 6; i++) System.out.println(nm[i] + " " + hhmm(t[i]));
    } */
}
