# 🌍 PL/SQL Group Project: Travel & Tour Management System

---

## 📘 1. DABOOLKA WARBIXINTA (Cover Page)

* **Magaca Mashruuca**: Travel & Tour Management System (Nidaamka Maamulka Safarrada)
* **Kooxda**: SIMAD_PLSQL_GroupName
* **Maaddada**: Advanced PL/SQL & Database Administration
* **Jaamacadda**: SIMAD University
* **Taariikhda**: June 6, 2026
* **Gudbiyayaasha (Xubnaha Kooxda)**:
  
| Magaca Xubinta (Name) | Aqoonsiga (Student ID) | Kaalinta (Role) | Contribution |
| :--- | :--- | :--- | :--- |
| Member 1 | ID-001 | PL/SQL Developer (Backend DDL & Packages) | 25% |
| Member 2 | ID-002 | Frontend Developer (HTML, CSS & JS) | 25% |
| Member 3 | ID-003 | QA Engineer & Database Tester (Test cases & SQL) | 25% |
| Member 4 | ID-004 | System Analyst & Report Writer (Documentation) | 25% |

---

## 🌟 2. CADDEYNTA GUUD EE SYSTEM-KA (System Overview)

Nidaamkan waxa uu u adeegaa shirkadaha socdaalka (Travel Agencies) iyo macaamiishooda doonaya inay ballansadaan safarada kala duwan ee caalamiga ah ama gudaha ah. 

### Maxay qabataa Software-kan?
1. **Maamulka Safarada (Tour Management)**: Shirkaddu waxay soo bandhigi kartaa safarada furan, qiimaha, goobta loo socdo, iyo inta kursi ee bannaan.
2. **Diiwaangelinta Macaamiisha (Customer Registration)**: Macaamiisha cusub si toos ah ayaa loo diiwaangeliyaa marka ay safar ballansanayaan.
3. **Ballanshada Safarada (Ticket Booking)**: Macaamilku wuxuu dooranayaa safarka uu rabo, isagoo bixinaya xogtiisa iyo lacagta.
4. **Xisaabinta Dakhliga (Revenue Tracking)**: Shirkaddu waxay si toos ah u arki kartaa dakhliga ka soo xarooday safar kasta iyadoo la adeegsanayo PL/SQL functions.

### Cidda isticmaali lahayd (Target Users)
* **Macaamiisha (Customers)**: Kuwaas oo doonaya inay ballansadaan safar si fudud.
* **Maamulayaasha Shirkadda (Admins)**: Kuwaas oo maamula kuraasta, safarrada cusub, lacag bixinta, iyo warbixinnada dhaqaalaha.

---

## 📊 3. DATABASE SCHEMA & ERD DIAGRAM

Nidaamkayagu wuxuu ka kooban yahay 4 tables oo xiriir adag oo dhinaca Primary Keys iyo Foreign Keys ah uu ka dhaxeeyo:

```mermaid
erDiagram
    TOURS {
        NUMBER tour_id PK
        VARCHAR2 tour_name
        VARCHAR2 destination
        NUMBER price
        NUMBER max_seats
        VARCHAR2 status
    }
    CUSTOMERS {
        NUMBER customer_id PK
        VARCHAR2 first_name
        VARCHAR2 last_name
        VARCHAR2 email UK
        VARCHAR2 phone
        DATE registration_date
    }
    BOOKINGS {
        NUMBER booking_id PK
        NUMBER customer_id FK
        NUMBER tour_id FK
        DATE booking_date
        VARCHAR2 status
    }
    PAYMENTS {
        NUMBER payment_id PK
        NUMBER booking_id FK
        NUMBER amount
        VARCHAR2 payment_method
        DATE payment_date
    }

    CUSTOMERS ||--o{ BOOKINGS : "places"
    TOURS ||--o{ BOOKINGS : "contains"
    BOOKINGS ||--o| PAYMENTS : "paid_by"
```

