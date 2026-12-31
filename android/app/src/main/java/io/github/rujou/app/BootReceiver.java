package io.github.rujou.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* بعد إعادة تشغيل الموبايل أو تحديث التطبيق: رجّع جدولة المنبّهات */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        try { AdhanScheduler.scheduleAll(ctx); } catch (Throwable t) {}
    }
}
