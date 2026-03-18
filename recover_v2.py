path = r"c:\Users\user\rentalcar1\saadcoches2\src\NourCoches.tsx"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

bytes_swapped = []
for char in content:
    val = ord(char)
    bytes_swapped.append(val & 0xFF)
    bytes_swapped.append(val >> 8)

# Try with errors='replace' to see where the Arabic text is
decoded = bytes(bytes_swapped).decode('utf-8', errors='replace')
with open(path, "w", encoding="utf-8") as f:
    f.write(decoded)
print("Saved with errors=replace")
print(f"Preview: {decoded[:200]}")
