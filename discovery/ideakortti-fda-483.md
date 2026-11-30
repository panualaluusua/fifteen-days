# Ideakortti: Fifteen Days (työnimi)

**Yhdellä lauseella:** kun viranomaistarkastus löytää puutteita, Rovo-agentti kokoaa yrityksen omasta Confluencesta ja Jirasta näytön jokaiseen havaintoon, laatii vastausluonnoksen ja tekee sitoumuksista tehtävät ennen määräaikaa.

**Tila:** valittu 30.11.2026 discovery-suppilon porteista 1–2 (21 → 8 → 3 → 1). Portit 3–4 (oletukset ja tekninen piikki) ovat tekemättä.
**Kategoria:** Apps for Specialized Industries (pharma ja terveysteknologia).
**Luotettavuus:** lähteet ovat hakutuloksia, joista suurinta osaa ei ole vielä avattu ja luettu. ⚠ = tarkistettava ennen julkista käyttöä.

---

## 1. Termit suomeksi

| Termi | Mitä tarkoittaa | Suomalainen vastine |
|---|---|---|
| FDA | Yhdysvaltain lääke- ja elintarvikevirasto; tarkastaa myös ulkomaiset tehtaat, jotka myyvät Yhdysvaltoihin | Fimea |
| Form 483 | Tarkastajan havaintolista tarkastuksen lopussa | Tarkastuspöytäkirjan poikkeamat |
| Warning letter | Julkinen varoituskirje, jos vastaus ei riitä; voi pysäyttää myynnin | Viranomaisen huomautus tai määräys |
| SOP | Vakioitu toimintaohje | Työohje, prosessikuvaus |
| CAPA | Korjaavat ja ehkäisevät toimenpiteet | Poikkeama- ja korjaustoimenpideprosessi |
| QMS | Laatujärjestelmä | ISO 9001 / ISO 13485 -laatujärjestelmä |

Vastaukseen on käytännössä 15 työpäivää, jotta FDA ottaa sen huomioon ennen jatkotoimia ⚠ (tarkistettava FDA:n omasta ohjeesta).

## 2. Ongelma

Tarkastuksen jälkeen laatujohtajalla on lista havaintoja ja tiukka määräaika. Näyttö on hajallaan: SOP-versiot Confluencessa, poikkeamat ja CAPA:t Jirassa, koulutukset muualla, ja asiantuntijat ovat kiireisiä. Vastauksen pitää osoittaa jokaiseen havaintoon juurisyy, korjaus, laajuus ja ehkäisy. Riittämätön vastaus on yleinen syy jatkotoimiin.

**Kenelle:** pharma- ja terveysteknologiayritysten laatu- ja RA-tiimit (regulatory affairs), erityisesti pienet ja keskisuuret, joilla ei ole raskasta eQMS-järjestelmää ja jotka ajavat laatujärjestelmäänsä Atlassianin päällä.

**Job:** "Kun saan tarkastushavainnot, haluan koota näytön ja uskottavan vastauksen määräajassa, jotta tarkastus ei eskaloidu varoituskirjeeksi."

## 3. Rahasignaalit (miksi tämä on kallista)

