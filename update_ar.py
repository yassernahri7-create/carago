import re

path = r"c:\Users\user\rentalcar1\saadcoches2\src\NourCoches.tsx"
with open(path, "r", encoding="utf-8") as f:
    lines = f.readlines()

# Define the correct Arabic translations
arabic_subs = {
    "title: 'مقرنا'": "title: 'مقرنا'",
    "subtitle:": "            subtitle: 'وكالة في طنجة',",
    "address:": "            address: '📍 Tanger jirrari 1'",
}

# This is risky because 'subtitle:' might appear many times.
# Let's find the 'ar: {' block.

start_ar = -1
end_ar = -1
for i, line in enumerate(lines):
    if "ar: {" in line:
        start_ar = i
    if start_ar != -1 and "fr: {" in line:
        end_ar = i
        break

if start_ar != -1 and end_ar != -1:
    ar_block = lines[start_ar:end_ar]
    # Replace the corrupted lines in the ar block
    # We will use keys like 'title:', 'name:', etc.
    new_ar_block = []
    for line in ar_block:
        if "title: 'مقرنا'" in line:
            new_ar_block.append("            title: 'مقرنا',\n")
        elif "subtitle:" in line:
            new_ar_block.append("            subtitle: 'وكالة في طنجة',\n")
        elif "booking: {" in line:
            new_ar_block.append(line)
            # Add all correct booking fields right after
            new_ar_block.append("            title: 'حجز سيارة',\n")
            new_ar_block.append("            name: 'الاسم الكامل',\n")
            new_ar_block.append("            namePlh: 'مثلاً: محمد علي',\n")
            new_ar_block.append("            phone: 'رقم الهاتف (واتساب)',\n")
            new_ar_block.append("            phonePlh: 'مثلاً: 0612345678',\n")
            new_ar_block.append("            days: 'مدة الإيجار',\n")
            new_ar_block.append("            total: 'المبلغ الإجمالي',\n")
            new_ar_block.append("            submit: 'إرسال عبر واتساب 🚀',\n")
            new_ar_block.append("            error: 'يرجى ملء جميع الخانات',\n")
            new_ar_block.append('            whatsapp: "مرحباً Saadcoches !\\n\\nأريد حجز : {car}\\nالاسم : {name}\\nالهاتف : {phone}\\nتاريخ الاستلام : {startDate}\\nتاريخ الإرجاع : {endDate}\\nالمدة : {days} أيام\\nالمبلغ الإجمالي : {price} درهم\\n\\nبانتظار التأكيد.",\n')
            new_ar_block.append("            generic: 'طلب حجز عام (تواصل)',\n")
            new_ar_block.append("            startDate: 'تاريخ البداية',\n")
            new_ar_block.append("            endDate: 'تاريخ الإرجاع (تلقائي)',\n")
            new_ar_block.append("            daysLabel: 'عدد الأيام'\n")
        elif any(k in line for k in ["name:", "namePlh:", "phone:", "phonePlh:", "days:", "total:", "submit:", "error:", "whatsapp:", "generic:", "startDate:", "endDate:", "daysLabel:"]) and "booking:" not in line:
            continue # skip original corrupted lines
        else:
            new_ar_block.append(line)
            
    # Replace the block in the original lines
    lines[start_ar:end_ar] = new_ar_block

with open(path, "w", encoding="utf-8") as f:
    f.writelines(lines)
print("Arabic translations updated.")
