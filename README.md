# وردة — متجر ورد أونلاين

- `Next.js 16` (App Router + Cache Components) + `Tailwind CSS 4`
- قاعدة البيانات: `Supabase` (مشروع `warda`، Frankfurt)
- الاستضافة: `Vercel` (بيتبني من فرع `main` بس)

## التشغيل محلياً
```bash
npm install
# انسخ القيم من Supabase
echo "NEXT_PUBLIC_SUPABASE_URL=..." >> .env.local
echo "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=..." >> .env.local
npm run dev
```

- `prototype/`: النموذج الأولي HTML.
- `docs/`: البحث وفكرة الموقع.
