# Backend API pro frontend

Tento dokument popisuje aktuální REST API aplikace VJIMC. Kontrakt odpovídá
současné implementaci backendu.

## Základní informace

- **Lokální základní URL:** `http://localhost:8080`
- **API prefix:** `/api`
- **Formát:** JSON (`Content-Type: application/json`)
- **Datum:** ISO-8601, například `2026-11-10`
- **Datum a čas:** ISO-8601, například `2026-11-10T22:05:32`
- **ID:** číselné `Long`
- **CORS:** backend povoluje lokální frontend na portech `5173`, `5174`,
  `5175`; některé endpointy mají současně povoleno `*`.

### Důležitá poznámka k přihlášení

Aktuálně není zapojená Spring Security autentizace ani JWT/session token.
`POST /api/users/login` pouze ověří e-mail a heslo a vrátí uživatele.
Frontend tedy nyní neposílá `Authorization` header. Oprávnění endpointů se
v současné verzi nevynucuje na úrovni HTTP autentizace.

Hesla:

- při registraci se ukládají jako BCrypt hash,
- při loginu se ověřují přes BCrypt,
- starší plaintext heslo se po úspěšném loginu automaticky převede na BCrypt,
- heslo se ve JSON odpovědi nevrací.

## Společný formát chyb

Většina aplikačních chyb má tento tvar:

```json
{
  "error": "Popis chyby"
}
```

Používané statusy:

| Status | Význam |
|---|---|
| `200 OK` | Operace proběhla úspěšně |
| `400 Bad Request` | Neplatná data, chybějící hodnota nebo business chyba typu `IllegalArgumentException` |
| `401 Unauthorized` | Nesprávný e-mail nebo heslo při loginu |
| `403 Forbidden` | Registrace je zavřená |
| `404 Not Found` | Záznam nebyl nalezen u endpointů, které `Optional` převádějí na 404 |
| `500 Internal Server Error` | Chyba importu nebo jiná `IllegalStateException` |

Validační chyba používá také `{"error": "field: message"}`. Backend vrací
pouze první nalezenou validační chybu.

## Uživatelé a login

### `POST /api/users/register`

Registrace soutěžícího. Registrace musí být povolena nastavením backendu
`ENABLE_REGISTRATION`.

Request:

```json
{
  "name": "Jan",
  "lastName": "Novák",
  "email": "jan.novak@example.com",
  "passwd": "bezpecneHeslo123",
  "universityId": 1,
  "role": "SOUTEZICI"
}
```

Pravidla:

- `name`, `lastName`, `email`, `passwd` nesmí být prázdné,
- `email` musí mít platný formát,
- heslo musí mít 8 až 128 znaků,
- `universityId` je nepovinné; pokud je uvedeno, univerzita musí existovat,
- `role` může být `SOUTEZICI` (student, schválen automaticky) nebo `DELEGAT`
  (delegát, čeká na schválení administrátorem),
- při duplicitním e-mailu backend vrací `400`,
- při zavřené registraci backend vrací `403`.

Úspěch: `200 OK` a objekt `User`.

### `POST /api/users/login`

Request:

```json
{
  "email": "jan.novak@example.com",
  "passwd": "bezpecneHeslo123"
}
```

Úspěch: `200 OK` a objekt `User`.

Neúspěšný login: `401` a textová odpověď:

```text
Nesprávný e-mail nebo heslo.
```

### `GET /api/users`

Vrátí seznam všech uživatelů. Úspěch: `200 OK` a `User[]`.

### `PUT /api/users/{id}/role`

Změní roli uživatele.

Request:

```json
{
  "role": "DELEGAT"
}
```

Aktuálně používané role:

- `SOUTEZICI`
- `DELEGAT`
- `SUPER_ADMIN`

Úspěch: `200 OK` a `User`. Neexistující ID: `404`.

### `PUT /api/users/{id}/approve`

