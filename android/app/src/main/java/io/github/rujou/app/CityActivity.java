package io.github.rujou.app;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/* شاشة تغيير المدينة — بتفتح من لينك rujou://city */
public class CityActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        int navy = Color.parseColor("#1b2a4a");
        int cream = Color.parseColor("#fbf3ea");

        ScrollView sc = new ScrollView(this);
        sc.setBackgroundColor(cream);
        LinearLayout ll = new LinearLayout(this);
        ll.setOrientation(LinearLayout.VERTICAL);
        ll.setPadding(40, 60, 40, 60);
        sc.addView(ll);

        TextView t = new TextView(this);
        t.setText("مدينة مواقيت الأذان");
        t.setTextSize(22);
        t.setTextColor(navy);
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, 0, 0, 24);
        ll.addView(t);

        TextView sub = new TextView(this);
        sub.setText("اختار مدينتك، وهنحسب مواقيت الصلاة عليها. الحالية: " + City.name(this));
        sub.setTextSize(14);
        sub.setTextColor(Color.parseColor("#6f7284"));
        sub.setGravity(Gravity.CENTER);
        sub.setPadding(0, 0, 0, 24);
        ll.addView(sub);

        for (int i = 0; i < City.NAMES.length; i++) {
            final int idx = i;
            Button btn = new Button(this);
            btn.setText(City.NAMES[i]);
            btn.setTextSize(16);
            btn.setTextColor(idx == City.index(this) ? Color.WHITE : navy);
            btn.setBackgroundColor(idx == City.index(this) ? navy : Color.WHITE);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            lp.setMargins(0, 6, 0, 6);
            btn.setLayoutParams(lp);
            btn.setOnClickListener(new android.view.View.OnClickListener() {
                public void onClick(android.view.View v) {
                    City.set(CityActivity.this, idx);
                    try { PrayTimes.setPlace(City.lat(CityActivity.this), City.lon(CityActivity.this)); } catch (Throwable e) {}
                    try { AdhanScheduler.scheduleAll(CityActivity.this); } catch (Throwable e) {}
                    finish();
                }
            });
            ll.addView(btn);
        }
        setContentView(sc);
    }
}
