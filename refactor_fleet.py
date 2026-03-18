
import os

path = r'c:\Users\user\rentalcar1\saadcoches2\src\FleetPage.tsx'
if os.path.exists(path):
    with open(path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    new_top = [
        "import { useEffect, useRef, useState } from 'react';\n",
        "import { Instagram, Facebook } from 'lucide-react';\n",
        "import logo from './assets/logo.png';\n",
        "import g63Image from './assets/g63.png';\n",
        "import { TRANSLATIONS, SERVICES, PROCESS, TESTIMONIALS, FAQS, SPEC_MAP, NC_API, IMAGE_BASE, EMPTY_DB } from './constants';\n",
        "\n"
    ]

    remaining_content = lines[410:]

    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.writelines(new_top)
        f.writelines(remaining_content)
    print('FleetPage.tsx cleaned')
else:
    print('File not found')
