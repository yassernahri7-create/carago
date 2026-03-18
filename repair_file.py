path = r"c:\Users\user\rentalcar1\saadcoches2\src\NourCoches.tsx"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

# Try to see what the bytes would be
bytes_recovered = []
for char in content:
    val = ord(char)
    # Most likely it's UTF-16 LE decoded as UTF-8 or something
    # but the hex we saw was E6 B5 A9 (浩) which is U+6D69
    # If we take 0x6D and 0x69...
    bytes_recovered.append(val >> 8)
    bytes_recovered.append(val & 0xFF)

try:
    decoded = bytes(bytes_recovered).decode('utf-8')
    print("Successfully decoded as UTF-8")
    with open(path, "w", encoding="utf-8") as f:
        f.write(decoded)
except Exception as e:
    print(f"Failed to decode as UTF-8: {e}")
    # Try LE?
    bytes_swapped = []
    for char in content:
        val = ord(char)
        bytes_swapped.append(val & 0xFF)
        bytes_swapped.append(val >> 8)
    try:
        decoded = bytes(bytes_swapped).decode('utf-8')
        print("Successfully decoded as UTF-8 with swapped bytes (LE)")
        with open(path, "w", encoding="utf-8") as f:
            f.write(decoded)
    except Exception as e2:
        print(f"Failed to decode as UTF-8 LE: {e2}")
        # Let's see the first 100 bytes of the "decoded" bytes anyway
        print(f"First 100 recovered bytes: {bytes(bytes_recovered)[:100]}")
