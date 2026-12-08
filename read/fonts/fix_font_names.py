from pathlib import Path

fonts = Path(
    "/root/source/repo/mission/workspace/stage1/fonts"
)

for file in fonts.iterdir():

    if "?" not in file.name:
        continue

    new_name = file.name.split("?")[0]

    target = fonts / new_name

    if not target.exists():

        target.write_bytes(
            file.read_bytes()
        )

        print(
            f"{file.name} -> {new_name}"
        )
