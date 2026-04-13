# Time Capsule

Futuristik zaman kapsulu arayuzu. Proje Next.js (App Router + TypeScript + Tailwind) ile olusturuldu ve su servislerle entegrasyona hazir:

- Vercel
- Supabase
- Resend
- Upstash

## Kurulum

1. Bagimliliklari yukleyin:

```bash
npm install
```

2. Ortam degiskenlerini ayarlayin:

```bash
copy .env.example .env.local
```

3. Gelistirme sunucusunu baslatin:

```bash
npm run dev
```

4. Tarayicida acin:

`http://localhost:3000`

## Entegrasyon Dosyalari

- `src/lib/integrations.ts`: Supabase, Resend ve Upstash istemcileri
- `.env.example`: Gerekli tum ortam degiskenleri

## Deploy

Vercel'e baglayip deploy etmek icin projeyi Git reposuna push edip Vercel uzerinden import etmeniz yeterli.
