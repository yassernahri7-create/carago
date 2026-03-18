path = r"c:\Users\user\rentalcar1\saadcoches2\src\NourCoches.tsx"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

bytes_swapped = []
for char in content:
    val = ord(char)
    # The bytes were swap-interpreted: U+6D69 (mi)
    # 0x69 should be first, then 0x6D
    bytes_swapped.append(val & 0xFF)
    bytes_swapped.append(val >> 8)

try:
    decoded = bytes(bytes_swapped).decode('utf-8')
    print("Successfully decoded as UTF-8 with swapping bytes")
    with open(path, "w", encoding="utf-8") as f:
        f.write(decoded)
except Exception as e:
    print(f"Failed to decode: {e}")
    # Let's try swap back?
    bytes_direct = []
    for char in content:
        val = ord(char)
        bytes_direct.append(val >> 8)
        bytes_direct.append(val & 0xFF)
    try:
        decoded = bytes(bytes_direct).decode('utf-8')
        print("Successfully decoded as UTF-8 with direct bytes")
    except Exception as e2:
         print(f"Failed to decode direct: {e2}")
         # Let's see some of it
         print(f"Swapped: {bytes(bytes_swapped)[:20]}")
         print(f"Direct: {bytes(bytes_direct)[:20]}")
