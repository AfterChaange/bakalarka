# VJIMC – dokumentace řešení pro prezentaci

## 1. Účel aplikace

VJIMC frontend je webová aplikace pro prezentaci a správu mezinárodní matematické soutěže Vojtěcha Jarníka. Aplikace spojuje veřejný web, registraci soutěžících, zobrazování výsledků a administraci obsahu i uživatelů.

Řešení je rozdělené na:

- **frontend** v Reactu a Vite,
- **backend** poskytující REST API na `http://localhost:8080/api`,
- **datovou vrstvu backendu**, která spravuje uživatele, univerzity, ročníky, obsah webu, menu, nastavení a výsledky.

Frontend komunikuje s backendem přes JSON REST API. Pro Excel import a export se používá `multipart/form-data` a binární Blob odpověď.

## 2. Hlavní funkce

### Veřejná část

- domovská stránka s aktivním ročníkem a aktuálními příspěvky,
- dynamické menu načítané z backendu,
- stránky a příspěvky vytvořené v CMS,
- informace o soutěži,
- program soutěže,
- registrační formulář,
- veřejné výsledky,
- kontaktní stránka a mapa.

### Účastník

- registrace pomocí jména, příjmení, e-mailu a hesla,
- výběr existující univerzity,
- možnost vytvořit novou univerzitu,
- validace termínu registrace podle aktivního ročníku,
- přihlášení do aplikace.

### Delegát

- zobrazení čekajících účastníků ze své univerzity,
- schválení účastníka,
- odebrání již přiřazeného účastníka,
- automatické obnovení obou seznamů po změně.

### Administrátor

- seznam uživatelů,
- změna uživatelských rolí,
- správa stránek,
- správa příspěvků,
- vizuální editor stránek,
- správa menu,
- správa soutěžních ročníků,
- správa systémových nastavení,
- editace a import/export výsledků.

## 3. Použité technologie

| Oblast | Technologie |
|---|---|
| UI | React 19 |
| Build nástroj | Vite |
| Routing | React Router |
| HTTP komunikace | Axios |
| Editor obsahu | Jodit, GrapesJS |
| Výběr univerzity | React Select |
| Kontrola kvality | ESLint |
| Backend komunikace | REST API, JSON |
| Výsledky | Excel import/export |

Spuštění projektu:

```text
npm install
npm run dev
```

Kontrola projektu:

```text
npm run lint
npm run build
```

Výchozí frontend běží typicky na `http://localhost:5173`, backend na `http://localhost:8080`.

URL backendu lze změnit pomocí proměnné:

```text
VITE_API_URL=http://localhost:8080
```

Pokud proměnná není nastavena, frontend použije lokální backend na portu 8080.

## 4. Architektura frontendu

Frontend je rozdělený podle odpovědností:

```text
src/
  api/          REST API moduly podle domén
  components/   prezentační React komponenty
  config/       konfigurace prostředí
  hooks/        sdílená orchestrace a stav
  utils/        čisté pomocné funkce
```

### API vrstva

`src/api/httpClient.js` obsahuje jedinou konfiguraci Axios klienta:

- základní URL,
- prefix `/api`,
- timeout,
- společné zpracování chyb.

Doménové moduly zapouzdřují jednotlivé endpointy:

- `usersApi`,
- `delegateApi`,
- `universitiesApi`,
- `competitionYearsApi`,
- `postsApi`,
- `pagesApi`,
- `menuApi`,
- `optionsApi`,
- `resultsApi`.

Komponenty proto neobsahují hardcoded backend URL ani vlastní transportní logiku.

### Hooks

Nejdůležitější hooks:

- `useAuth` – načtení uživatele z `localStorage`, login, logout a kontrola rolí,
- `useAsync` – společný loading/error/data stav pro asynchronní načítání,
- `useSiteData` – menu a aktivní ročník,
- `useDelegateDashboard` – načtení a změny delegátského dashboardu.

### Navigace a CMS stránky

CMS stránky jsou veřejně dostupné přes route:

```text
/page/:slug
```

Pomocná funkce `resolveMenuLink` sjednocuje odkazy uložené v menu. Podporuje:

- interní route, například `/results`,
- čistý slug, například `about-competition`,
- slug s lomítkem, například `/about-competition`,
- explicitní CMS route `/page/about-competition`,
- odkazy na příspěvky `/post/slug`.

