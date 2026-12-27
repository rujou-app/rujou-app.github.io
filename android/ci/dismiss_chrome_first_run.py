"""يشيل شاشات الترحيب بتاعة Chrome على الإيمولاتور عشان نقدر نصور التطبيق."""
import re, subprocess, time

NAMES = ["Accept & continue", "No thanks", "Got it", "Not now", "Continue", "Yes, I'm in", "Next", "Done"]


def sh(*args):
    return subprocess.run(["adb", "shell"] + list(args), capture_output=True, text=True).stdout


def dump():
    subprocess.run(["adb", "shell", "uiautomator", "dump", "/sdcard/ui.xml"], capture_output=True)
    return sh("cat", "/sdcard/ui.xml")


def tap_xy(x, y):
    subprocess.run(["adb", "shell", "input", "tap", str(x), str(y)])


def size():
    out = sh("wm", "size")
    m = re.search(r"(\d+)x(\d+)", out)
    return (int(m.group(1)), int(m.group(2))) if m else (1080, 2400)


w, h = size()
print("screen", w, h, flush=True)

# زرار «Accept & continue» بيبقى تحت في النص
for i in range(3):
    tap_xy(w // 2, int(h * 0.895))
    time.sleep(4)

for i in range(6):
    xml = dump()
    hit = None
    for n in NAMES:
        m = re.search(r'text="' + re.escape(n) + r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', xml)
        if m:
            a, b, c, d = map(int, m.groups())
            tap_xy((a + c) // 2, (b + d) // 2)
            hit = n
            break
    print("round", i, "tapped:", hit, flush=True)
    if not hit:
        break
    time.sleep(3)

subprocess.run(["adb", "exec-out", "screencap", "-p"], stdout=open("shot-chrome.png", "wb"))
print("done", flush=True)
