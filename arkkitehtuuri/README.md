# Fifteen Days: arkkitehtuuri

Kuvat (englanniksi) on piirretty arkkitehtuurikuvapankin generaattorilla (`../../arkkitehtuurikuvat/01-context-layer/tools/build_diagrams.py`), joten ne vertautuvat pankin ABB:hen ja toimittajien SBB:ihin laatikko laatikolta. Pankkia ei muokata: `build.py` kääntää pankin suomenkieliset kehystekstit ja lisää Atlassian-sinisen tyylin.

**Päivitys:** muokkaa `spec.py` ja aja `python build.py`. Kuvat kirjoitetaan kansioon `kuvat/`. Vanhat suomenkieliset versiot ovat kansiossa `kuvat/_fi/`.

| Kuva | Mitä näyttää |
|---|---|
| `kuvat/atlassian-overview.svg` | **Pääkuva:** mitkä Atlassian-tuotteet ja Forge-moduulit ovat käytössä ja miten ne kytkeytyvät (sininen = Atlassian, koralli = oma koodi, harmaa katkoviiva = valinnainen) |
| `kuvat/sbb-atlassian.svg` | Jokainen context layerin palikka Atlassian-tuotteeksi tai -moduuliksi tiloineen (GA, Preview, oma koodi) |
| `kuvat/abb-fifteen-days.svg` | Mitkä 17 palikasta ratkaisu tarvitsee (ydin, tuki, valinnainen, läpäisevä, ei käytössä), toimittajaneutraali |
| `kuvat/path-workbench.svg` | Pyyntöpolku: QA lead liittää 483:n Workbenchiin, Rovo-agentti kokoaa näytön, ihminen hyväksyy, tehtävät Jiraan (15 vaihetta) |
| `kuvat/path-mcp.svg` | Pyyntöpolku: ulkoinen agentti kutsuu samaa `sopVersionAt`-actionia rovo:mcp:n kautta |
| `kuvat/c2-fifteen-days.svg` | C4 taso 2: containerit ja kutsut; TWG-connector harmaana valinnaisena |
| `kuvat/data-model.svg` | Käsitteet ja suhteet; bi-temporaalinen SOP-versio ja hakusääntö |

**Tilat** on tarkistettu 30.11.2026 developer.atlassian.comista (`rovo:mcp` Preview, Teamwork Graph API Preview). Ne tarkistetaan uudelleen teknisessä piikissä 1.–3.12.

**Avoimet kohdat, jotka piikki ratkaisee:**
- Rovo-agentin, actionien ja Custom UI:n GA-tila (kuvassa "Documented, status to verify").
- Teamwork Graph mukaan vai pois (harmaa katkoviiva).
- LLM-kutsu havaintojen pilkkomiseen: Rovo-agentti vai Forge LLM.
