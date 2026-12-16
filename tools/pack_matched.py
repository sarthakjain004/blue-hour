"""Build the editor's compact tables from a Blue Hour Matched Pairs pack. Requires NumPy."""
from pathlib import Path
import csv
import json
import sys
import numpy as np

source = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1] / "matched"
out.mkdir(exist_ok=True)
with (source / "Matched Pairs - Measurements.csv").open() as f:
    rows = list(csv.DictReader(f))
assert [int(row["Number"]) for row in rows] == list(range(8, 108))
manifest = {}
for row in rows:
    number = row["Number"]
    manifest[number] = [row["Look"], row["Before"].split("1.")[0]]
for space, prefix in [("photo", "01"), ("709", "02"), ("log", "03"), ("log2", "04"), ("hlg", "06")]:
    directory, = source.glob(prefix + " *")
    with (out / (space + "-thumbs.bin")).open("wb") as thumbs:
        for num, (name, _) in manifest.items():
            cube, = directory.glob(f"{num} {name} - *.cube")
            with cube.open() as f:
                for line in f:
                    if line.startswith("LUT_3D_SIZE"):
                        n = int(line.split()[1])
                    if line.startswith("DOMAIN_MAX"):
                        break
                data = np.loadtxt(f).reshape(n, n, n, 3)
            assert n in (33, 65) and np.all((data >= 0) & (data <= 1))
            step = (n - 1) // 32
            table = data[::step, ::step, ::step]
            np.rint(table * 65535).astype("<u2").tofile(out / f"{space}-{num}.bin")
            np.rint(table[::4, ::4, ::4] * 255).astype("u1").tofile(thumbs)
entries = [dict(num=num, name=name, source=key) for num, (name, key) in manifest.items()]
(out / "catalog.js").write_text("const matchedLooks = " + json.dumps(entries, indent=2) + ";\n")