Schválí nebo zruší schválení delegáta. Studenti jsou schváleni automaticky
a tento endpoint je pro ně odmítán.

Request:

```json
{
  "approve": true
}
```

Úspěch: `200 OK` a `User`. Neexistující ID: `404`.

### Tvar objektu `User`

```json
{
  "id": 1,
  "name": "Jan",
  "lastName": "Novák",
  "email": "jan.novak@example.com",
  "role": "SOUTEZICI",
  "university": {
    "id": 1,
    "name": "Ostravská univerzita",
    "city": "Ostrava",
    "country": "Česká republika"
  }
}
```

Pole `passwd`, `delegate`, `participants` a `results` se do JSON odpovědi
neposílají.

## Delegáti

### `GET /api/delegate/participants/{delegateId}`

Vrátí soutěžící přiřazené danému delegátovi. Odpověď: `User[]`.

### `GET /api/delegate/available-participants/{delegateId}`

Vrátí soutěžící bez delegáta z univerzit spravovaných delegátem. Odpověď:
`User[]`.

Delegát musí mít roli `DELEGAT`. Jinak backend vrací `400` s chybou
`Neautorizovaný přístup.`.

### `POST /api/delegate/assign-participant/{delegateId}`

Přiřadí soutěžícího delegátovi a nastaví jeho univerzitu podle delegáta.

Request:

```json
{
  "participantId": 15
}
```

Úspěch: `200 OK` a aktualizovaný `User`.

### `POST /api/delegate/reject-participant/{delegateId}`

Odebere soutěžícího od delegáta.

Request:

```json
{
  "participantId": 15
}
```

Úspěch: `200 OK` bez těla. Pokud soutěžící danému delegátovi nepatří,
backend vrací `400`.

### Spravované univerzity a žádosti

Delegát může spravovat více univerzit. Při schválení delegáta se jeho
registrační univerzita přidá mezi `delegateUniversities`.

```text
GET  /api/delegate/{delegateId}/universities
GET  /api/delegate/{delegateId}/university-requests
POST /api/delegate/{delegateId}/university-requests
GET  /api/delegate/university-requests
PUT  /api/delegate/university-requests/{requestId}
```

Nová žádost používá tělo:

```json
{
  "universityId": 2
}
```

Žádost má stav `PENDING`, `APPROVED` nebo `REJECTED`. Administrátor ji
schválí nebo zamítne tělem `{ "approve": true }` nebo `{ "approve": false }`.
Po schválení se univerzita přidá do množiny univerzit spravovaných delegátem.

## Univerzity

### `GET /api/universities`

Vrátí všechny univerzity jako `University[]`.

### `GET /api/universities/search?query=ostrava`

Vyhledá univerzity podle dotazu. Parametr `query` je povinný. Odpověď:
`University[]`.

### `POST /api/universities/find-or-create`

Najde univerzitu podle názvu bez ohledu na velikost písmen, nebo ji vytvoří.

Request:

```json
{
  "name": "Ostravská univerzita",
  "city": "Ostrava",
  "country": "Česká republika"
}
```

Odpověď: `200 OK` a `University`.

Tvar `University`:

```json
{
  "id": 1,
  "name": "Ostravská univerzita",
  "city": "Ostrava",
  "country": "Česká republika"
}
```

## Soutěžní ročníky

### `GET /api/competition-years`

Vrátí všechny ročníky jako `CompetitionYear[]`.

### `POST /api/competition-years`

Vytvoří nebo uloží ročník.

Request:

```json
{
  "yearNumber": 1,
  "calendarYear": 2026,
  "delegatesDeadline": "2026-04-30",
  "participantsDeadline": "2026-05-31",
  "active": false
}
```

### `PUT /api/competition-years/{id}/activate`

Nastaví ročník jako aktivní a ostatní ročníky deaktivuje. Úspěch: `200 OK`
bez těla.

### `GET /api/competition-years/active`

Vrátí aktivní ročník jako `CompetitionYear`. Pokud žádný není aktivní, vrací
`404`.