| Signaali | Löydös | Lähde |
|---|---|---|
| Sakot ja riski | Riittämättömät 483-vastaukset ovat FDA:n toistuva moite | [RAPS 10/2026](https://www.raps.org/resource/why-fda-finds-form-483-responses-inadequate.html) |
| Sakot ja riski | CAPA kuuluu warning letterien yleisimpiin GMP-havaintoihin | [ECA / gmp-compliance.org](https://www.gmp-compliance.org/gmp-news/capa-among-the-most-frequent-gmp-deviations-cited-in-fda-warning-letters) |
| Sakot ja riski | Dokumentaatiovirheet ovat merkittävä osa warning lettereitä | [Stacker 10/2026](https://stacker.com/stories/health/paperwork-problem-how-many-fda-warning-letters-actually-cite-document-failures) |
| Sakot ja riski | Pharma kamppailee vuodesta toiseen samojen 483-havaintojen kanssa | [PharmTech 8/2025](https://www.pharmtech.com/view/new-year-same-challenges-pharma-s-ongoing-struggle-with-fda-483s) |
| Sakot ja riski | Laitetarkastusten kehitys 2025 | [Hogan Lovells](https://www.hoganlovells.com/en/publications/fda-medical-device-inspections-in-2025) |
| Maksettu raha | Upworkissa myydään SOP-, CAPA- ja QMS-dokumentaatiota (ISO 13485, ISO 9001, IATF) | [esim. ISO 13485 SOP](https://www.upwork.com/services/product/writing-translation-professional-iso-13485-qms-standard-operating-procedure-sop-2040864524675210262), [Quality Manager -toimeksianto](https://www.upwork.com/freelance-jobs/apply/Quality-Manager_~022066539319779012282/) |
| Budjetoitu raha | Document controller -rooleja palkataan | [Dice](https://www.dice.com/job-detail/04e2492d-2d0c-449e-a48a-0342171007bb) |
| Sijoittajien raha | Ketryx keräsi 39 M$ (B) life sciences -alan AI-compliance-työkaluille | [R&D World](https://www.rdworldonline.com/ketryx-raises-39-million-in-series-b-funding-to-expand-ai-compliance-tools-for-life-sciences/) |
| Yleinen | Huonon laadun kustannus 15–20 % liikevaihdosta ⚠ | [IISE](https://iise.org/details.aspx?id=22118), [McKinsey medtech](https://www.mckinsey.com/industries/life-sciences/our-insights/capturing-the-value-of-good-quality-in-medical-devices) |

## 4. Miksi Atlassian on oikea paikka

Laatujärjestelmiä ajetaan oikeasti Confluencen ja Jiran päällä:
- [SoftComply eQMS](https://marketplace.atlassian.com/apps/1216218/softcomply-eqms-medtech-qms-starter-pack) Marketplacessa (maksavia asiakkaita).
- [Eficode: Atlassian-työkalut medtechin QMS:ssä](https://www.eficode.com/blog/how-atlassian-tools-are-helping-medical-device-organizations-with-their-qms).
- [Amikon tarina: auditointivalmis QMS Confluence Cloudissa](https://community.atlassian.com/forums/discussion/3157453/how-to-build-a-fully-digital-and-audit-ready-qms-in-confluence-cloud-amikos-story).
- Community-kysymys [medtech-valitusten hallinnasta Jirassa](https://community.atlassian.com/t5/Jira-questions/Does-anyone-use-JIRA-for-medical-device-Complaint-Management/qaq-p/1274909).

Data on siis jo Atlassianissa. Puuttuu kerros, joka yhdistää sen tarkastushetkellä.

## 5. Kilpailu

| Kuka | Mitä tekee | Suhde meihin |
|---|---|---|
| [Ketryx](https://marketplace.atlassian.com/apps/1228398/ketryx-connector-for-jira) + [AI agents](https://www.ketryx.com/blog/ketryx-ai-agents) | Jira-yhteys, eQMS, validoidut AI-agentit; painottuu ohjelmistokehityksen compliance-työhön (IEC 62304) | Lähin; 483-vastaukseen erikoistunutta toimintoa ei löytynyt ⚠ (tarkistettava) |
| [SoftComply](https://marketplace.atlassian.com/apps/1216218/softcomply-eqms-medtech-qms-starter-pack) | QMS-dokumentaatio Confluencessa | Täydentävä: me luemme heidän tuottamaansa dataa |
| [Quality Events for Jira](https://marketplace.atlassian.com/apps/3669831043/quality-events-for-jira), [Clearlane CAPA](https://marketplace.atlassian.com/vendors/96270503/clearlane-apps), [Medtech Compliance Tracker](https://marketplace.atlassian.com/apps/1646512322/medtech-compliance-tracker) | Poikkeama- ja CAPA-työnkulut | Täydentäviä: työnkulku, ei vastauksen kokoamista |
| AI-blogit ([dev.to-sarja](https://dev.to/ken_deng_ai/how-ai-transforms-fda-483-response-drafting-for-compounding-pharmacies-48he), [ISPE](https://ispe.org/pharmaceutical-engineering/ispeak/re-imagining-inspectionaudit-response-writing-generative-ai-genai)) | Yleinen AI-luonnostelu | Osoittaa kiinnostuksen; ei kontekstia yrityksen omasta datasta |

**Atlassian-appia, joka kokoaa 483-vastauksen yrityksen omasta Confluence- ja Jira-datasta, ei löytynyt.** Haku perustui Marketplace-listauksiin, eikä appien ominaisuuksia ole luettu tarkemmin.


### Uniikkiustarkistus (30.11. klo 20.20)

| Kuka | Mitä tekee | Ero meihin |
|---|---|---|
| [Auditforge](https://marketplace.atlassian.com/apps/2127001506/auditforge) (Atlasweave, Forge, 6/2026, 1 asennus) | AI-auditointikertomukset ISO 27001:lle (SOC 2, NIS2 ja DORA roadmapilla) Jira-tiketeistä, viitteet ja aukkolista; Claude suoraan, ei Rovoa | **Lähin kuvio.** Proaktiivinen kontrollikertomus, ei vastaus saatuihin havaintoihin; ei FDA:ta; ei bi-temporaalista SOP-versiota; ei Rovo/MCP/TWG. Vie NIS2/ISO-laajennuksen uutuusarvon |
| Rovo + ISO-auditoinnit ([Community-bot](https://community.atlassian.com/forums/Trust-Security-discussions/How-I-Built-a-Rovo-Bot-to-Check-ISO27001-amp-ISO27701-Compliance/td-p/3114165), [Team Europe 2025 -sessio](https://events.atlassian.com/teameurope/session/3225369/loh-services’-ai-journey-automating-iso-audits-with-rovo)) | Rovolla tarkistetaan ISO-vaatimustenmukaisuutta | Kuvio on tunnettu Atlassian-yhteisössä |
| [Redica Systems](https://redica.com/inspection-intelligence/) | AI-analyysi alan 483-havainnoista ja tarkastustrendeistä (ulkoinen data) | Eri asia: me käytämme yrityksen omaa sisäistä näyttöä |
| Isot eQMS-toimijat ([MasterControl](https://www.mastercontrol.com/uk/gxp-lifeline/ways-ai-revolutionizing-audit-management-life-sciences/), [Greenlight Guru](https://www.greenlight.guru/blog/fda-ai-inspections)) | AI auditointien hallintaan omissa järjestelmissään | Atlassianin ulkopuolella |

**Uusi kärki tarinaan:** FDA on 2026 antanut warning lettereitä tekoälyyn liiallisesta luottamisesta ([Morgan Lewis](https://www.morganlewis.com/fr/blogs/asprescribed/2026/04/fdas-warning-letter-suggests-growing-scrutiny-of-ai-overreliance), [The FDA Group](https://insider.thefdagroup.com/p/fda-warning-letter-breakdown-ai-agents), [RAPS](https://www.raps.org/resource/fda-warns-firm-for-inappropriate-use-of-ai-in-drug-manufacturing.html)). Siksi agentti ei päätä mitään: se näyttää lähteen jokaiselle väitteelle ja ihminen allekirjoittaa. "Jäljitettävä AI" on erottuva suunnitteluperiaate.

## 6. Codegeist-sopivuus

| Kriteeri (20 % kukin) | Arvio /5 | Perustelu |
|---|---|---|
| Impact | 5 | Määräaika ja varoituskirjeen uhka, selvä raha |
| Innovation | 4 | Ei vastaavaa Atlassian-appia |
| Tech | 5 | Aidosti context heavy: havainto → SOP-versio → poikkeamat → CAPA:t → omistajat |
| Design | 4 | Selkeä kulku: liitä → näyttökartta → luonnos → tehtävät |
| Presentation | 5 | Oikea julkinen warning letter ja laskuri |
| **Yhteensä** | **23/25** | Seuraavat: poikkeama + SOP-versio 20 (sulautettu tähän), finanssin sääntelymuutos 18 (varaidea) |

Tuomarit palkitsivat säänneltyjen alojen työn 2025: [Compliant Workflows for Jira, 3. sija Specialized Industries](https://www.atlassian.com/blog/developers/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition).

**Bonukset (tavoitteena kaikki neljä):**
- **Rovo:** `rovo:agent` ja uudelleenkäytettävät skillit/actionit: *pilko havainnot*, *voimassa ollut SOP-versio päivänä X*, *kokoa näyttö*, *luo sitoumustehtävät*.
- **MCP:** samat skillit tarjotaan Forgen MCP-palvelimena ulkoisille agenteille.
- **Teamwork Graph:** havainnot, sitoumukset ja näyttölinkit objekteina graafiin; omistajat ja suhteet luetaan sieltä.
- **Marketplace:** listauslähetys noin 15.12.; review-tiketin linkki riittää.

## 7. Ratkaisu ja context layer -kytkentä

| Vaihe | Mitä tapahtuu | ABB (pankin malli) |
|---|---|---|
| 1. Syöte | 483 tai warning letter liitetään Confluence-sivulle | 09 Document Knowledge |
| 2. Pilkkominen | Agentti erottelee havainnot ja luokittelee ne (SOP, CAPA, koulutus, dokumentaatio) | 07 Ontology |
| 3. Kontekstin kokoaminen | Kullekin havainnolle haetaan voimassa ollut SOP-versio, liittyvät poikkeamat ja CAPA:t, omistajat | 02 Retrieval & Assembly, 10 Lineage, 15 Freshness (bi-temporaalinen) |
| 4. Aukot | Mitä näyttöä puuttuu ja keneltä sitä pyydetään | 12 Evaluation |
| 5. Luonnos | Vastausluonnos, jossa jokainen väite linkittää lähteeseen | 12 Traceability |
| 6. Sitoumukset | Jira-tehtävät omistajalle ja määräpäivälle | 13 Actions & Write-back |
| Läpäisevä | Agentti toimii käyttäjän oikeuksin; ihminen hyväksyy ja allekirjoittaa | 16 Agent Identity, 11 Governance |

**Suunnittelusääntö:** ydin on yleinen *tarkastushavainto → näyttö → vastaus määräaikaan*. FDA on yksi vaihdettava sääntöpaketti. Myöhemmin Fimea, EU MDR, Finanssivalvonta, NIS2 ja ISO 27001.

## 8. Demo (alle 5 min, tekstit ilman puhetta)

1. Ongelma 30 s: laskuri 15 päivää, havaintolista ja hajallaan oleva data.
2. Liitetään oikea julkinen warning letter (esim. [CareFusion 4/2026](https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/carefusion-213-llc-722729-04302026) tai [Ava Inc 4/2026](https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/ava-inc-721180-04142026)) keksityn yrityksen Confluenceen.
3. Agentti pilkkoo havainnot ja näyttää näyttökartan.
4. "Mikä SOP-versio oli voimassa 12.3.?" Bi-temporaalinen kysymys on wow-hetki.
5. Vastausluonnos lähdeviittein, ja sitoumukset Jira-tehtäviksi.
6. Sama skill kutsutaan ulkoisesta agentista MCP:n kautta, ja objektit näkyvät Teamwork Graphissa.
7. Lopetus: "FDA tänään, NIS2-auditointi huomenna."

**Demodata:** keksitty yritys, jolla on 15–30 SOP-sivua versioineen, 20–40 poikkeama- ja CAPA-tikettiä ja 5–10 henkilöä. Havainnot tulevat oikeasta julkisesta kirjeestä.

## 9. Suomi- ja LinkedIn-tarina

- **Suomi:** suomalaiset lääke- ja terveysteknologiayritykset, jotka vievät Yhdysvaltoihin, kohtaavat FDA-tarkastuksia sellaisinaan. Kotimaiset vastineet ovat Fimea ja EU MDR. Muille aloille sama kuvio laajenee: Finanssivalvonta, NIS2 ja ISO 27001.
- **LinkedIn:** discovery-suppilo itse. "Seurasin rahaa julkisista lähteistä, karsin 21 ideaa yhteen ja rakensin context layerin päälle."

## 10. Riskit ja avoimet oletukset (portti 3)

| Oletus | Riski jos väärä | Näyttö nyt | Testi |
|---|---|---|---|
| Forge-app voi lukea ja kirjoittaa Teamwork Graphiin | TWG-bonus menetetään | Ei tarkistettu | Tekninen piikki |
| Forge-app voi tarjota MCP-palvelimen | MCP-bonus menetetään | Kilpailusäännöt viittaavat siihen | Tekninen piikki |
| Ketryxillä tai muulla ei ole jo 483-vastaustoimintoa Atlassianissa | Innovation-pisteet laskevat | Listaustaso | Lue Ketryxin ja SoftComplyn sivut |
| Alakuvaus on oikein ilman pharma-taustaa | Uskottavuus kärsii | FDA:n julkiset dokumentit | Perusta väitteet FDA:n ohjeisiin; yksi laatu- tai RA-ihminen kommentoi 15 min |
| Agentin luonnos ei ole oikeudellinen vastaus | Vastuu- ja luottamusongelma | Suunnitteluvalinta | Ihminen allekirjoittaa aina, ja jokainen väite linkittää lähteeseen |
| 15 työpäivän käytäntö ja muut luvut | Väärä fakta videolla | ⚠ | Tarkista FDA:n sivuilta |

## 11. Seuraavat askeleet

1. Tekninen piikki: Teamwork Graph ja MCP Forgesta (1–2 pv).
2. Kilpailijatarkistus: Ketryx ja SoftComply ominaisuustasolla.
3. ⚠-lukujen tarkistus lähteistä.
4. Demodatan suunnittelu: keksitty yritys ja yksi oikea warning letter.
5. Päätös viimeistään 7.12., rakennus 8.–18.12., Marketplace-lähetys noin 15.12., video ja lähetys 19.–21.12.

Liittyy: [ideaportfolio.md](ideaportfolio.md)

## 12. Portti 3: oletusten tarkistus (30.11. klo 20.40)

| Oletus | Tulos | Lähde |
|---|---|---|
| Forge-app voi tarjota MCP-palvelimen | **Kyllä.** `rovo:mcp`-moduuli tekee Forge-actioneista MCP-työkaluja Rovo Studiolle ja ulkoisille MCP-asiakkaille. Tila Preview. Rajat: yksi moduuli per app, enintään 50 actionia, ulkoinen käyttö pois oletuksena (admin sallii sivustokohtaisesti). 5.1.2027 alkaen vaaditaan `app.rovo`-metadata | [rovo-mcp](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/), [hello world](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/) |
| Forge-app voi kirjoittaa Teamwork Graphiin | **Kyllä, rajoituksin.** `graph:connector` + `@forge/teamwork-graph`. Objektityypit valitaan kiinteästä listasta (esim. `atlassian:document`); omia tyyppejä ei mainita. Kokonaan Atlassianin sisällä toimiva app on sallittu. **Säänneltyä terveys- tai finanssidataa ei saa tallentaa.** | [connector-moduuli](https://developer.atlassian.com/platform/forge/manifest-reference/modules/teamwork-graph-connector/), [build a connector](https://developer.atlassian.com/platform/forge/build-a-teamwork-graph-connector/) |
| Forge-app voi lukea Teamwork Graphia | **Kyllä, Preview.** Cypher-kyselyt kuratoituina tai tallennettuina (persisted); raaka Cypher ei ole uusille appeille. Käyttäjä- ja Jira-suhteet ovat mukana, Confluencea ei mainita. Puuttuvat scopet palauttavat tyhjän ilman virhettä | [querying ingested data](https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/), [ways to integrate](https://developer.atlassian.com/platform/teamwork-graph/ways-to-integrate/) |
| 15 työpäivän käytäntö | **Vahvistettu.** Käytäntö on vuodelta 2009. FDA:n uusi luonnosohje 6.3.2026 toistaa sen: vastaus 15 työpäivässä (pois lukien antopäivä ja liittovaltion pyhät) | [Federal Register 2009](https://www.govinfo.gov/content/pkg/FR-2009-08-11/html/E9-19107.htm), [King & Spalding 3/2026](https://www.kslaw.com/Insights/Articles/fda-issues-draft-guidance-on-responding-to-fda-form-483-observations-following-drug-inspections), [RAPS 3/2026](https://www.raps.org/news-and-articles/news-articles/2026/3/fda-drafts-guidance-on-best-practices-for-respondi) |

**Iso löytö: FDA julkaisi 6.3.2026 luonnosohjeen 483-vastauksista** ("Responding to FDA Form 483 Observations at the Conclusion of a Drug CGMP Inspection"). Se määrittelee vastauksen rakenteen:
- yksi kattava vastaus, jossa on sisällysluettelo ja FEI-numero
- tiivistelmä
- vastaukset havainto kerrallaan
- riskiarvio
- tutkintaraportti: juurisyy, CAPA-suunnitelma ja vaikuttavuuden arviointi
- johdon allekirjoitus

Soveltamisala on ihmis- ja eläinlääkkeiden valmistus (CDER, CBER, CVM) ja yhdistelmätuotteet; laitteet eivät ole mukana.

**Vaikutukset suunnitelmaan:**
1. Agentin vastauspohja otetaan suoraan FDA:n ohjeesta. Se ratkaisee domain-uskottavuuden ilman omaa pharma-taustaa.
2. Tarina on ajankohtainen, koska FDA kertoi vuonna 2026, millainen hyvä vastaus on, ja app tekee juuri sen.
3. Demo rajataan lääkevalmistukseen (pharma), ei laitteisiin.
4. Demodatassa ei saa olla potilas- tai terveystietoja, koska ne kuuluvat Teamwork Graphin kieltämään säänneltyyn dataan. Valmistuksen havainnot (SOP, CAPA, koulutus) eivät ole potilasdataa, mutta raja varmistetaan.
5. Teamwork Graph: havainnot ja sitoumukset kirjoitetaan valmiisiin objektityyppeihin (dokumentti tai työtehtävä). Confluence luetaan Forgen REST-rajapinnoilla, Teamwork Graphista luetaan ihmiset ja suhteet.
6. Preview-riski: sekä MCP että TWG-API ovat previewssä, joten breaking change on mahdollinen. Ilmoitusaika on kuukausi.
