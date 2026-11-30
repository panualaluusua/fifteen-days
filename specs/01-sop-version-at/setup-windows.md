# Piikki: ympäristön pystytys (Windows)

Tavoite: 1.12. aamulla kone ja Atlassian-sivusto ovat valmiina, jotta Claude Code voi aloittaa siivun 1 tehtävät
(`tasks.md`). Arvioitu aika noin tunti. Rivit, joissa lukee **(tarkista)**, ovat Preview-ominaisuuksia tai
käyttöliittymäpolkuja, joiden tarkka paikka voi olla muuttunut. Varmista ne developer.atlassian.comista.

## 0. Kilpailuun ilmoittautuminen (5 min)
1. Mene osoitteeseen codegeist2026.devpost.com → **Join Hackathon** → luo tai kirjaudu Devpost-tilillä.
2. Ota talteen kilpailun säännöt (Official Rules). Tarkista sieltä itse sääntö "yksi pääpalkinto + yksi bonus"
   ja lisää tulos ideakortin kohtaan 13.

## 1. Atlassian Cloud Developer -sivusto (10 min)
1. Avaa developer.atlassian.com/cloud → hae ilmainen **Cloud Developer** -sivusto (ohjautuu go.atlassian.com/cloud-dev).
2. Valitse sivustolle **Jira** ja **Confluence**. Sivuston nimeksi esim. `fifteendays-dev`.
3. Luo Confluenceen tila **QMS** (demo-SOPit) ja Jiraan projekti **QE** (poikkeamat, CAPA:t, sitoumukset).
   Tyypit voi aluksi olla tavallisia Task-tikettejä, tarkemmat tyypit siivussa 3.
4. Luo toinen testikäyttäjä (esim. toinen sähköpostisi), jolla **ei** ole pääsyä QMS-tilaan. Tarvitaan testitapaukseen 14.

## 2. Rovo ja Preview-moduulit sivustolla (10–15 min)
1. admin.atlassian.com → valitse sivusto → varmista, että **Rovo** on päällä ja että Rovo Chat aukeaa Confluencessa. **(tarkista)**
   Jos Rovo ei ole käytössä dev-sivustolla, kirjaa se heti: koko idea nojaa siihen, ja vaihtoehto on Forge LLM.
2. `rovo:mcp`: ulkoisen MCP-käytön sallii sivuston admin, ja se tehdään vasta, kun app on asennettu (päivä 2). **(tarkista)**
   Kirjaa löytämäsi asetuspolku `plan.md`:n spike notes -kohtaan.
3. Teamwork Graph: ei mitään nyt. 2 tunnin kokeilu päivänä 3.

## 3. Koneen työkalut (15 min, PowerShell)
```powershell
# Node.js LTS (Forge tukee LTS-versioita; tarkista tuettu versio: developer.atlassian.com/platform/forge/getting-started)
winget install OpenJS.NodeJS.LTS
# Git
winget install Git.Git
# Avaa uusi PowerShell-ikkuna, jotta PATH päivittyy, ja tarkista
node -v
npm -v
git --version

# Forge CLI
npm install -g @forge/cli
forge --version
```
Jos `npm install -g` valittaa oikeuksista, aja PowerShell kerran järjestelmänvalvojana tai käytä nvm-windowsia.
Jos PowerShell estää skriptit (`forge.ps1 cannot be loaded`): `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## 4. Forge-kirjautuminen API-tokenilla (5 min)
1. id.atlassian.com/manage-profile/security/api-tokens → **Create API token** → nimi `forge-cli`. Kopioi token.
2. PowerShellissä:
   ```powershell
   forge login
   # sähköposti = Atlassian-tilisi, token = äsken luotu
   forge whoami
   ```
3. Vaihtoehto ilman interaktiivista kirjautumista: Forge CLI lukee ympäristömuuttujat `FORGE_EMAIL` ja `FORGE_API_TOKEN`.
   ```powershell
   cd C:\Users\panua\projektit\codegeist-2026
   Copy-Item .env.example .env     # kerran; täytä arvot .env-tiedostoon
   . .\load-env.ps1                # jokaisessa uudessa PowerShell-ikkunassa ennen forge-komentoja
   forge whoami
   ```
   `.env` on `.gitignore`ssa, joten se ei päädy Gitiin. Älä liitä tokenia chattiin tai muihin tiedostoihin.

## 5. Projektikansio Claude Codelle (5 min)
```powershell
cd C:\Users\panua\projektit\codegeist-2026
git init
```
Siivun 1 ensimmäinen tehtävä (`forge create`) luo app-koodin alikansioon `app\`. Claude Code lukee
`CLAUDE.md`:n ja `specs\01-sop-version-at\`-kansion automaattisesti. Käynnistä se kansiossa ja anna ohjeeksi:
"Aloita siivu 1 tasks.md:n mukaan."

## 6. Valmis, kun
- [ ] Devpost: Join Hackathon tehty
- [ ] Dev-sivustolla Jira, Confluence, tila QMS, projekti QE (tehty 30.11.), toinen testikäyttäjä (puuttuu)
- [ ] Rovo Chat aukeaa sivustolla
- [ ] `node -v`, `git --version`, `forge --version` toimivat
- [ ] `forge whoami` näyttää tilisi