### `DELETE /api/competition-years/{id}`

Smaže ročník. Úspěch: `200 OK` bez těla.

Tvar `CompetitionYear`:

```json
{
  "id": 1,
  "yearNumber": 1,
  "calendarYear": 2026,
  "delegatesDeadline": "2026-04-30",
  "participantsDeadline": "2026-05-31",
  "active": true
}
```

## Příspěvky

### `GET /api/posts`

Vrátí všechny příspěvky jako `Post[]`.

### `POST /api/posts`

Vytvoří příspěvek.

Request:

```json
{
  "title": "Výsledky soutěže",
  "slug": "vysledky-souteze",
  "content": "<p>Obsah příspěvku</p>",
  "active": true
}
```

`createdAt` není nutné posílat; backend ho při vytvoření nastaví.

### `PUT /api/posts/{id}`

Aktualizuje příspěvek. Úspěch: `200 OK` a `Post`. Neexistující ID: `404`.

### `GET /api/posts/slug/{slug}`

Vrátí aktivní příspěvek podle slugu. Neaktivní nebo neexistující příspěvek:
`404`.

### `PUT /api/posts/{id}/toggle-block`

Přepne příspěvek mezi aktivním a neaktivním stavem. Úspěch: `200 OK` a `Post`.

Tvar `Post`:

```json
{
  "id": 1,
  "title": "Výsledky soutěže",
  "slug": "vysledky-souteze",
  "content": "<p>Obsah příspěvku</p>",
  "createdAt": "2026-11-10T22:05:32",
  "active": true
}
```

## Stránky

### `GET /api/pages`

Vrátí všechny stránky jako `Page[]`.

### `POST /api/pages`

Vytvoří stránku.

Request:

```json
{
  "title": "O soutěži",
  "slug": "o-soutezi",
  "content": "<p>Text stránky</p>",
  "active": true,
  "showInNavbar": true,
  "parentId": null
}
```

### `PUT /api/pages/{id}`

Aktualizuje stránku. Úspěch: `200 OK` a `Page`. Neexistující ID: `404`.

### `PUT /api/pages/{id}/toggle-block`

Přepne `active`. Úspěch: `200 OK` a `Page`.

### `DELETE /api/pages/{id}`

Smaže stránku. Úspěch: `200 OK` bez těla. Neexistující ID: `404`.

Tvar `Page`:

```json
{
  "id": 1,
  "title": "O soutěži",
  "slug": "o-soutezi",
  "content": "<p>Text stránky</p>",
  "active": true,
  "showInNavbar": true,
  "parentId": null
}
```

`parent` a `subPages` se do JSON odpovědi neposílají.

## Menu

### `GET /api/menu`

Vrátí strom menu jako `MenuItem[]`. Kořenové položky mohou obsahovat
`children`.

### `POST /api/menu`

Uloží celý strom menu.

Request:

```json
[
  {
    "id": 1,
    "title": "Úvod",
    "link": "/",
    "position": 0,
    "dynamicYear": false,
    "children": []
  },
  {
    "title": "Výsledky",
    "link": "/vysledky",
    "position": 1,
    "dynamicYear": true,
    "children": []
  }
]
```

Úspěch: `200 OK` bez těla.

### `DELETE /api/menu/{id}`

Smaže položku menu. Úspěch: `200 OK` bez těla.

Tvar `MenuItem`:

```json
{
  "id": 1,
  "title": "Výsledky",
  "link": "/vysledky",
  "position": 1,
  "dynamicYear": true,
  "children": []
}
```

## Widgety

### `GET /api/widgets/sponsors`

Vrátí sponzory zobrazené na hlavní stránce seřazené podle pozice.

### `POST /api/widgets/sponsors`

Přidá sponzora. `logoUrl` může být cesta k veřejnému souboru, například
`/img/logo.png`, nebo úplná URL.

Request:

```json
{
  "name": "Nový sponzor",
  "logoUrl": "/img/logo.png"
}
```

