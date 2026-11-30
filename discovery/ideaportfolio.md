# Codegeist 2026: ideaportfolio (kipukortit)

Louhittu 30.11.2026 julkisista lähteistä "seuraa rahaa" -menetelmällä. Rajaukset: Business Teams- tai Specialized Industries -kategoria, context heavy -ongelma, Forge/Rovo-stäkki ja kaikki neljä bonusta (Rovo, MCP, Teamwork Graph, Marketplace).

**Luotettavuus:** signaalit perustuvat hakutulosten otsikoihin ja URL-osoitteisiin. Yhtäkään sivua ei ole vielä avattu ja luettu. Ennen kuin lukua tai väitettä käytetään esityksessä, se tarkistetaan lähteestä (pankin sääntö, ⚠ = tarkistamatta).

## Menetelmä lyhyesti

- **Signaalitaso:** 1 = maksettu raha (Upwork, Freelancer, Marketplace-appit), 2 = budjetoitu raha (työpaikkailmoitukset), 3 = sakot ja riski (viranomaislöydökset), 4 = aika ja turhautuminen (jira.atlassian.com, Community, arvostelut).
- **Pisteet (0–100)** = mahdollisuus × 5 + stäkkisopivuus × 5 + bonussopivuus × 6.
  - Mahdollisuus = T + (T − Ty), jossa T on tärkeys 1–5 (rahasignaalin vahvuus) ja Ty on nykyratkaisujen tyydyttävyys 1–5. Asteikko on 2–9.
  - Stäkkisopivuus 1–5: onko tieto valmiiksi Confluencessa, Jirassa tai JSM:ssä.
  - Bonussopivuus 1–5: tavoittaako ratkaisu luontevasti kaikki neljä bonusta, myös Teamwork Graphiin kirjoittamisen.
- Kaikki pisteet ovat arvioitani, eivät mitattuja. Ne on tarkoitettu järjestämiseen, eivät todisteeksi.

## Kipukortit pisteiden mukaan

