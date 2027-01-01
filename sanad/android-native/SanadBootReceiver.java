package com.sanad4all.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** بعد إعادة تشغيل الموبايل، بيرجّع كل المنبهات المحفوظة. */
public class SanadBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if (action == null) return;
        if (!action.equals(Intent.ACTION_BOOT_COMPLETED)
                && !action.equals(Intent.ACTION_MY_PACKAGE_REPLACED)
                && !action.equals("android.intent.action.QUICKBOOT_POWERON")) return;
        SanadNative.scheduleAll(ctx, SanadNative.readSaved(ctx).toString());
    }
}