### Table Details:
1. **`TOURS`**: Jadwalkan waxaa lagu keydiyaa dhammaan macluumaadka safarrada. Waxaa ku jira xannibaad (CHECK constraint) hubinaya in qiimaha iyo kuraasta ay ka weyn yihiin 0.
2. **`CUSTOMERS`**: Jadwalkan wuxuu hayaa macluumaadka macaamiisha. Waxaa ku jira UNIQUE constraint dhinaca Email-ka si looga fogaado macaamiil isku mid ah.
3. **`BOOKINGS`**: Jadwalkan wuxuu xiraa Customer-ka iyo Tour-ka uu ballansaday. Status-kiisu wuxuu noqon karaa `'PENDING'`, `'CONFIRMED'`, `'CANCELLED'`, ama `'PAID'`.
4. **`PAYMENTS`**: Jadwalkan wuxuu diiwaangeliyaa lacag bixinta. Wuxuu xiriir 1-to-1 ah la leeyahay `BOOKINGS` si booking kasta hal mar kaliya lacag looga bixiyo.

---

## ⚙️ 4. PL/SQL FEATURES EXPLANATION

Nidaamkan waxaa lagu dhisay tiknoolajiyadda PL/SQL ee Oracle, waxaana lagu daray qaybahan hoos ku xusan oo buuxinaya shuruudaha rubric-ka:

### A. Packages (`TRAVEL_MGMT_PKG`)
Si xogta iyo logical units loo wada qariyo (Encapsulation), waxaan sameynay hal package oo ka kooban labo qaybood:
* **Package Specification**: Ku dhawaaqista noocyada (types), functions-ka, iyo procedures-ka.
* **Package Body**: Hirgelinta rasmiga ah ee code-ka.

### B. Procedures (3+ Procedures)
1. **`REGISTER_CUSTOMER_PROC`**: Waxay hubisaa haddii macaamilku horay u jiray iyadoo la adeegsanayo Email-ka. Haddii uu jiro ID-giisa ayay soo celisaa, haddii kalena macaamil cusub ayay diiwaangelisaa (IN/OUT parameters).
2. **`BOOK_TOUR_PROCEDURE`**: Waa procedure-ka ugu muhiimsan ee frontend-ka laga waco. Waxay qabataa:
   * Hubinta kuraasta furan.
   * Diiwaangelinta macaamilka (Waxay wacdaa `REGISTER_CUSTOMER_PROC` - mid procedure ah oo wacaysa mid kale).
   * Keydinta ballanshada (Booking).
   * Keydinta lacagta (Payment).
   * Hubinta wax kasta oo cilad ah oo dib u rogeysa transaction-ka (ROLLBACK/COMMIT).

### C. Functions (2+ Functions)
1. **`get_available_seats`**: Waxay soo celisaa inta kursi ee u baaqatay safar gaar ah (Max Seats - Booked Seats).
2. **`get_tour_revenue`**: Waxay xisaabisaa wadarta guud ee dakhliga ka soo xarooday safar gaar ah. Waxay wacdaa explicit cursor si ay u hesho dhammaan lacagaha la bixiyay.

### D. Triggers (2 Triggers)
1. **`TRG_BEFORE_BOOKING`** (BEFORE INSERT): Waxay hubisaa in taariikhda ballanshada aysan noqon mid tagto ah (booking_date < SYSDATE).
2. **`TRG_AFTER_PAYMENT`** (AFTER INSERT): Marka lacagta si guul leh loo geliyo `PAYMENTS` jadwalka, trigger-kan wuxuu si toos ah u beddelaa `status`-ka `BOOKINGS` oo uu ka dhigaa `'PAID'`.

