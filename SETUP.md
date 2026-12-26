# रॉयल Shop — Setup

## 1. Test
ZIP extract karein, index.html browser mein kholein. Login, cart, bill, WhatsApp button check karein.

## 2. Order record (free, Google Sheet)
1. sheets.google.com par nayi sheet banayein: "Royal Orders".
2. Extensions > Apps Script. Code.gs ka poora code paste karke Save.
3. Project Settings (gear) > Script Properties > Add: Property = PIN, Value = apna secret PIN (6+ digit).
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy aur permission dein.
5. Web app URL copy karke config.js ke scriptUrl mein paste karein.

## 3. Online karna (free, GitHub Pages)
1. GitHub par nayi repository "royal-crockery" banayein.
2. Saari files upload karein.
3. Settings > Pages > Branch: main > Save.
4. Customer link: https://USERNAME.github.io/royal-crockery/
   Owner link: wahi link + admin.html

## 4. "App" jaisa
Phone ke Chrome mein link kholein > menu (3 dot) > Add to Home screen.

## Dhyan rahe
- WhatsApp message apne aap nahi jata: button dabane par bill type ho kar khulta hai, Send dabana padta hai.
- Login mein OTP nahi hai, isliye order pack karne se pehle customer se confirm karein.
- Order ka price customer ke phone se aata hai, isliye bill price list se match kar lein.
- "Mere Orders" sirf usi phone par dikhta hai jisse order kiya.