| # | Ala | Kat. | Kipu (job) | Rahasignaali ja lähde | Taso | Konteksti Atlassianissa | ABB | T/Ty | Stäkki | Bonus | Pisteet | Portti |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Medtech/pharma, laatu | Spec | Kun poikkeama syntyy, haluan nähdä tapahtumahetken SOP-version, aiemmat CAPA:t ja koulutustiedot, jotta juurisyy ja CAPA ovat oikein | CAPA on FDA:n warning letterien yleisimpiä havaintoja ([ECA](https://www.gmp-compliance.org/gmp-news/capa-among-the-most-frequent-gmp-deviations-cited-in-fda-warning-letters)); dokumenttivirheet warning lettereissä ([Stacker](https://stacker.com/stories/health/paperwork-problem-how-many-fda-warning-letters-actually-cite-document-failures)); Upwork-palvelut SOP/CAPA ISO 13485 ([esim.](https://www.upwork.com/services/product/writing-translation-professional-iso-13485-qms-standard-operating-procedure-sop-2040864524675210262)) | 1+3 | Poikkeamat JSM/Jira, SOP:t Confluence, ihmiset TWG; QMS Confluencessa on todellinen käytäntö ([SoftComply](https://marketplace.atlassian.com/apps/1216218/softcomply-eqms-medtech-qms-starter-pack), [Eficode](https://www.eficode.com/blog/how-atlassian-tools-are-helping-medical-device-organizations-with-their-qms), [Amiko](https://community.atlassian.com/forums/discussion/3157453/how-to-build-a-fully-digital-and-audit-ready-qms-in-confluence-cloud-amikos-story)) | 02, 07, 10, 15 | 5/2 | 5 | 5 | **95** | Läpi |
| 2 | Medtech, valitukset | Spec | Kun asiakasvalitus tulee, haluan tietää onko se raportoitava (MDR/vigilance), jotta määräaika ei ylity | Medtech-valitusten hallinta Jirassa on Community-kysymys ([linkki](https://community.atlassian.com/t5/Jira-questions/Does-anyone-use-JIRA-for-medical-device-Complaint-Management/qaq-p/1274909)); FDA:n laitetarkastukset 2025 ([Hogan Lovells](https://www.hoganlovells.com/en/publications/fda-medical-device-inspections-in-2025)) | 3+4 | Valitukset JSM, riskitiedosto ja suunnitteluhistoria Confluence, samankaltaiset valitukset Jira | 02, 07, 15, 13 | 5/2 | 5 | 5 | **95** | Läpi |
| 3 | Medtech/pharma, tarkastus | Spec | Kun saan FDA 483 -havainnot, haluan koota näytön ja vastauksen 15 työpäivässä, jotta vastaus ei ole riittämätön | Riittämättömät 483-vastaukset ([RAPS](https://www.raps.org/resource/why-fda-finds-form-483-responses-inadequate.html)); pharma kamppailee samojen 483-havaintojen kanssa ([PharmTech](https://www.pharmtech.com/view/new-year-same-challenges-pharma-s-ongoing-struggle-with-fda-483s)) | 3 | Näyttö Confluence/Jira, vastuuhenkilöt TWG | 02, 10, 12 | 5/2 | 4 | 5 | **90** | Läpi |
| 4 | Fintech, AML/BSA | Spec | Kun auditointi lähestyy, haluan näyttää että politiikat, kontrollit ja näyttö vastaavat toisiaan, jotta löydöksiä ei tule | Toistuvia Upwork-toimeksiantoja: [NACHA & AML/BSA Audit](https://www.upwork.com/freelance-jobs/apply/NACHA-and-AML-BSA-Audit-for-Fintech_~022092265378252920164/), [AML Audit](https://www.upwork.com/freelance-jobs/apply/AML-Audit_~021987913773786684714), [BSA Compliance Coordinator](https://www.upwork.com/freelance-jobs/apply/BSA-Compliance-Coordinator-Contract-Fintech-Card-Deposit-Program_~022066697596352600993), [Fractional MLRO](https://www.upwork.com/freelance-jobs/apply/Fractional-MLRO-Bridging-Finance-Sharia-Compliant-Property-Lending_~022071925787432901807/); compliance-kulut ([LexisNexis](https://risk.lexisnexis.com/about-us/press-room/press-release/20230926-global-financial-crime-compliance-costs)) | 1+3 | Politiikat Confluence, kontrollit ja näyttö Jira | 07, 10, 11, 15 | 5/2 | 3 | 5 | **85** | Läpi |
| 5 | Finanssi, sääntelymuutos | Spec | Kun säädös tai valvojan ohje muuttuu, haluan tietää mitkä menettelyohjeet, kontrollit ja omistajat muuttuvat, jotta ohjeet eivät vanhene | FINRA:n kuukausittaiset kurinpitotoimet, joissa on toistuvasti valvontamenettelyjen puutteita ([FINRA 11/2026](https://www.finra.org/sites/default/files/2026-11/disciplinary-actions-november-2026.pdf), [MoFo: 1 M$ sakko](https://www.mofo.com/pdf/resources/insights/251008-automated-system-monitoring-failures-lead-to-1-million-finra-fine)) | 3 | Menettelyohjeet Confluence, kontrollit Jira, omistajat TWG | 07, 10, 15 | 5/2 | 3 | 5 | **85** | Läpi |
| 6 | HR, politiikat | Bus | Kun työntekijä kysyy, haluan antaa hänen sijaintiinsa ja rooliinsa voimassa olevan politiikan, jotta vastaus on oikein | Upwork: [monen osavaltion käsikirja-auditointi](https://www.upwork.com/freelance-jobs/apply/Senior-Consultant-Multi-State-California-Handbook-and-Policy-Audit-Rebuild_~022070143524400107471/), [policy handbook](https://www.upwork.com/freelance-jobs/apply/Employee-policy-handbook_~022079470530287146702/); JSM HR -ratkaisu ([Atlassian](https://www.atlassian.com/software/jira/service-management/hr)) | 1 | JSM HR, Confluence-politiikat, kysyjän tiedot TWG | 02, 15, 16 | 4/3 | 5 | 5 | **80** | Läpi |
| 7 | HR, palvelukeskus | Bus | Kun tier 1 -HR vastaa toistuviin kysymyksiin, haluan vastaukset ajan tasalla olevasta lähteestä | Budjetoituja rooleja: [HR Call Center Specialist](https://www.dice.com/job-detail/acb1584b-f08c-4bb2-af86-df619d1219f3), [Knowledge Manager, HRSD](https://www.dice.com/job-detail/1081bb0c-b17f-463f-bac4-33e9b218cfd1), [HR Service Desk Support](https://www.dice.com/job-detail/abf06f77-6acd-4e04-aeb6-05b03b88b0d1) | 2 | JSM HR + Confluence, mutta kilpailija ServiceNow HRSD | 02, 09, 15 | 4/3 | 4 | 5 | **75** | Läpi (yhdistä #6:een) |
| 8 | Sisältöhallinta, kaikki funktiot | Bus | Haluan että vanhentuneet sivut löytyvät ja omistaja tarkistaa ne, jotta agentit eivät vastaa vanhasta tiedosta | Pitkäikäiset feature requestit: [CONFCLOUD-1675](https://jira.atlassian.com/browse/CONFCLOUD-1675), [CONFSERVER-36268](https://jira.atlassian.com/browse/CONFSERVER-36268); monta Community-ketjua ([esim.](https://community.atlassian.com/forums/Confluence-questions/Automated-stale-page-review-workflow-for-Confluence/qaq-p/3204360)) | 4 | Confluence + TWG-omistajat | 10, 12, 15 | 3/2 | 5 | 5 | **75** | Läpi (horisontaalinen, ei oma kategoria) |
| 9 | Myynti, tietoturvakyselyt | Bus | Kun asiakas lähettää tietoturvakyselyn tai RFP:n, haluan vastaukset ajantasaisista lähteistä, jotta kauppa ei viivästy | [Upwork RFP writer](https://www.upwork.com/freelance-jobs/apply/RFP-Proposal-Writer-for-Security-Services_~022097694715744691805/), [Upguard](https://www.upguard.com/blog/stop-chasing-your-team-for-security-questionnaire-answers) | 1 | Tietoturvadokumentit Confluence, kontrollit Jira | 02, 09, 15 | 4/3 | 4 | 5 | **75** | Ruuhkainen (Loopio, Responsive, Secureframe) |
| 10 | Legal/tietosuoja, DSAR | Bus | Kun työntekijä tekee tietopyynnön, haluan löytää hänen tietonsa Jirasta, Confluencesta ja JSM:stä määräajassa | Työntekijöiden DSAR-kulut kasvavat ([ITPro](https://www.itpro.com/general-data-protection-regulation-gdpr/33735/businesses-warned-of-soaring-cost-of-employee-subject)), DSAR:n keskihinta ([Statista](https://www.statista.com/statistics/1177135/average-cost-of-a-data-subject-access-request-uk), [EY](https://assets.ey.com/content/dam/ey-sites/ey-com/en_gl/topics/emeia-financial-services/ey-data-subject-access-requests-report.pdf?download)) | 3 | Henkilön sisältö koko Atlassianissa, TWG henkilöyhteydet | 09, 11, 16 | 4/2 | 4 | 4 | **74** | Läpi (yllättäjä) |
| 11 | Valmistus, dokumenttihallinta | Spec | Haluan dokumenttirekisterin, joka on auditointivalmis | [Upwork: ISO 9001 -dokumenttirekisterit](https://www.upwork.com/services/product/admin-customer-support-audited-and-organized-iso-9001-qms-document-control-registers-2074205793386758386), [Document Control Coordinator](https://www.dice.com/job-detail/04e2492d-2d0c-449e-a48a-0342171007bb) | 1+2 | Confluence | 10, 15 | 4/3 | 5 | 4 | **74** | Läpi (osa #1:tä) |
| 12 | Autoteollisuus, 8D | Spec | Kun asiakasreklamaatio tulee, haluan aiemmat 8D:t, PPAP:n ja asiakaskohtaiset vaatimukset käsillä | Asiakaskohtaiset vaatimusmanuaalit ([Forvia](https://forvia.com/sites/default/files/2024-02/faurecia_supplier_requirements_manual_0.pdf), [Adient](https://www.adient.com/wp-content/uploads/2021/11/Global-Supplier-Standards-Manual-Quality-1-1.pdf)), IATF-valitusjärjestelmä ([NSF](https://www.nsf.org/knowledge-library/iaob-new-complaint-management-system-overview)) | 3 | Osittain: data usein PLM/QMS-järjestelmissä | 02, 07, 14 | 4/2 | 3 | 4 | **69** | Reunalla |
| 13 | Talous, sulkeminen ja SOX | Bus | Kun kuukausi suljetaan, haluan kontrollikuvaukset, näytön ja poikkeamat yhteen | Upwork: [Controller](https://www.upwork.com/freelance-jobs/apply/Controller_~022097823282375535437/), [Controller multi-client](https://www.upwork.com/freelance-jobs/apply/Controller-Part-Time-Monthly-Review-Multi-Client_~022083181179630892691/) | 1 | Sulkemistehtävät Jira, kontrollit Confluence | 10, 12 | 4/3 | 4 | 4 | **69** | Reunalla |
| 14 | Tuki, ticketin hinta | Bus | Haluan vastata nopeammin oikealla KB-artikkelilla | [Benchmarkit](https://www.eesel.ai/blog/cost-per-ticket-benchmarks), [HDI](https://www.thinkhdi.com/library/supportworld/2021/understanding-cost-per-ticket) | 4 | JSM + Confluence | 02, 09 | 4/4 | 5 | 4 | **69** | Ruuhkainen (Rovo JSM:ssä) |
| 15 | HR, perehdytys | Bus | Uusi työntekijä tarvitsee ihmiset, projektit ja dokumentit nopeasti | [SHRM](https://www.shrm.org/ResourcesAndTools/hr-topics/talent-acquisition/Pages/Employers-New-Hires-Poor-Onboarding.aspx), [Randstad](https://www.randstad.com/workforce-insights/workforce-management/true-cost-poor-onboarding-unveiling-hidden-expenses/) | 4 | TWG on vahvimmillaan | 05, 07 | 3/3 | 5 | 5 | **70** | Reunalla (Rovo kattaa osin) |
| 16 | Legal, sopimusvuoto | Bus | Haluan seurata sopimusvelvoitteita ja uusintoja | 5–11 % ⚠ ([Icertis/WorldCC](https://www.icertis.com/company/news/the-silent-revenue-siphon-businesses-are-forfeiting-more-than-5-of-contract-value-says-world-commerce-contracting-study/), [Digital Journal](https://www.digitaljournal.com/business/contracts-signed-value-lost-how-businesses-are-leaking-11-of-spend/article)) | 3 | Heikosti, data on CLM:ssä | 13, 17 | 5/3 | 2 | 3 | **63** | Reunalla |
| 17 | Valmistus, SOP-kirjoitus | Spec | Haluan operaattoreille selkeät työohjeet | [Upwork-palvelut](https://www.upwork.com/services/product/writing-translation-a-clear-sop-or-work-instruction-for-your-manufacturing-process-2115598915371254058) | 1 | Confluence | 04 | 3/3 | 4 | 3 | **53** | Pois (sisällöntuotantoa, ei kontekstia) |
| 18 | Markkinointi, brändi- ja compliance-tarkastus | Bus | Haluan tarkistaa sisällön ohjeita vasten ennen julkaisua | Heikko: ei maksettuja toimeksiantoja löytynyt ([SlideShare](https://de.slideshare.net/DavidRogelberg/10-experts-on-marketing-compliance-mastering-the-review-and-approval-process)) | 4 | Confluence-ohjeet, Jira-työnkulku | 03, 04 | 3/3 | 3 | 3 | **48** | Pois (heikko signaali) |
| 19 | Myynti, ei-myyntiaika | Bus | – | [Salesforce](https://www.salesforce.com/news/stories/sales-ai-statistics-2024/) | 2 | Ei, data on CRM:ssä | – | – | 1 | – | – | Pois |
| 20 | Terveydenhuolto, ennakkoluvat | Spec | – | [CAQH](https://www.ajmc.com/view/caqh-index-finds-20-billion-in-cost-savings-opportunities) | 3 | Ei, data on EHR:ssä | – | – | 1 | – | – | Pois |
| 21 | Autoteollisuus, takuu | Spec | – | [Warranty Week](https://www.warrantyweek.com/archive/ww20260604.html) | 3 | Ei | – | – | 1 | – | – | Pois |

## Havainnot

1. **Kärki on yksi klusteri:** kortit 1, 2, 3 ja 11 ovat saman medtech- ja pharma-laatutiimin töitä. Niistä saa yhden appin, jossa on kolme uudelleenkäytettävää Rovo-skilliä (poikkeama, valitus, 483-vastaus). Atlassianin päällä ajetaan jo oikeasti QMS:ää, ja Marketplacessa on maksavia asiakkaita (SoftComply), joten ostajat ovat olemassa.
2. **Toinen klusteri on finanssin compliance** (kortit 4 ja 5). Rahasignaali on vahva, mutta ydindata on usein Atlassianin ulkopuolella, joten demo vaatii enemmän keksittyä dataa.
3. **Business Teams -vaihtoehto on HR-politiikka** (kortit 6 ja 7). Se on helpoin rakentaa ja demota, mutta kilpailijoita on enemmän.
4. **Yllättäjä on työntekijän DSAR** (kortti 10). Siinä on selkeä määräaika ja rahasignaali, ja data on valmiiksi Atlassianissa. Kilpailua en löytänyt, mutta en myöskään etsinyt.
5. **Aukot:** Upwork-hakuni olivat yleisiä. Myynnin ja markkinoinnin signaalit jäivät heikoiksi. Työpaikkailmoituksia hain vain HR:stä ja dokumenttihallinnasta.

## Seuraavat askeleet

1. Avaa ja lue kärkiklusterin lähteet ja tarkista luvut (⚠).
2. Lue SoftComplyn ja muiden QMS-appien arvostelut. Mitä niistä puuttuu? Onko niissä jo AI:ta?
3. Tee 2–3 Mom Test -keskustelua laatu- tai RA-ihmisten kanssa, tai Community-kysely.
4. Tekninen piikki: Teamwork Graphin luku ja kirjoitus Forgesta.

## Lisäkulmat (lisätty 30.11. illalla, ei vielä ajettu)

| Kulma | Mitä kertoo | Esimerkkilähde |
|---|---|---|
| Sijoittajien raha | Mihin ongelmiin rahoitusta menee nyt; samalla kilpailijakartta | [Ketryx 39 M$ B, life sciences AI compliance](https://www.rdworldonline.com/ketryx-raises-39-million-in-series-b-funding-to-expand-ai-compliance-tools-for-life-sciences/), [Complyance 20 M$ A, GRC](https://pulse2.com/complyance-20-million-series-a-funding/amp/), [Comp AI 34 M$ A](https://dealroom.co/news/151545-comp-ai-raises-34m-series-a-to-automate-security-and-compliance/), [Complir 11 M$](https://tech.eu/2026/09/16/copenhagens-complir-raises-11m-to-tackle-product-compliance-bottlenecks/) |
| Pörssiyhtiöiden raportit | 10-K:n riskitekijät ja tulospuhelut kertovat, mikä on kallista isoille yrityksille | [Autobound](https://www.autobound.ai/blog/how-to-use-10-k-reports-to-find-pain-points), [Pointer Strategy](https://pointerstrategy.com/blog/signal-earnings-call-10k) |
| Sääntelyn määräajat | Kiinteä määräaika luo maksettua kiirettä (esim. EU AI Act, DORA, NIS2, EU MDR) | ei haettu, päivämäärät tarkistettava |
| Konsulttien palvelukatalogit | Paketoitu konsulttipalvelu = tuotteistettava kipu | [Atlassian Partner Directory](https://partnerdirectory.atlassian.com/fi?page=33), [konsultit säännellyillä aloilla](https://community.atlassian.com/forums/App-Central-articles/Beyond-Configuration-How-Consultants-Empower-Regulated/ba-p/3036111), UK G-Cloud -palvelulistaukset |
| Pohjamarkkinat | Maksetut Excel- ja Notion-pohjat = käsin tehty prosessi | [Etsy-taulukoista 250 k$](https://www.sidehustlenation.com/selling-spreadsheets-on-etsy/) |
| Julkiset hankinnat | Mitä julkinen sektori ostaa (Hilma, TED) | ei haettu |
| Ammattilaisyhteisöt | Reddit/HN-alayhteisöt, esim. laatu, RA, HR, kirjanpito | [BigIdeasDB: 250 k valitusta](https://www.producthunt.com/p/bigideasdb/i-scraped-250-000-reddit-g2-app-store-and-upwork-complaints-to-find-validated-saas-opportunities) |
| Päällekkäisyyden välttäminen | Aiemmat Codegeist-voittajat ja Atlassianin oma roadmap | [Codegeist 2025 -voittajat](https://www.atlassian.com/blog/developers/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition) |

## Suppilointi: 8 ideasta yhteen (ehdotus 30.11.)

Periaate: halvin pudotus ensin. Jokainen portti on halvempi kuin seuraava, ja jokainen pudottaa ideoita eikä vain järjestä niitä.

| Portti | Menetelmä | Kysymys | Aika | Pvm |
|---|---|---|---|---|
| 1 Kill-kriteerit | Pöytätutkimus: Marketplace-kilpailijat, Atlassianin oma roadmap ja Rovo, aiemmat Codegeist-voittajat, sijoittajien raha | Onko tämä jo tehty, tulossa tai voitettu? Voiko demodatan uskottavasti tehdä alle päivässä? | 30 min/idea | 1.12. |
| 2 Codegeist-pisteytys | Painotettu matriisi kilpailun omilla kriteereillä (impact, innovation, tech, design, presentation, kukin 20 %), bonussopivuus tasapelin ratkaisijana | Voittaako tämä tuomarit? Jäljelle 3 | 2 h | 2.12. |
| 3 Assumption mapping | Strategyzer/Bland: halukkuus-, toteutettavuus- ja kannattavuusoletukset tärkeys × näyttö -kenttään | Mikä oletus kaataa idean, jos se on väärä? | 1 h/idea | 3.12. |
| 4 Riskialttiimman oletuksen testi | Tekninen piikki (esim. Teamwork Graph -kirjoitus Forgesta) ja 2–3 keskustelua tai Community-kysely | Kestääkö riskialttein oletus? | 2–3 pv | 4.–6.12. |
| Päätös | | 1 idea ja 1 varaidea | | 7.12. |

### Alustavat riskit porttiin 1 (tarkistettava)

- Medtech-laatu: Ketryx (rahoitettu, mahdollinen Jira-integraatio) ja SoftComply Marketplacessa. Kysymys: puuttuuko niiltä agentti- ja kontekstikerros?
- HR-politiikka: Rovo ja JSM:n virtuaaliagentti voivat jo kattaa perustapauksen.
- Vanhentunut sisältö: Atlassianin omat sisällönhallinnan ominaisuudet voivat kattaa tämän.
- Finanssin compliance: demodatan uskottavuus, koska ydindata on Atlassianin ulkopuolella.
- Työntekijän DSAR: tietosuoja- ja käyttöoikeuskysymykset Forgen sisällä.

Lähteet: [Strategyzer: assumptions mapping](https://strategyzer.com/library/how-assumptions-mapping-can-focus-your-teams-on-running-experiments-that-matter), [Product Talk: assumption testing](https://www.producttalk.org/ch-10-testing-assumptions.md), [Highline Beta: killing ideas](https://www.highlinebeta.com/blog/the-science-of-killing-ideas-before-they-kill-your-momentum), [Assumption Prioritization Canvas](https://www.productcompass.pm/p/assumption-prioritization-canvas)

## Portti 1: tulokset (ajettu 30.11. klo 20)

| # | Idea | Löydökset | Demodata | Tulos |
|---|---|---|---|---|
| 3 | FDA 483 -vastaus ja näytön kokoaminen | Atlassian-appia ei löytynyt; vain yleisiä AI-blogeja ([dev.to-sarja](https://dev.to/ken_deng_ai/how-ai-transforms-fda-483-response-drafting-for-compounding-pharmacies-48he)) ja kiinnostusta ([ISPE](https://ispe.org/pharmaceutical-engineering/ispeak/re-imagining-inspectionaudit-response-writing-generative-ai-genai)) | Hyvä: warning letterit ovat julkisia ([esim.](https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/carefusion-213-llc-722729-04302026)) | **Jatkoon** (erottuvin) |
| 1 | Poikkeama + tapahtumahetken SOP-versio | Ruuhkainen työnkulkupuolella: [Ketryx Jira-app](https://marketplace.atlassian.com/apps/1228398/ketryx-connector-for-jira) + [Ketryx AI agents](https://www.ketryx.com/blog/ketryx-ai-agents), [Quality Events for Jira](https://marketplace.atlassian.com/apps/3669831043/quality-events-for-jira), [Clearlane CAPA](https://marketplace.atlassian.com/vendors/96270503/clearlane-apps), SoftComply. Ketryx painottuu ohjelmistokehitykseen (IEC 62304). Erottuvuus vain ajallisessa kontekstissa (mikä oli voimassa silloin) | Kohtalainen | **Jatkoon ehdollisesti** |
| 4+5 | Finanssin sääntelymuutos ja auditointivalmius (yhdistetty) | GRC-appeja on ([tinyGRC](https://marketplace.atlassian.com/apps/1218785/tinygrc-compliance-management), [integrated GRC](https://marketplace.atlassian.com/apps/1237968/integrated-governance-risk-and-compliance-management-system)), mutta AI-vaikutusanalyysia ei löytynyt Atlassianista; ala investoi siihen ([Wolters Kluwer](https://www.wolterskluwer.com/en/expert-insights/start-smart-with-ai-why-regulatory-change-automation-is-the-most-sensible-first-step-for-banks)). 2025 voittaja [Compliant Workflows for Jira](https://www.atlassian.com/blog/developers/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition) on lähellä mutta eri asia (työnkulun guardrailit) | Kohtalainen: FINRA:n kurinpitopäätökset julkisia | **Jatkoon** |
| 2 | Medtech-valituksen raportoitavuus | Suora kilpailija [SaMD Complaint Risk Assessment](https://marketplace.atlassian.com/apps/2529751197/samd-complaint-risk-assessment) + Ketryx | – | **Pudotettu** |
| 6 | HR-politiikka kysyjän mukaan | [Frank. voitti Business Teams 1. sijan 2025](https://www.atlassian.com/blog/developers/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition) (HR-tieto, oikeustietoiset Rovo-vastaukset); [Rovo Service GA](https://community.atlassian.com/forums/JSM-News-Discussions-articles/Rovo-Service-is-now-GA/ba-p/3214779) | – | **Pudotettu** |
| 8 | Vanhentunut sisältö | Useita appeja: [FreshPage](https://marketplace.atlassian.com/apps/1059183334/freshpage-trusted-knowledge-for-confluence), [Stale Content Auditor](https://marketplace.atlassian.com/apps/1040161133/stale-content-auditor-for-confluence), [Stagbane](https://marketplace.atlassian.com/apps/1110488446/stagbane-page-health-auditor-for-confluence) | – | **Pudotettu** |
| 10 | Työntekijän DSAR | GDPR-appeja on ([Data Protection Toolkit](https://marketplace.atlassian.com/apps/1219041/data-protection-toolkit-gdpr-pii-dlp-for-confluence), [GDPR for Jira](https://marketplace.atlassian.com/apps/1218962/gdpr-dsgvo-and-security-for-jira)) | – | **Pudotettu** |

Havainto: kaikki kolme jatkoon päässyttä ovat säänneltyjen alojen compliance-ongelmia. Compliant Workflows for Jiran 3. sija vuonna 2025 viittaa siihen, että tuomarit arvostavat tätä aluetta.

## Portti 2: Codegeist-pisteytys (ajettu 30.11. klo 20)

Asteikko 1–5 per kriteeri, kukin 20 % (kilpailun omat kriteerit). Bonussopivuus ratkaisee tasapelit. Pisteet ovat arvioitani.

| Kriteeri | A: FDA 483 -vastaus | B: Finanssin sääntelymuutos | C: Poikkeama + SOP-versio |
|---|---|---|---|
| Impact | 5: 15 työpäivän määräaika, warning letterin uhka | 4: sakot, mutta hitaampi kipu | 4: CAPA on yleisin löydös |
| Innovation | 4: ei Atlassian-appia | 4: ei AI-vaikutusanalyysia Atlassianissa | 3: ruuhkainen (Ketryx, Quality Events, Clearlane) |
| Tech | 5: havainto → SOP:t, CAPA:t, koulutukset, poikkeamat; TWG-objektit (havainto, sitoumus) | 4: säädösteksti tulee ulkoa | 5: bi-temporaalinen konteksti (ABB-15) |
| Design | 4: liitä 483 → näyttökartta → vastausluonnos → sitoumukset Jira-tehtäviksi | 3: vaikutusmatriisi on vähemmän visuaalinen | 4: aikajana "mikä oli voimassa silloin" |
| Presentation | 5: oikea julkinen warning letter ja kello käy | 3: abstrakti ja kuiva | 4: selkeä tarina |
| **Yhteensä /25** | **23 (92)** | **18 (72)** | **20 (80)** |
| Bonukset | 4/4 | 4/4 | 4/4 |

**Tulos:** A johtaa. C sopii A:n sisään uudelleenkäytettäväksi Rovo-skilliksi ("mikä SOP-versio oli voimassa päivänä X"), mikä vahvistaa Rovo-bonusta ja poistaa C:n kilpailuongelman. B on varaidea.

**Riskit porttiin 3:** domain-uskottavuus (pharma/RA-osaaminen), vastausluonnoksen vastuu (ihminen allekirjoittaa aina), Teamwork Graphiin kirjoittaminen Forgesta.