Úspěch: `200 OK` a vytvořený `Sponsor`.

### `DELETE /api/widgets/sponsors/{id}`

Odebere sponzora. Úspěch: `204 No Content`; neexistující ID: `404`.

Tvar `Sponsor`:

```json
{
  "id": 1,
  "name": "Wincent",
  "logoUrl": "/img/Wincent_logo_V_Color.png",
  "position": 0
}
```

## Nastavení aplikace

### `GET /api/options`

Vrátí všechna nastavení jako `Option[]`.

Tvar:

```json
{
  "id": 1,
  "key": "ENABLE_REGISTRATION",
  "value": "true"
}
```

Hodnota `value` je vždy řetězec. Boolean nastavení porovnávejte s `"true"`
nebo `"false"`.

### `PUT /api/options/{id}`

Změní hodnotu nastavení.

Request:

```json
{
  "value": "false"
}
```

Úspěch: `200 OK` a `Option`. Neexistující ID: `404`.

## Výsledky

### `GET /api/results`

Vrátí výsledky soutěžících jako `Result[]`. Backend záměrně nevrací výsledky
delegátů ani administrátorů.

Tvar `Result`:

```json
{
  "id": 1,
  "user": {
    "id": 15,
    "name": "Jan",
    "lastName": "Novák",
    "email": "jan.novak@example.com",
    "role": "SOUTEZICI",
    "university": {
      "id": 1,
      "name": "Ostravská univerzita",
      "city": "Ostrava",
      "country": "Česká republika"
    }
  },
  "score": 95,
  "rank": 1,
  "category": "Standard"
}
```

### `PUT /api/results/{id}`

Aktualizuje výsledek. Request může obsahovat například:

```json
{
  "score": 95,
  "rank": 1,
  "category": "Standard"
}
```

Backend používá objekt `Result`; při aktualizaci je proto potřeba zachovat
nebo poslat také `user` podle očekávání aktuální implementace služby.
Úspěch: `200 OK` a `Result`.

### `GET /api/results/export/excel`

Stáhne výsledky jako soubor `.xlsx`.

Frontend použije například:

```javascript
const response = await fetch(`${API_URL}/api/results/export/excel`);
const blob = await response.blob();
```

Response hlavičky obsahují:

- `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- `Content-Disposition: attachment; filename=vjimc_vysledky.xlsx`

### `POST /api/results/import/excel`

Nahraje upravený Excel a aktualizuje databázi.

Request musí být `multipart/form-data` s polem `file`:

```javascript
const formData = new FormData();
formData.append("file", file);

await fetch(`${API_URL}/api/results/import/excel`, {
  method: "POST",
  body: formData
});
```

Při `FormData` nenastavujte ručně `Content-Type`; boundary doplní prohlížeč.

Úspěch: `200 OK` s textem:

```text
Data z Excelu byla úspěšně nahrána a uložena do databáze!
```

Prázdný soubor: `400` s textem `Soubor je prázdný.`. Chyba zpracování:
obvykle `500` s JSON chybou `{"error": "..."}`.

## Doporučený frontend klient

Pro JSON requesty používejte:

```javascript
fetch(`${API_URL}/api/posts`, {
  headers: { "Content-Type": "application/json" }
});
```

U `204` se nespoléhejte na status, protože současné mazací a akční endpointy
vracejí `200` bez těla. Po každé odpovědi kontrolujte `response.ok` a při
chybě zpracujte podle typu odpovědi buď JSON pole `error`, nebo text.

## Stav kontraktu a plánované změny

Současná API používá JPA entity přímo jako request/response modely. Proto se
struktura některých objektů může změnit spolu s interním modelem. Budoucí
refaktoring má zavést samostatná request/response DTO, sjednotit autentizaci,
centralizovat CORS a doplnit integrační testy. Frontend by proto neměl
spoléhat na interní pole, která nejsou uvedena v tomto dokumentu.