### E. Advanced Constructs
* **Explicit Cursor**: Waxaa loo isticmaalay gudaha `get_tour_revenue` si saf-saf loogu akhriyo lacagaha.
* **Cursor FOR Loop**: Waxaa lagu dhex isticmaalay `get_all_tour_stats` si loo dhex maro dhammaan safarada database-ka ku jira.
* **Records**: Waxaan ku qeexnay custom record type `tour_stats_rec` gudaha package spec si loo mideeyo xogta safarka, kuraasta, iyo dakhliga.
* **Collections**: Waxaan sameynay nested table `tour_stats_table` oo ka kooban records-ka kor ku xusan si hal mar loo wada celiyo xogta dhammaan safarada.

---

## 🎨 5. FRONTEND & CONNECTION OVERVIEW

Waxaan u isticmaalnay HTML5 iyo Javascript-ka caadiga ah ee dhinaca Client-ka, halka backend-ku uu yahay Express Server (Node.js).

### Sidee u xiran yihiin database-ka iyo Frontend-ka?
Backend-ku wuxuu adeegsadaa darawalka rasmiga ah ee Oracle ee loo yaqaan `node-oracledb`. 
* **Connection parameters**: Waxaa lagu qeexay `db.js` iyadoo la isticmaalayo `oracledb.getConnection()`.
* **Endpoints**: 
  * `GET /api/tours`: Wuxuu soo akhrinayaa safarada isagoo isticmaalaya SQL Query wacaya package functions-ka: `TRAVEL_MGMT_PKG.get_tour_revenue(TOUR_ID)` iyo `TRAVEL_MGMT_PKG.get_available_seats(TOUR_ID)`.
  * `POST /api/book-tour`: Wuxuu si toos ah ugu diraa xogta macaamilka procedure-ka `TRAVEL_MGMT_PKG.BOOK_TOUR_PROCEDURE`.

### Error Handling
Haddii database-ka ay ka dhacdo wax cilad ah (sida trigger-ka oo diida taariikh hore ama kuraastii oo dhamaatay), PL/SQL wuxuu soo tuurayaa exception magacaaban (sida `-20003` ama `-20005`). Node.js backend-ku wuxuu qabanayaa (catch) khaladkaas, wuxuuna u soo dirayaa frontend-ka sidii JSON error, isagoo muujinaya farriin saaxiibtinimo ah oo aan sababayn in system-ku uu crash-galeen.

---

## 💻 6. GITHUB REPOSITORY & COMMITS

Mashruucan waxaa lagu maamulaa nidaamka Git, waxaana loo bixiyay repo-ga qaabka shuruuddu ahayd ee `SIMAD_PLSQL_GroupName`.
* **`.gitignore`**: Waxaan ku darnay file-kan si looga reebo `node_modules/` iyo config files-ka kale ee muhiimka ah.
* **Tagging**: Commit-ka ugu dambeeya ee mashruuca waxaa lagu calaamadeeyay tag-ga ah: `v1.0-final`.

---

## 🧪 7. CADDEYNTA TESTING-KA (Testing Evidence)

Waxaan ku sameynay nidaamka saddex tijaabo (Test Cases) oo kala duwan si aan u xaqiijino sax ahaanshaha shaqada:

### Test Case 1: Dalbasho Safar oo Guulaysatay (Success Path)
* **Input-ka**: Macaamil la yiraahdo "Amran Mohamed", email "amran@gmail.com", dooranaya Tour ID `1` (Istanbul Getaway), lacagta `$1200`.
* **Natiijada la filayo**:
  1. Macaamilka waa la diiwaangeliyay.
  2. Booking cusub ayaa la sameeyay.
  3. Payment ayaa la keydiyay.
  4. Trigger-ka `TRG_AFTER_PAYMENT` wuxuu u beddelay booking status `'PAID'`.
  5. Kuraasta Istanbul furan waxay ka yaraadeen 1 kursi (15 -> 14).
* **Xaqiijinta**: Frontend console wuxuu soo bandhigay `🎉 Tikidhka iyo ballanshada waa la meelmariyay!`.

