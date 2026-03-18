import chardet
import os

path = r"c:\Users\user\rentalcar1\saadcoches2\src\NourCoches.tsx"
with open(path, "rb") as f:
    raw = f.read(1000)
    result = chardet.detect(raw)
    encoding = result['encoding']
    print(f"Detected encoding: {encoding}")

if encoding and encoding.lower() != 'utf-8':
    with open(path, "rb") as f:
        content = f.read()
    try:
        decoded = content.decode(encoding)
        with open(path, "w", encoding="utf-8") as f:
            f.write(decoded)
        print("Converted to UTF-8")
    except Exception as e:
        print(f"Failed to convert: {e}")
else:
    print("Already UTF-8 or unknown")
