# vefsi-b
Vefsíðan okkar fyrir áfangan Vefforritun II (VEFÞ3VÞ05DU)

# Höfundar
Bjarni, Þórður & Heiðar.

# INTRO
'Innihald' er farsímaforrit sem leyfir notendum að skanna innihaldslýsingar (eða leita eftir nafni) til að sjá hvort vara innihaldi algenga ofnæmis- og óþolsvalda (t.d. glúten, hnetur, laktósa, soja, egg) og fá grunnupplýsingar um vöruna. Appið sýnir skýrar viðvaranir, einfaldar merkingar („öruggt/varúð/forðast“), næringarupplýsingar og stutta samantekt um framleiðanda. Notendur geta stillt eigið „prófíl“ með ofnæmi/óþoli og fengið niðurstöður sniðnar að sér, með því fylgir líka meðmæli á vörum. Þeir geta líka merkt við vörur sem þeir fýla.

# Userstories - Who/What/Why:

1. Sem neytandi með glútenóþol vil ég geta skannað vöru og séð strax hvort hún sé glútenlaus þannig að ég geti keypt hana örugglega & fljótlega.

2. Sem foreldri barns með hnetuofnæmi vil ég geta stillt prófíl með „forðast hnetur“ þannig að appið varar mig við ef vara inniheldur hnetur.

3. Sem næringarfræðingur vil ég geta mælt með vörum fyrir kúnna mína. Ég vil geta fljótlega flett upp vöru til að sniða matarprógrammi að mismunandi einstaklingum.


<img width="831" height="611" alt="image" src="https://github.com/user-attachments/assets/635b7df9-e377-421f-bd97-dd2e05eb843c" />

# Stafli
- Frontend: Vue 3, Vue Router, Vite
- Database: Supabase (PostgreSQL)
- Libraries: Tesseract.js (OCR), Leaflet (Maps), Lucide Icons

# API notkun
- Supabase Client: Real-time data queries með RLS
- Camera API: OCR scanning via navigator.mediaDevices
- localStorage: User preferences persistence

# Sérvirkni
- Smart allergen filtering - Products með user allergens eru filtered út
- OCR nutrition scanning - Camera → text recognition → product data
- Real-time search - Live filtering á nutrition data
- Diet preferences - High protein, keto, vegan, etc.
- Mobile-first responsive design

# Skjámyndir / mp4

# Framhald? 
Fyrst og fremst væri það AI integration. T.d. GPT-4 Vision API getur lesið nutrition labels MIKLU betur en Tesseract. (Kostar)
Bæta við barcode scanning - miklu betri accuracy
Mætti fínpússa betur...

Tölvubraut, Tækniskólinn 2025.
