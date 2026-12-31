package io.github.rujou.app;

import android.app.Application;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

/* عند فتح التطبيق: ظبط المنبّهات واطلب إذن الإشعارات مرة واحدة */
public class RujooApp extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        try { AdhanScheduler.scheduleAll(this); } catch (Throwable t) {}
        try {
            if (Build.VERSION.SDK_INT >= 33 &&
                    checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                Intent i = new Intent(this, PermActivity.class);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            }
        } catch (Throwable t) {}
    }
}
