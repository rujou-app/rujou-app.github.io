package io.github.rujou.app;

import android.content.Context;
import android.content.SharedPreferences;

/* مدن مواقيت الصلاة — القاهرة هي الافتراضية */
public class City {
    public static final String[] NAMES = {
        "القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "الزقازيق",
        "بورسعيد", "السويس", "الإسماعيلية", "أسيوط", "المنيا", "سوهاج",
        "قنا", "الأقصر", "أسوان", "دمياط", "الفيوم", "بنها"
    };
    /* خط العرض، خط الطول */
    public static final double[][] COORDS = {
        {30.0444, 31.2357}, {30.0131, 31.2089}, {31.2001, 29.9187}, {31.0409, 31.3785},
        {30.7865, 31.0004}, {30.5877, 31.5020}, {31.2653, 32.3019}, {29.9668, 32.5498},
        {30.5965, 32.2715}, {27.1809, 31.1837}, {28.0871, 30.7618}, {26.5591, 31.6957},
        {26.1551, 32.7160}, {25.6872, 32.6396}, {24.0889, 32.8998}, {31.4165, 31.8133},
        {29.3084, 30.8428}, {30.4667, 31.1833}
    };
    private static final String P = "rujoo_prefs";

    public static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(P, Context.MODE_PRIVATE);
    }
    public static int index(Context c) {
        int i = prefs(c).getInt("city", 0);
        if (i < 0 || i >= NAMES.length) i = 0;
        return i;
    }
    public static String name(Context c) { return NAMES[index(c)]; }
    public static double lat(Context c) { return COORDS[index(c)][0]; }
    public static double lon(Context c) { return COORDS[index(c)][1]; }
    public static void set(Context c, int i) {
        prefs(c).edit().putInt("city", i).apply();
    }
}
