# Sorting Hat – research notes

Fan-made Hogwarts house quiz (Hebrew + English). Facts below come from the books, J.K. Rowling's Wizarding World writing, academic papers and fan analyses. Each claim cites its source; anything not verified is marked **(unverified)**.

---

## 1. The four houses

| | Gryffindor | Hufflepuff | Ravenclaw | Slytherin |
|---|---|---|---|---|
| Founder | Godric Gryffindor | Helga Hufflepuff | Rowena Ravenclaw | Salazar Slytherin |
| Core values (Wikipedia summary of canon) | courage, nerve, chivalry; "daring" | hard work, patience, justice, loyalty | intelligence, learning, wisdom, wit | ambition, cunning, leadership, resourcefulness |
| Colours | scarlet/red and gold | yellow and black | blue and bronze (books); blue and silver in films | green and silver |
| Animal | lion | badger | eagle (books), raven (films) | serpent |
| Element (Rowling) | fire | earth | air | water |
| Ghost | Nearly Headless Nick | The Fat Friar | The Grey Lady (Helena Ravenclaw) | The Bloody Baron |
| Head of house (Harry's era) | Minerva McGonagall | Pomona Sprout | Filius Flitwick | Severus Snape, later Horace Slughorn |
| Common room | Gryffindor Tower, behind the portrait of the Fat Lady, needs a password | near the kitchens, below ground; tap a barrel in the rhythm "Helga Hufflepuff" | Ravenclaw Tower; the eagle knocker asks a riddle | in the dungeons, under the lake; a password opens a stone wall |
| Notable members | Harry, Hermione, Ron, Dumbledore, Neville, McGonagall | Cedric Diggory, Newt Scamander, Nymphadora Tonks, Pomona Sprout | Luna Lovegood, Cho Chang, Filius Flitwick, Gilderoy Lockhart | Severus Snape, Draco Malfoy, Merlin, Horace Slughorn, Regulus Black |

Sources: [Wikipedia – Hogwarts](https://en.wikipedia.org/wiki/Hogwarts) (values, colours, animals, elements, heads, common-room entrances); [Hebrew Wikipedia – הוגוורטס](https://he.wikipedia.org/wiki/הוגוורטס) (ghosts, heads); [HP Lexicon](https://www.hp-lexicon.org/). Ghosts, common-room details and notable members also come from book canon (PS, CoS, DH).

### What the Sorting Hat songs say (short phrases only)
- **Philosopher's Stone (ch. 7):** Gryffindor – "the brave at heart", "daring, nerve and chivalry". Hufflepuff – "just and loyal", "patient", "unafraid of toil". Ravenclaw – "a ready mind", "wit and learning". Slytherin – "cunning folk use any means to achieve their ends", and "you'll make your real friends".
- **Goblet of Fire (ch. 12):** the four founders, each preferring one kind of student: Gryffindor the bravest, Ravenclaw the cleverest, Hufflepuff hard workers, Slytherin "those of great ambition" ([cjvlang analysis of the song](https://www.cjvlang.com/Hpotter/unicode/hatsong4.html)). Hufflepuff takes "the rest" and teaches them all.
- **Order of the Phoenix (ch. 11):** the Hat tells how the founders split. Slytherin wanted pure ancestry, Ravenclaw intelligence, Gryffindor brave deeds; Hufflepuff would "teach the lot, and treat them just the same". The Hat warns the school to unite. Use this as the theme of a unifying message on the result screen.

### Nuances worth building into the quiz
- **Choice matters.** Harry asks not to be in Slytherin and the Hat agrees (PS ch. 7). Dumbledore: "It is our choices, Harry, that show what we truly are, far more than our abilities" (CoS ch. 18). In the DH epilogue Harry tells Albus Severus that the Hat takes your choice into account. **Design idea:** a final optional "Which house do you hope for?" question that only breaks a near-tie. That follows canon, and it is also what the research says drives the house–personality link (section 3).
- **Hatstall.** In Rowling's essay, a Sorting longer than five minutes is a "Hatstall" and happens about once every fifty years. McGonagall (Gryffindor vs Ravenclaw, about 5½ min) and Pettigrew (Gryffindor vs Slytherin) were Hatstalls; Hermione nearly was (about 4 min, Ravenclaw vs Gryffindor). Neville asked for Hufflepuff and the Hat overruled him. ([Wizarding World – Hatstall](https://www.harrypotter.com/writing-by-jk-rowling/hatstall)). **Design idea:** a special "Hatstall" result when the top two houses are within a few percent.
- **Hufflepuff isn't the leftovers.** Its values are fairness, loyalty, patience, hard work and inclusiveness. Rowling, 2012 live chat: Hufflepuffs stayed to fight in the Battle of Hogwarts and didn't want to show off; she said it was in some ways her favourite house ([Fandom article](https://www.fandom.com/articles/hufflepuff-house-pride); [MuggleNet](https://mugglenet.com/resources/hufflepuff-debunking-the-misconceptions/)). Their courage is quieter than Gryffindor's.
- **Slytherin isn't evil.** Its strengths are ambition, resourcefulness, determination, leadership, self-preservation and a strong sense of who belongs to "your people". Merlin was a Slytherin. Write Slytherin answers that are attractive, not villainous; otherwise nobody picks them honestly.
- **Gryffindor's shadow** is recklessness and showing off. **Ravenclaw's shadow** is detachment and valuing being right over being kind. **Hufflepuff's shadow** is conformity and conflict-avoidance. **Slytherin's shadow** is ruthlessness and exclusivity. Good questions set shadow against strength across houses.

---

## 2. The official Pottermore / Wizarding World sorting quiz

**Status:** the quiz moved from Pottermore to harrypotter.com (Wizarding World), with a 2026 visual refresh and the same questions ([HarryPotter.com news](https://www.harrypotter.com/news/discover-your-hogwarts-house-on-wizarding-world)).

**Structure (fan reverse-engineering, reported via a Reddit analysis by u/N1ffler):**
- 8 questions per sitting, drawn from a pool of 28.
- Question 1 is always one of: *Dawn or Dusk? / Forest or River? / Moon or Stars?*
- Question 8 is always one of: *Black or White? / Heads or Tails? / Left or Right?*
- The other 6 come at random from the remaining 22.
- Every answer carries a percentage weight for each of the four houses. Most answers spread weight over all four (e.g. 49/19/17/17), so one answer never decides the result.
- Sources: [Bookstacked – How to game Pottermore's Sorting Hat quiz](https://bookstacked.com/popular/jk-rowling/harry-potter/sorting-hat-quiz-pottermore-answers-questions-cheats/), citing [reddit.com/r/Pottermore/comments/44os14](https://www.reddit.com/r/Pottermore/comments/44os14/pottermore_sorting_hat_quiz_analysis/) (Reddit itself could not be fetched).
- The 2011 beta had a far larger pool, reportedly ~200 questions ([MuggleNet – Insights from Pottermore](https://www.mugglenet.com/?p=5202)).

**Documented weight example** (Bookstacked) – "Four boxes are placed before you. Which would you try and open?"

| Answer | G | R | H | S |
|---|---|---|---|---|
| small tortoiseshell box | 14 | 18 | 46 | 18 |
| gleaming jet black box, silver lock and key | 18 | 20 | 16 | 46 |
| ornate golden casket | 19 | 44 | 21 | 19 |
| small pewter box | 49 | 19 | 17 | 17 |

So the winning house gets about 45–50% of an answer's weight and the other three get about 15–20% each: a soft signal.

**Known official questions – DO NOT COPY; listed only so we avoid them** (topics from [itemlevel.net guide](https://itemlevel.net/hogwarts-legacy-sorting-hat-quiz-answers-guide/), wording paraphrased):
1. Dawn / Dusk · 2. Forest / River · 3. Moon / Stars · 4. Black / White · 5. Heads / Tails · 6. Left / Right
7. Four boxes (tortoiseshell, jet-black, golden casket, pewter)
8. Troll blocking a bridge; your group must get past (confuse it / draw lots / fight together / volunteer)
9. Flutterby bush smells of what you love most (log fire, sea, fresh parchment, home)
10. A classmate cheated with a forbidden quill: lie, ask them, tell the truth, report them
11. What's hardest to bear: hunger, cold, loneliness, boredom, being ignored
12. Enchanted garden: what do you look at first (silver tree with golden apples, talking toadstools, bubbling pool, statue of an old wizard)
13. Choose a goblet (silvery, purple chocolate-plum, black ink-like…)
14. Instrument: drum / piano / trumpet / violin
15. Which would you most hate to be called: cowardly / ignorant / selfish / ordinary
16. How you'd like to be remembered after death
17. How history should know you: the Bold / the Wise / the Good / the Great
18. A Muggle says they're sure you are a witch or wizard
19. Worst nightmare
20. Pet to bring to Hogwarts
21. Potion that guarantees glory / wisdom / love / power
22. Superpower you'd choose
23. Which road tempts you (woodland path, cobbled old street, sunny lane, dark lantern-lit alley)
24. A strange cry at night: what do you do
25. What you most look forward to learning
26. Which creature you'd study (werewolves, centaurs, goblins, trolls, vampires, merpeople…)
27. A berserk troll: which items do you rescue, in what order
28. Would you rather be trusted / liked / praised / imitated / envied / feared

**Style lessons we can take without copying:**
- Many questions are **symbolic or aesthetic** (colours, sounds, smells, roads). They feel mystical and are hard to game. Mix them with moral dilemmas.
- Dilemmas put the user in a **group with a shared problem** (troll on the bridge). The four answers are four ways of acting: cleverness, fairness, cunning and bravery.
- **"What would you hate to be called"** reveals values more honestly than "what are you", because people avoid insults that match their own core value. Use the same idea with fresh wording.
- **Weights are soft** (about 45% for the leading house), with some answers leaning towards two houses. Binary questions such as dawn/dusk split the houses 2 vs 2.

---

## 3. Psychology basis

| House | Consistent findings |
|---|---|
| Gryffindor | slightly higher extraversion (weak, marginal) |
| Hufflepuff | higher agreeableness, honesty-humility, need to belong; conscientiousness only among people who *wanted* Hufflepuff; values: conformity, tradition |
| Ravenclaw | higher need for cognition / intellect (Openness–Intellect) |
| Slytherin | higher Machiavellianism, narcissism, psychopathy (Dark Triad); value: power |

- **Crysel, L. C., Cook, C. L., Schember, T. O., & Webster, G. D. (2015).** Harry Potter and the Measures of Personality: Extraverted Gryffindors, agreeable Hufflepuffs, clever Ravenclaws, and manipulative Slytherins. *Personality and Individual Differences, 83*, 174–179. https://doi.org/10.1016/j.paid.2015.04.016 – N≈132 fans, house from the Pottermore quiz; self-report.
- **Jakob, L., Garcia-Garzon, E., Jarke, H., & Dablander, F. (2019).** The Science Behind the Magic? The Relation of the Harry Potter "Sorting Hat Quiz" to Personality and Human Values. *Collabra: Psychology, 5*(1). https://doi.org/10.1525/collabra.240 – large preregistered replication. Effects were real but small, and they **vanished for people not sorted into the house they wanted**. The desire to belong to a house partly drives the match. Schwartz values: Slytherin–power, Hufflepuff–conformity/tradition.
- **Baran, L., Flakus, M., & Stefanek, F. (2025).** Harry Potter and personality assessment… *PLoS ONE, 20*(11), e0336123. https://doi.org/10.1371/journal.pone.0336123 – HEXACO plus Dark Triad, N=677. Medium effects for book readers, almost none for non-readers.
- Summaries: [BPS Research Digest](https://bps.org.uk/research-digest/what-your-favourite-harry-potter-house-says-about-your-personality), [PMC full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC12643298).

**Mapping we can use to write questions** (house ↔ trait/value axis):
- Gryffindor: boldness, risk-taking, standing up publicly, extraversion, moral courage. Schwartz: stimulation, self-direction (action).
- Hufflepuff: agreeableness, fairness, loyalty, diligence, belonging. Schwartz: benevolence, universalism (fairness), conformity.
- Ravenclaw: curiosity, need for cognition, originality, independence of thought. Schwartz: self-direction (thought).
- Slytherin: ambition, strategy, status, in-group loyalty, pragmatism. Schwartz: power, achievement, security.

**Making questions hard to game:**
1. **Trade-offs between two good values.** E.g. "Your best friend's project is weaker than a stranger's; you're the judge." Loyalty (H/S) vs fairness (H/R) vs honesty (G). Every option is defensible.
2. **No answer should name or describe the house trait** ("be brave", "be clever"). Show the behaviour, not the label.
3. **Make Slytherin answers attractive** (being ambitious, protecting your own people, a clever shortcut) and **Hufflepuff answers dignified** (they are not the "nice" default).
4. **Soft multi-house weights** (e.g. 3/1/1/0 or 2/2/0/0). One answer can't decide the result, and binary symbolic questions add noise that resists gaming.
5. **Mix question types:** symbolic/aesthetic (~30%), moral dilemma (~40%), preference/"would you rather" (~30%).
6. **Shuffle answer order** every time, and keep answers similar in length and tone.
7. Include **"what would you hate"** and **"what do you envy"** questions: indirect value signals.
8. Use the user's desired house only as a **tie-breaker** (canon-faithful and psychologically honest).

---

## 4. Adaptive question selection (10–15 questions, 4 houses)

### Background
- Computerized adaptive testing (CAT) picks the next item that tells you the most about the person given what you already know, and stops when the estimate is precise enough. In item response theory (IRT) this means maximum Fisher information; for categorical classification it means **maximum expected information gain** (entropy reduction) or Kullback–Leibler information between the leading classes. ([Wikipedia – Computerized adaptive testing](https://en.wikipedia.org/wiki/Computerized_adaptive_testing); Weiss & Kingsbury 1984; Eggen 1999 on classification CAT.)
- We don't have calibrated IRT parameters, so a **naive-Bayes classifier with hand-set weights** is the simplest honest version.

### Data model
```
question: { id, type: "symbolic"|"dilemma"|"preference", tags: [...],
            answers: [{ id, w: {G, H, R, S} }] }   // w in 0..3, sum ~4–6
```

### Algorithm
1. **Prior:** P(h) = 0.25 for each house. Keep log-scores `L[h] = 0`.
2. **Likelihood of an answer given a house:** `P(a | h) = softmax over the question's answers of (β · w[a][h])` (β ≈ 0.7). An answer weighted 3 for H is likelier if the person is H.
3. **After each answer:** `L[h] += log P(a|h)`; posterior `P(h) = softmax(L)`.
4. **Pick the next question:** for each unused candidate q compute
   `EIG(q) = H(P) − Σ_a P(a) · H(P(·|a))`, where `P(a) = Σ_h P(h) P(a|h)`.
   Cheaper "focus" variant: take the top two houses (h1, h2) and pick the question that maximises `Σ_a P(a) · |log P(a|h1) − log P(a|h2)|`, i.e. the one that best separates the two leaders.
   Then pick at random among the top 3 by score, so runs differ, and apply variety rules: no two questions of the same type in a row, and at least 2 symbolic questions overall.
5. **Fixed frame** (like the official quiz): question 1 always from a small "opening" symbolic set, the last one from a "closing" set. Questions 2–3 are broad, high-information questions that touch all four houses.
6. **Stopping rule:**
   - never before question 10; always stop at 15;
   - from 10 on, stop if `P(top) ≥ 0.60` **and** `P(top) − P(second) ≥ 0.20`;
   - if at 15 the gap is < 0.05, show a **"Hatstall!"** moment, then ask the optional "Which house do you hope for?" as the tie-breaker (canon: the Hat takes your choice into account).
7. **Percentages to display:** use a tempered posterior, `pct[h] = softmax(L[h] / T)` with T ≈ 2–3, so results look like "Ravenclaw 46% · Gryffindor 27% · Hufflepuff 17% · Slytherin 10%" rather than a meaningless 99.9%. Round, and make the total exactly 100.
8. **Pool size:** with 10–15 questions asked, aim for 40–60 questions in the pool (≈12 symbolic, ≈24 dilemma, ≈16 preference), each house as the main signal on about the same number of answers. **Simulate** 10k random and "pure-house" respondents to check that (a) random answering gives ~25% per house, (b) a consistent persona gets its house ≥90% of the time, and (c) the average length is 11–13.

---

## 5. Hebrew terms (Gili Bar-Hillel translation, Yedioth/Sifrei Hemed 1999–2007)

| English | Hebrew | Verified |
|---|---|---|
| Gryffindor | גריפינדור | ✔ he.wikipedia |
| Hufflepuff | הפלפאף | ✔ |
| Ravenclaw | רייבנקלו | ✔ |
| Slytherin | סלית'רין | ✔ |
| Godric Gryffindor / Helga Hufflepuff / Rowena Ravenclaw / Salazar Slytherin | גודריק גריפינדור / הלגה הפלפאף / רוונה רייבנקלו / סלזאר סלית'רין | ✔ |
| Sorting Hat | מצנפת המיון | ✔ he.wikipedia; Kan podcast chapter title "מצנפת המיון" |
| Hogwarts School of Witchcraft and Wizardry | בית הספר הוגוורטס לכישוף ולקוסמות | ✔ he.wikipedia |
| Great Hall | האולם הגדול | common usage; not found in a primary source **(unverified)** |
| Entrance Hall | אולם הכניסה | ✔ |
| common room | חדר המועדון | ✔ |
| prefects | מדריכים | ✔ (in context) |
| House Cup | גביע הבתים | ✔ |
| Quidditch | קווידיץ' | ✔ |
| Muggles | מוגלגים | ✔ |
| Hogsmeade | הוגסמיד | ✔ |
| Dumbledore | אלבוס דמבלדור | ✔ |
| McGonagall / Sprout / Flitwick / Snape / Slughorn | מינרווה מקגונגל / פומונה ספראוט / פיליוס פליטיק / סוורוס סנייפ / הוראס סלגהורן | ✔ |
| Nearly Headless Nick / Fat Friar / Grey Lady / Bloody Baron | ניק-כמעט-בלי-ראש / הכומר השמן / הגבירה באפור / הברון המגואל | ✔ |
| lion / badger / eagle / serpent | אריה / גירית (he.wiki: "גירית דבש") / נשר / נחש | ✔ |
| colours | אדום וזהב / צהוב ושחור / כחול וברונזה / ירוק וכסף | ✔ |
| House traits (he.wiki wording) | G: אומץ לב, נחישות ואבירות · H: טוב לב, סבלנות, עבודה קשה, חברות ונאמנות · R: חכמה, למדנות, יצירתיות ושנינות · S: שאפתנות, ערמומיות, תושייה | ✔ |

Sources: [he.wikipedia – הוגוורטס](https://he.wikipedia.org/wiki/הוגוורטס); [en.wikipedia – Gili Bar-Hillel](https://en.wikipedia.org/wiki/Gili_Bar-Hillel); [Kan podcast – chapter 7 "מצנפת המיון"](https://www.kan.org.il/content/kan/podcasts/p-8226/%D7%94%D7%A1%D7%A4%D7%A8%D7%99%D7%9D-%D7%94%D7%A8%D7%90%D7%A9%D7%95%D7%9F-%D7%95%D7%94%D7%A9%D7%A0%D7%99/35488/).
Before launch, ask a Hebrew-speaking fan with the books to check "האולם הגדול" and the Sorting-song wording.

---

## 6. Typography

### Franchise lettering (reference only, do not ship)
- **Logo lettering:** custom hand-drawn for the books and films (US book art by Mary GrandPré). It is not a commercial typeface and the "Harry Potter" wordmark is a registered trademark ([Elegant Themes](https://www.elegantthemes.com/blog/design/free-harry-potter-inspired-fonts); [Mondaq – trademark/font dispute](https://mondaq.com/unitedstates/copyright/139460/harry-potter-and-the-allegedly-purloined-font)).
- **Harry P** – fan recreation of the film logo, the best-known HP-style font. DaFont lists it as "100% Free" ([DaFont](https://www.dafont.com/harry-p.font)); authorship is credited differently by different sites (GemFonts/Typotheticals on DaFont, Graham Meade elsewhere). It is designed to imitate a trademarked logo, so **risky for a published app**.
- **Lumos** – by Sarah McFalls, inspired by the book chapter-title lettering; 1001Fonts lists it as free for personal and commercial use, with a readme in the zip ([1001Fonts](https://www.1001fonts.com/lumos-font.html)).
- **Parry Hotter** – by Anke-Art, shareware/donationware; commercial use needs a licence from the designer ([FontSpace](https://www.fontspace.com/parry-hotter-font-f258)).
- Film/graphic language (MinaLima style): engraved serif caps, Victorian ornamental display faces, blackletter accents, hand-inked script.

**Recommendation:** use the HP fan fonts only as mood references. For a public app, use OFL fonts that create the same atmosphere (engraved serif caps + calligraphic accent) without copying the logo.

### Latin – free (SIL OFL, Google Fonts)
| Font | Role | Feel |
|---|---|---|
| **Cinzel / Cinzel Decorative** | headings, house names | Roman inscription caps, closest "engraved crest" feel |
| **IM Fell English / IM Fell DW Pica / IM Fell English SC** | body & captions | 17th-century printing, uneven ink, very "Hogwarts letter" |
| **Cormorant Garamond / Cormorant SC** | elegant body / quotes | high-contrast old-style |
| **EB Garamond** | long body text | classic book serif |
| **UnifrakturMaguntia / UnifrakturCook** | single words, initials | true Fraktur blackletter |
| **Pirata One / Grenze Gotisch** | display accents | condensed gothic |
| **MedievalSharp / Almendra / Almendra Display** | flourish words | calligraphic fantasy |
| **Uncial Antiqua** | spell names | Celtic uncial |
| **Pinyon Script / Italianno / Tangerine** | signatures, "Yours sincerely" | copperplate script |
Sources: [Google Fonts – Cinzel](https://fonts.google.com/specimen/Cinzel/about), [Notebook & Penguin – 35 blackletter Google Fonts](https://www.notebookandpenguin.com/old-english-blackletter-gothic-google-fonts/), [Fontsource – UnifrakturMaguntia](https://fontsource.org/fonts/unifrakturmaguntia/about), [Made Good Designs – medieval fonts](https://madegooddesigns.com/medieval-fonts/). All Google Fonts are OFL unless the specimen page says Apache.

### Hebrew – free
| Font | Licence | Feel / role |
|---|---|---|
| **Frank Ruhl Libre** (Google Fonts, variable) | OFL | classic book serif of Hebrew print, the "translated novel" voice; body and headings |
| **David Libre** (Google Fonts) | OFL | Ismar David's classic; elegant body |
| **Suez One** (Google Fonts, Michal Sahar) | OFL | heavy display serif **inspired by Hebrew calligraphy**; strong for titles and house names |
| **Noto Rashi Hebrew** (Google Fonts) | OFL | Rashi script, medieval-manuscript feel; great for spell/parchment accents (short text only, unfamiliar to many readers) |
| **Bellefair** (Google Fonts, Daniel Grumer) | OFL | slender, elegant display Hebrew + Latin |
| **Miriam Libre** (Google Fonts) | OFL | readable sans-ish for UI and small text |
| **Gveret Levin** (AlefAlefAlef, Google Fonts) | OFL | handwriting, "letter in ink" |
| **Solitreo** (Google Fonts) | OFL | Sephardic Solitreo cursive, old-manuscript handwriting |
| **Cardo** (Google Fonts) | OFL | scholarly serif with Hebrew |
| **Stam Ashkenaz CLM / Keter YG / Taamey Frank CLM** (Culmus project, Yoram Gnat & others) | GPL-2 with font exception | Stam is Torah-scroll scribal lettering: very "ancient magic", but has religious connotations, so use sparingly |
Sources: [Google Fonts – Frank Ruhl Libre](https://fonts.google.com/specimen/Frank+Ruhl+Libre/about), [Fontsource – Suez One](https://fontsource.org/fonts/suez-one/about), [Fontsource – David Libre](https://fontsource.org/fonts/david-libre/about), [Awesome Hebrew Fonts list](https://github.com/danielrosehill/Awesome-Hebrew-Fonts), [Culmus licence (CTAN)](https://tug.ctan.org/fonts/culmus/doc/LICENSE), [Debian copyright – culmus](https://metadata.ftp-master.debian.org/changelogs/main/c/culmus/stable_copyright).

**Suggested pairings:**
- EN: Cinzel Decorative (titles) + IM Fell English (body) + Pinyon Script (signature).
- HE: Suez One (titles) + Frank Ruhl Libre (body) + Noto Rashi Hebrew or Gveret Levin (accent).
- Both scripts in one family: Frank Ruhl Libre and Bellefair cover Latin and Hebrew, so a mixed line stays consistent.

---

## 7. Rights note (for the credits/policy page)
Harry Potter names, characters and places are trademarks/copyright of Warner Bros. Entertainment and J.K. Rowling (Wizarding World). Say clearly that this is an unofficial fan project with no affiliation, don't copy official quiz text or logo artwork, and credit sources and font licences on the credits page.