Tím se zachovají i starší položky menu uložené v odlišném formátu.

## 5. Backendový kontrakt

### Uživatelé

```text
POST /api/users/register
POST /api/users/login
GET  /api/users
PUT  /api/users/{id}/role
```

Role používané aplikací:

```text
SOUTEZICI
DELEGAT
SUPER_ADMIN
```

Frontend obsahuje podporu také pro roli `ADMIN`, pokud ji backend používá v konkrétní konfiguraci.

### Delegáti

```text
GET  /api/delegate/participants/{delegateId}
GET  /api/delegate/available-participants/{delegateId}
POST /api/delegate/assign-participant/{delegateId}
POST /api/delegate/reject-participant/{delegateId}
```

### Univerzity

```text
GET  /api/universities
GET  /api/universities/search?query=...
POST /api/universities/find-or-create
```

### Soutěžní ročníky

```text
GET    /api/competition-years
POST   /api/competition-years
GET    /api/competition-years/active
PUT    /api/competition-years/{id}/activate
DELETE /api/competition-years/{id}
```

Aktivace jednoho ročníku deaktivuje ostatní ročníky na backendu.

### Obsah webu

Příspěvky:

```text
GET  /api/posts
POST /api/posts
PUT  /api/posts/{id}
GET  /api/posts/slug/{slug}
PUT  /api/posts/{id}/toggle-block
```

Stránky:

```text
GET    /api/pages
POST   /api/pages
PUT    /api/pages/{id}
PUT    /api/pages/{id}/toggle-block
DELETE /api/pages/{id}
```

Menu:

```text
GET    /api/menu
POST   /api/menu
DELETE /api/menu/{id}
```

Nastavení:

```text
GET /api/options
PUT /api/options/{id}
```

### Výsledky

```text
GET  /api/results
PUT  /api/results/{id}
GET  /api/results/export/excel
POST /api/results/import/excel
```

Při importu se posílá pole `file` v `FormData`. Frontend ručně nenastavuje hlavičku `Content-Type`, protože multipart boundary musí vytvořit prohlížeč.

## 6. Zpracování chyb

Backend vrací aplikační chyby nejčastěji ve tvaru:

```json
{
  "error": "Popis chyby"
}
```

Login může vracet také textovou odpověď:

```text
Nesprávný e-mail nebo heslo.
```

Frontend proto normalizuje:

- JSON chyby,
- textové chyby,
- síťové chyby,
- timeout,
- neočekávané odpovědi.

Význam hlavních statusů:

| Status | Význam |
|---|---|
| 200 | operace proběhla úspěšně |
| 400 | neplatná data nebo business chyba |
| 401 | neplatné přihlašovací údaje |
| 403 | operace není povolena, například zavřená registrace |
| 404 | záznam nebyl nalezen |
| 500 | chyba backendu nebo importu |

UI používá samostatné stavy pro:

- načítání,
- chybu,
- prázdný seznam,
- čekající mutaci,
- úspěšnou operaci.

## 7. Refaktoring podle SOLID

### Single Responsibility Principle

Komponenty odpovídají především za vykreslení a uživatelské akce. HTTP komunikace, ukládání session, převody route a zpracování chyb jsou oddělené do API modulů, hooks a utilit.

### Open/Closed Principle

Nový backendový endpoint lze přidat do příslušného API modulu bez úprav centrální navigace nebo všech komponent.

### Liskov Substitution Principle

Sdílené UI prvky, například loading a error komponenty, lze používat napříč různými doménami bez změny jejich očekávaného chování.

### Interface Segregation Principle

Domény používají malé specializované API moduly místo jednoho univerzálního klienta s mnoha nepříbuznými metodami.

### Dependency Inversion Principle

Prezentační komponenty závisí na doménových API funkcích a hooks, nikoliv přímo na Axiosu nebo konkrétní URL backendu.

## 8. Co bylo opraveno

Před refaktoringem byly requesty rozmístěné přímo v komponentách. To způsobovalo duplicitu, nekonzistentní chyby a závislost na `localhost:8080`.

Provedené změny:

1. centralizovaný HTTP klient,
2. API moduly podle domén,
3. environment konfigurace,
4. jednotné zpracování chyb,
5. oddělení autentizace,
6. přesun logiky delegáta do hooku,
7. opravený Excel multipart upload,
8. zachování `user` při aktualizaci výsledku,
9. ochrana proti dvojitému odeslání delegátských akcí,
10. společný převod menu odkazů,
11. oprava navigace na nově vytvořené CMS stránky,
12. sdílené loading/error komponenty.

## 9. Doporučený scénář prezentace

### A. Veřejná část

1. Otevřít domovskou stránku.
2. Ukázat menu načtené z backendu.
3. Ukázat aktivní ročník v navigaci a na stránce.
4. Otevřít příspěvek načtený přes slug.
5. Otevřít CMS stránku z navigace.

### B. Registrace

1. Otevřít registrační formulář.
2. Vyhledat existující univerzitu.
3. Ukázat možnost vytvořit novou univerzitu.
4. Odeslat registraci.
5. Vysvětlit kontrolu termínu aktivního ročníku a backendovou validaci.

### C. Přihlášení a role

1. Přihlásit se testovacím uživatelem.
2. Ukázat uložení aktuálního uživatele v session `localStorage`.
3. Vysvětlit rozdílné UI pro účastníka, delegáta a administrátora.

### D. Delegát

1. Otevřít delegátský panel.
2. Ukázat seznam čekajících účastníků.
3. Schválit účastníka.
4. Ukázat aktualizovaný seznam přiřazených účastníků.
5. Účastníka odebrat.

### E. Administrace

1. Otevřít správu ročníků.
2. Aktivovat ročník.
3. Vytvořit stránku přes vizuální editor.
4. Nastavit stránku jako položku navigace.
5. Otevřít stránku z veřejného webu.
6. Ukázat správu příspěvku a jeho aktivaci/deaktivaci.
7. Ukázat správu menu a nastavení.

### F. Výsledky

1. Otevřít výsledkovou tabulku.
2. Upravit skóre nebo kategorii.
3. Stáhnout Excel.
4. Nahrát upravený Excel.
5. Vysvětlit, že import probíhá přes `FormData`.

## 10. Důležitá omezení a další rozvoj

Aktuální backend nepoužívá Spring Security, JWT ani session token. Login ověří přihlašovací údaje a frontend si uživatele uloží do `localStorage`, ale HTTP oprávnění nejsou na backendu vynucována.

To znamená:

- role v současné verzi řídí hlavně zobrazení frontendových částí,
- uživatel může technicky volat API přímo mimo frontend,
- skutečné zabezpečení administrace a delegátských operací vyžaduje backendovou autentizaci a autorizaci.

Další doporučené kroky:

1. zavést DTO místo přímého používání JPA entit,
2. sjednotit autentizaci pomocí JWT nebo serverové session,
3. vynutit role na backendových endpointech,
4. centralizovat CORS konfiguraci,
5. doplnit integrační a end-to-end testy,
6. doplnit sanitizaci HTML obsahu CMS podle bezpečnostního modelu,
7. rozdělit velký bundle pomocí lazy-loaded rout.

## 11. Ověření před prezentací

Před prezentací ověřit:

- backend běží na portu 8080,
- frontend se spustí příkazem `npm run dev`,
- `npm run lint` projde bez chyb,
- `npm run build` projde bez chyb,
- existuje aktivní soutěžní ročník,
- existuje testovací administrátor,
- existuje testovací delegát,
- existuje alespoň jeden testovací účastník,
- existuje příspěvek a CMS stránka,
- položka menu odkazuje na vytvořenou stránku,
- funguje Excel export a import,
- v prohlížeči nejsou blokované requesty kvůli CORS.

## 12. Krátké shrnutí k ústnímu výkladu

„Aplikace je rozdělena na veřejnou část, registraci účastníků, delegátskou správu a administraci. Frontend komunikuje s REST API přes centrální HTTP klient a doménové API moduly. Refaktoring oddělil zobrazovací komponenty od datové a business logiky, čímž se odstranila duplicita a zlepšila údržba. CMS umožňuje vytvářet stránky a příspěvky, které se následně zobrazují přes slug a dynamické menu. Současné omezení je, že autentizace není ještě vynucena backendem; frontendové role proto zatím fungují jako prezentační ochrana. Dalším krokem je zavedení skutečné backendové autorizace a automatizovaných integračních testů.“
