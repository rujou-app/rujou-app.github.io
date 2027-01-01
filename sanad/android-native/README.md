# منبّه سند في أندرويد (الملفات الجاهزة للدمج)

الموقع/الصفحة بينادي جسر بسيط، والملفات دي بتنفّذه في نسخة الأندرويد:

```js
SanadNative.setAlarms(json)   // الصفحة بتبعته كل ما تتغير التذكيرات أو الدوا
SanadNative.clearAlarms()
SanadNative.canScheduleExact()
```

شكل الرسالة:

```json
[{"id":"med|09:00|الضغط","time":"09:00","title":"سند — تذكير دوا","body":"وقت دوا الضغط","daily":true}]
```

## الدمج

1. حط الملفات الأربعة في مجلد الـpackage `com.sanad4all.app` جوه مشروع الأندرويد.
2. في الـ`WebView` (بعد `addJavascriptInterface`):

```java
webView.addJavascriptInterface(new SanadNative(this), "SanadNative");
```

3. في `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.USE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
<uses-permission android:name="android.permission.VIBRATE"/>
<uses-permission android:name="android.permission.WAKE_LOCK"/>

<receiver android:name=".SanadAlarmReceiver" android:exported="false"/>
<receiver android:name=".SanadBootReceiver" android:exported="false">
  <intent-filter>
    <action android:name="android.intent.action.BOOT_COMPLETED"/>
    <action android:name="android.intent.action.MY_PACKAGE_REPLACED"/>
  </intent-filter>
</receiver>
```

4. إذن الإشعارات من أندرويد ١٣ لازم يتطلب من المستخدم مرة واحدة (`POST_NOTIFICATIONS`)، وأندرويد ١٢+ ممكن يحتاج `SCHEDULE_EXACT_ALARM` أو `USE_EXACT_ALARM`.
5. أول ما التطبيق يفتح، لو فيه منبهات محفوظة، الصفحة بتبعتهم تاني لوحدها — فمش محتاج كود زيادة.

## ملاحظة

لو الإذن مش متاح، الكود بيستخدم `setAndAllowWhileIdle` (تقريبي، ممكن يتأخر دقايق) بدل `setExactAndAllowWhileIdle` (مضبوط). الواجهة بتقول للمستخدم إن المنبّه محتاج إذن.
