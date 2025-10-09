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

## Skjámyndir

<details>
  <summary>Klikkaðu til að sjá skjámyndir (5)</summary>

| | |
|---|---|
| <a href="https://github.com/user-attachments/assets/887dbd04-51e7-4534-a296-9ad14fcf9e3e"><img src="https://github.com/user-attachments/assets/887dbd04-51e7-4534-a296-9ad14fcf9e3e" width="360" alt="Screen 1" /></a> | <a href="https://github.com/user-attachments/assets/a3abe426-2675-4cb7-a9cf-adae2eaa2bf9"><img src="https://github.com/user-attachments/assets/a3abe426-2675-4cb7-a9cf-adae2eaa2bf9" width="360" alt="Screen 2" /></a> |
| <a href="https://github.com/user-attachments/assets/20a84d96-a900-4492-9469-01eab3749bc9"><img src="https://github.com/user-attachments/assets/20a84d96-a900-4492-9469-01eab3749bc9" width="360" alt="Screen 3" /></a> | <a href="https://github.com/user-attachments/assets/d78ead37-07e2-4cb7-9cb4-7911d6771b04"><img src="https://github.com/user-attachments/assets/d78ead37-07e2-4cb7-9cb4-7911d6771b04" width="360" alt="Screen 4" /></a> |
| <a href="https://github.com/user-attachments/assets/66f86223-b171-4e49-b4ef-f85d7df8b5b2"><img src="https://github.com/user-attachments/assets/66f86223-b171-4e49-b4ef-f85d7df8b5b2" width="360" alt="Screen 5" /></a> |  |
</details>


# Framhald? 
- Fyrst og fremst væri það AI integration. T.d. GPT-4 Vision API getur lesið nutrition labels MIKLU betur en Tesseract. (Kostar)
- Bæta við barcode scanning? - miklu betri accuracy.
- Bæta við vörum við scan sem er ekki núþegar í Database.
- Laga Map og hafa það tengt við vörur
  
Tölvubraut, Tækniskólinn 2025.
