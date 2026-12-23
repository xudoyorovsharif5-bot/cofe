# AdStudio AI

Mahsulot rasmlaridan AI yordamida reklama kreativlari yaratadigan Node.js sayti.

## Talablar
- Node.js 20 yoki undan yangi
- OpenAI API kaliti va API hisobida foydalanish imkoniyati

## Ishga tushirish (Windows)
1. ZIP arxivni oching.
2. Papkani VS Code'da oching.
3. Terminalda `npm install` buyrug'ini bajaring.
4. `.env.example` faylidan nusxa olib, nomini `.env` qiling.
5. `.env` ichidagi `OPENAI_API_KEY=...` qatoriga o'zingizning API kalitingizni kiriting.
6. `npm start` buyrug'ini bajaring.
7. Brauzerda `http://localhost:3000` manzilini oching.

## Muhim
- API kalitini hech qachon `public` papkasiga yoki frontend JavaScript kodiga yozmang.
- API orqali rasm yaratish pullik bo'lishi mumkin; narx va limitlar OpenAI hisobingizga bog'liq.
- Model nomi `gpt-image-1` qilib sozlangan. Agar hisobingizda ushbu modelga ruxsat bo'lmasa, OpenAI API xabariga qarab model yoki hisob sozlamasini tekshiring.
- Yuklangan rasmlar xotirada qayta ishlanadi; serverless muhitda yaratilgan natijalar javob ichidagi base64 rasm sifatida uzatiladi.
- Bu boshlang'ich versiya. Ommaviy internetga joylashdan oldin login, rate limit, fayl saqlash siyosati, monitoring va xarajat cheklovlarini qo'shing.

## API
- `GET /api/health` — server va API kaliti sozlanganini tekshiradi.
- `POST /api/generate` — reklama yaratadi yoki yuklangan rasmni tahrirlaydi.

## Vercelga joylash
1. GitHub repozitoriyni [Vercel](https://vercel.com/new) orqali import qiling.
2. Framework preset uchun `Other` tanlang.
3. Project Settings > Environment Variables bo‘limida `OPENAI_API_KEY` qiymatini kiriting.
4. Deploy tugmasini bosing.
5. Deploydan so‘ng `/api/health` manzilida `apiKeyConfigured: true` chiqishini tekshiring.

Yaratilgan rasmlar serverless muhit uchun javob ichidagi base64 data URL sifatida uzatiladi, shuning uchun vaqtinchalik `generated/` papkasiga tayanilmaydi.