### Test Case 2: Dalbashada Safar markay Kuraastu buuxaan (Out of Seats Exception)
* **Input-ka**: Gelitaanka macaamil cusub iyadoo kuraasta safarku ay yihiin `0`.
* **Natiijada la filayo**:
  * Procedure-ka wuxuu ogaanayaa in kuraastu ay yihiin `0`.
  * Waxaa la kicinayaa exception-ka custom-ka ah ee `ex_no_seats`.
  * Transaction-ka dhan waa la burinayaa (`ROLLBACK`).
  * Macaamilka cusub lama gelinayo database-ka, booking-na ma dhacayo.
* **Xaqiijinta**: Frontend console wuxuu soo qoray `⚠️ PL/SQL Exception Raised: ORA-20003: Waan ka xunnahay, safarkan kuraas ma baaqi ahayn.`.

### Test Case 3: Taariikh hore oo la isku dayay in la ballansado (BEFORE Trigger Validation)
* **Input-ka**: Beddelista ama gelinta booking leh taariikh ka horreysa maanta (tusaale: shalay).
* **Natiijada la filayo**:
  * Trigger-ka `TRG_BEFORE_BOOKING` wuxuu ogaanayaa in `booking_date < SYSDATE`.
  * Wuxuu soo tuurayaa cilad: `ORA-20005`.
  * Transaction-ku wuu fashilmayaa.
* **Xaqiijinta**: Database-ku wuxuu diiday inuu keydiyo xogtaas, frontend-kana wuxuu muujiyay farriin digniin ah.

---

## ⚠️ 8. DHIBAATOOYINKA IYO XALLOODINKA (Challenges & Solutions)

Gudaha mashruucan, waxaan la kulagnay caqabado dhowr ah, waana ku guuleysanay inaan xallino:

1. **Mutating Table Error (ORA-04091)**:
   * *Dhibaatada*: Markii hore, waxaan rabnay inaan trigger `BEFORE INSERT` oo saaran `BOOKINGS` ku dhex wacno function-ka `get_available_seats` kaas oo count ka sameeya isla `BOOKINGS` table-ka. Tani waxay keentay in Oracle uu soo tuuro cilad ah in jadwalku uu isbeddelayo (mutating).
   * *Xalka*: Waxaan u wareejinay hubinta kuraasta dhinaca procedure-ka `BOOK_TOUR_PROCEDURE` halkii ay ku jiri lahayd trigger-ka dhexdiisa. Procedure-ku wuxuu awoodaa inuu xogta akhriyo ka hor inta aan insert la samayn, taas oo meesha ka saartay ciladii Mutation-ka.
   
2. **Javascript Key Case-Sensitivity (Lowercase vs Uppercase keys)**:
   * *Dhibaatada*: Darawalka `node-oracledb` marka uu xogta ka soo celiyo database-ka isagoo ah format-ka `OUT_FORMAT_OBJECT`, furayaasha keys-ka (sida `TOUR_ID`, `TOUR_NAME`) wuxuu ku soo celinayay xarfo waaweyn (UPPERCASE). Tani waxay sababtay in frontend-ku uu ka heli waayo furayaal yaryar oo uu muujiyo `undefined`.
   * *Xalka*: Waxaan ku darnay `server.js` dhexdiisa mapping function ka dhigaya furayaasha oo dhan xarfo yaryar (lowercase keys) si ammaan ah, taasoo damaanad qaadday in frontend-ku helo furayaal sax ah had iyo jeer.

---

## 📌 9. COB-GABA GABO (Conclusion)

Mashruucani waxa uu si cad u muujinayaa awoodda ay leedahay in PL/SQL backend looga faa'iideysto nidaamka web application-ka ah. Markii la isku xiray amniga database-ka iyo validation-ka adag ee PL/SQL iyo bilicda sare ee frontend dashboard-ka, waxaa la helay nidaam ammaan ah, dhakhso badan, oo si sahlan loo isticmaali karo.
