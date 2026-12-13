import re

p = r"D:\.dsh\ungrouped\skill-pipeline\remotion\src\timeline.ts"
s = open(p, encoding="utf-8").read()

cues = {
    "s01": [0.2, 2.7],
    "s02": [0.3, 1.9, 4.6, 7.4],
    "s03": [0.3, 2.0, 6.6],
    "s04": [0.3, 2.6],
    "s05": [0.3, 2.0, 4.4, 6.6],
    "s06": [0.3, 2.4, 4.6, 6.4],
    "s07": [0.3, 2.2, 4.6, 6.6],
    "s08": [0.3, 2.0, 4.2, 6.8],
    "s09": [0.3, 2.4, 4.8, 6.8],
    "s10": [0.3, 2.4],
    "s11": [0.3, 1.6, 4.4],
    "s12": [0.3],
}

for sid, arr in cues.items():
    pat = re.compile(
        r'(\{\s*\n\s*id: "%s",\n\s*label: "[^"]*",\n\s*from: [\d.]+,\n\s*dur: [\d.]+,\n\s*lines: \[.*?\],\n)' % sid,
        re.S,
    )
    m = pat.search(s)
    if not m:
        print("MISS", sid)
        continue
    ins = "    cues: [%s],\n" % ", ".join(str(x) for x in arr)
    s = s[: m.end()] + ins + s[m.end():]

open(p, "w", encoding="utf-8").write(s)
print("cues inserted:", s.count("cues:"))
