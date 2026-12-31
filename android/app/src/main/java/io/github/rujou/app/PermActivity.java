package io.github.rujou.app;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;

/* شاشة شفافة بتطلب إذن الإشعارات وتقفل */
public class PermActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        try {
            if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 41);
        } catch (Throwable t) {}
    }
    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        finish();
    }
    @Override
    protected void onPause() { super.onPause(); finish(); }
}
