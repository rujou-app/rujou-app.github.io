"""يشيل شاشات الترحيب بتاعة Chrome على الإيمولاتور عشان نقدر نصور التطبيق."""
import re, subprocess, sys, time

NAMES = ["Accept & continue", "No thanks", "Got it", "Not now", "Continue", "Yes, I'm in", "Next"]


def dump():
    subprocess.run(["adb", "shell", "uiautomator", "dump", "/sdcard/ui.xml"], capture_output=True)
    out = subprocess.run(["adb", "shell", "cat", "/sdcard/ui.xml"], capture_output=True, text=True)
    return out.stdout


def tap(xml, name):
    m = re.search(r'text="' + re.escape(name) + r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', xml)
    if not m:
        return False
    a, b, c, d = map(int, m.groups())
    subprocess.run(["adb", "shell", "input", "tap", str((a + c) // 2), str((b + d) // 2)])
    return True


for i in range(8):
    xml = dump()
    hit = None
    for n in NAMES:
        if tap(xml, n):
            hit = n
            break
    print("round", i, "tapped:", hit, flush=True)
    if not hit:
        break
    time.sleep(3)
print("done", flush=True)
