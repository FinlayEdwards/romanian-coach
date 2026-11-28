/**
 * Phrase content.
 *
 * IDs are derived from pack id + position, so ONLY APPEND new phrases to the
 * end of a pack (never insert or reorder) or saved progress will shift.
 *
 * Pronunciation guide conventions (see SOUNDS below):
 *   CAPS = stressed syllable, uh = ă, ih = î/â, sh = ș, ts = ț,
 *   ch = ce/ci, k = che/chi, zh = j, r is lightly rolled.
 *
 * Variant values `{ m, f }` are resolved by `vary`:
 *   'me'      → the learner's gender (adjectives about yourself)
 *   'partner' → the partner's gender (words addressed to / about them)
 * Placeholders {name} and {partner} are replaced from settings.
 */

export type V<T> = T | { m: T; f: T }

export interface PhraseDef {
  ro: V<string>
  en: V<string>
  pron: V<string>
  /** "ro=gloss|ro=gloss" literal word breakdown */
  words?: V<string>
  note?: string
  vary?: 'me' | 'partner'
  register?: 'formal' | 'casual'
}

export interface PackDef {
  id: string
  title: string
  roTitle: string
  icon: string
  blurb: string
  phrases: PhraseDef[]
}

export interface Phrase extends PhraseDef {
  id: string
  packId: string
}

const g = <T,>(m: T, f: T): { m: T; f: T } => ({ m, f })

export const PACKS: PackDef[] = [
  {
    id: 'basics',
    title: 'First words',
    roTitle: 'Primii pași',
    icon: '👋',
    blurb: 'Hello, thanks, sorry. The words you will use every single day.',
    phrases: [
      { ro: 'Bună!', en: 'Hi!', pron: 'BOO-nuh', words: 'bună=good (f.)', note: 'The everyday friendly "hi". Short for bună ziua.' },
      { ro: 'Bună ziua!', en: 'Hello! / Good day! (polite)', pron: 'BOO-nuh ZEE-wa', words: 'bună=good|ziua=the day', note: 'Safe with anyone, including parents and strangers.' },
      { ro: 'Bună dimineața!', en: 'Good morning!', pron: 'BOO-nuh dee-mee-NYAH-tsa', words: 'bună=good|dimineața=the morning' },
      { ro: 'Bună seara!', en: 'Good evening!', pron: 'BOO-nuh SYAH-ra', words: 'bună=good|seara=the evening' },
      { ro: 'Noapte bună!', en: 'Good night!', pron: 'NWAP-teh BOO-nuh', words: 'noapte=night|bună=good' },
      { ro: 'Salut!', en: 'Hi! / Bye! (casual)', pron: 'sa-LOOT', register: 'casual', note: 'Works for hello and goodbye with friends.' },
      { ro: 'Pa!', en: 'Bye!', pron: 'pa', register: 'casual', note: 'Often doubled: "Pa, pa!"' },
      { ro: 'La revedere!', en: 'Goodbye! (polite)', pron: 'la reh-veh-DEH-reh', words: 'la=to|revedere=seeing again' },
      { ro: 'Da.', en: 'Yes.', pron: 'da' },
      { ro: 'Nu.', en: 'No.', pron: 'noo' },
      { ro: 'Mulțumesc!', en: 'Thank you!', pron: 'mool-tsoo-MESK' },
      { ro: 'Mulțumesc frumos!', en: 'Thanks a lot!', pron: 'mool-tsoo-MESK froo-MOS', words: 'mulțumesc=I thank|frumos=beautifully', note: 'Literally "I thank (you) beautifully". Very common and warm.' },
      { ro: 'Cu plăcere!', en: "You're welcome!", pron: 'koo pluh-CHEH-reh', words: 'cu=with|plăcere=pleasure' },
      { ro: 'Te rog.', en: 'Please. (to one person you know)', pron: 'teh ROG', words: 'te=you|rog=I ask', register: 'casual' },
      { ro: 'Vă rog.', en: 'Please. (polite / to several people)', pron: 'vuh ROG', words: 'vă=you (polite)|rog=I ask', register: 'formal' },
      { ro: 'Scuze!', en: 'Sorry! / Excuse me!', pron: 'SKOO-zeh' },
      { ro: 'Îmi pare rău.', en: "I'm sorry.", pron: 'ihm PA-reh RUH-oo', words: 'îmi=to me|pare=it seems|rău=bad', note: 'A real apology, stronger than "scuze".' },
      { ro: 'Nu-i nimic.', en: "It's nothing. / No worries.", pron: 'NOO-y nee-MEEK', words: 'nu-i=it is not|nimic=nothing' },
      { ro: 'Bine.', en: 'Good. / Fine. / OK.', pron: 'BEE-neh' },
      { ro: 'Ce faci?', en: 'How are you? (casual)', pron: 'cheh FAHCH', words: 'ce=what|faci=you do', register: 'casual', note: 'Literally "what are you doing?" but means "how are you?"' },
      { ro: 'Bine, mulțumesc. Tu?', en: 'Fine, thanks. You?', pron: 'BEE-neh, mool-tsoo-MESK. too?', words: 'bine=well|mulțumesc=thank you|tu=you' },
      { ro: 'Ce mai faci?', en: "How are you doing? / What's new?", pron: 'cheh my FAHCH', words: 'ce=what|mai=more/still|faci=you do' },
    ],
  },
  {
    id: 'lifelines',
    title: 'Conversation lifelines',
    roTitle: 'Colac de salvare',
    icon: '🛟',
    blurb: 'Keep a conversation going when you get lost. Learn these early.',
    phrases: [
      { ro: 'Nu înțeleg.', en: "I don't understand.", pron: 'noo ihn-tseh-LEG', words: 'nu=not|înțeleg=I understand' },
      { ro: 'Mai încet, te rog.', en: 'Slower, please.', pron: 'my ihn-CHET, teh ROG', words: 'mai=more|încet=slowly|te rog=please' },
      { ro: 'Poți să repeți?', en: 'Can you repeat that?', pron: 'POTS suh reh-PETS', words: 'poți=you can|să=to|repeți=you repeat' },
      { ro: 'Ce înseamnă asta?', en: 'What does that mean?', pron: 'cheh ihn-SYAM-nuh AS-ta', words: 'ce=what|înseamnă=means|asta=this' },
      { ro: 'Cum se spune asta în română?', en: 'How do you say this in Romanian?', pron: 'koom seh SPOO-neh AS-ta ihn ro-MIH-nuh', words: 'cum=how|se spune=is said|asta=this|în=in|română=Romanian' },
      { ro: 'Vorbesc doar puțin românește.', en: 'I only speak a little Romanian.', pron: 'vor-BESK dwar poo-TSEEN ro-mih-NESH-teh', words: 'vorbesc=I speak|doar=only|puțin=a little|românește=Romanian' },
      { ro: 'Învăț română.', en: "I'm learning Romanian.", pron: 'ihn-VUHTS ro-MIH-nuh', words: 'învăț=I learn|română=Romanian', note: 'Say this a lot. People will slow down and cheer you on.' },
      { ro: 'Încă învăț.', en: "I'm still learning.", pron: 'IHN-kuh ihn-VUHTS', words: 'încă=still|învăț=I learn' },
      { ro: 'Nu știu.', en: "I don't know.", pron: 'noo SHTEE-oo', words: 'nu=not|știu=I know' },
      { ro: 'Am înțeles.', en: 'Got it. / I understand.', pron: 'am ihn-tseh-LES', words: 'am=I have|înțeles=understood' },
      { ro: 'Stai puțin.', en: 'Wait a moment.', pron: 'sty poo-TSEEN', words: 'stai=stay|puțin=a little' },
      { ro: 'Cum?', en: 'Sorry? / What? (didn\'t hear)', pron: 'koom', words: 'cum=how' },
      { ro: 'Adică?', en: 'Meaning? / As in?', pron: 'a-DEE-kuh', note: 'Great for asking someone to explain without stopping the chat.' },
      { ro: 'Vorbești engleză?', en: 'Do you speak English?', pron: 'vor-BESHT en-GLEH-zuh', words: 'vorbești=you speak|engleză=English' },
      { ro: 'Poți să mă corectezi.', en: 'You can correct me.', pron: 'POTS suh muh ko-rek-TEZ', words: 'poți=you can|să=to|mă=me|corectezi=you correct', note: 'Ask your partner to correct you. It speeds things up a lot.' },
      { ro: 'Am greșit?', en: 'Did I get it wrong?', pron: 'am greh-SHEET', words: 'am=I have|greșit=made a mistake' },
      { ro: 'Cum se zice...?', en: 'How do you say...?', pron: 'koom seh ZEE-cheh', words: 'cum=how|se zice=one says', note: 'Then say the word in English. Everyday alternative to "cum se spune".' },
    ],
  },
  {
    id: 'aboutme',
    title: 'About me',
    roTitle: 'Despre mine',
    icon: '🙂',
    blurb: 'Introduce yourself and ask the classic getting-to-know-you questions.',
    phrases: [
      { ro: 'Mă numesc {name}.', en: 'My name is {name}.', pron: 'muh noo-MESK {name}', words: 'mă=myself|numesc=I name' },
      { ro: 'Cum te cheamă?', en: "What's your name?", pron: 'koom teh KYAH-muh', words: 'cum=how|te=you|cheamă=calls', register: 'casual' },
      { ro: g('Încântat!', 'Încântată!'), en: 'Nice to meet you!', pron: g('ihn-kihn-TAT', 'ihn-kihn-TA-tuh'), vary: 'me', note: 'Literally "delighted". Changes ending with your gender.' },
      { ro: g('{partner} e iubita mea.', '{partner} e iubitul meu.'), en: g('{partner} is my girlfriend.', '{partner} is my boyfriend.'), pron: g('{partner} yeh yoo-BEE-ta MYA', '{partner} yeh yoo-BEE-tool MEH-oo'), words: g('e=is|iubita=the beloved (f.)|mea=my', 'e=is|iubitul=the beloved (m.)|meu=my'), vary: 'partner', note: 'If married: soția mea (my wife) / soțul meu (my husband).' },
      { ro: 'De unde ești?', en: 'Where are you from?', pron: 'deh OON-deh YESHT', words: 'de=from|unde=where|ești=you are' },
      { ro: 'Unde locuiești?', en: 'Where do you live?', pron: 'OON-deh lo-koo-YESHT', words: 'unde=where|locuiești=you live' },
      { ro: 'Ce lucrezi?', en: 'What do you do (for work)?', pron: 'cheh loo-KREZ', words: 'ce=what|lucrezi=you work' },
      { ro: 'Câți ani ai?', en: 'How old are you?', pron: 'kihts AN eye', words: 'câți=how many|ani=years|ai=you have' },
      { ro: 'Ai frați sau surori?', en: 'Do you have brothers or sisters?', pron: 'eye FRATS sow soo-ROR', words: 'ai=you have|frați=brothers|sau=or|surori=sisters' },
      { ro: 'Îmi place România.', en: 'I like Romania.', pron: 'ihm PLA-cheh ro-mih-NEE-a', words: 'îmi=to me|place=pleases|România=Romania', note: 'Romanian says "it pleases me" rather than "I like".' },
      { ro: 'Îmi place foarte mult aici.', en: 'I really like it here.', pron: 'ihm PLA-cheh FWAR-teh moolt a-EECH', words: 'îmi place=I like|foarte=very|mult=much|aici=here' },
      { ro: g('Sunt fericit.', 'Sunt fericită.'), en: "I'm happy.", pron: g('soont feh-ree-CHEET', 'soont feh-ree-CHEE-tuh'), words: g('sunt=I am|fericit=happy', 'sunt=I am|fericită=happy'), vary: 'me' },
      { ro: 'Vreau să vorbesc românește.', en: 'I want to speak Romanian.', pron: 'VRYOW suh vor-BESK ro-mih-NESH-teh', words: 'vreau=I want|să=to|vorbesc=I speak|românește=Romanian' },
    ],
  },
  {
    id: 'family',
    title: 'Meeting the family',
    roTitle: 'Familia',
    icon: '🏡',
    blurb: 'Polite forms for parents, grandparents and relatives. Make a great first impression.',
    phrases: [
      { ro: 'Mă bucur să vă cunosc!', en: "I'm pleased to meet you! (polite)", pron: 'muh BOO-koor suh vuh koo-NOSK', words: 'mă bucur=I am glad|să=to|vă=you (polite)|cunosc=I know', register: 'formal' },
      { ro: 'Sărut mâna!', en: 'Respectful hello to an older woman', pron: 'suh-ROOT MIH-na', words: 'sărut=I kiss|mâna=the hand', register: 'formal', note: 'Literally "I kiss your hand". Old-fashioned and charming. Grandmothers love it.' },
      { ro: 'Ce mai faceți?', en: 'How are you? (polite / plural)', pron: 'cheh my FA-chets', words: 'ce=what|mai=still|faceți=you (pl.) do', register: 'formal' },
      { ro: 'Vă mulțumesc pentru invitație.', en: 'Thank you for the invitation.', pron: 'vuh mool-tsoo-MESK PEN-troo een-vee-TA-tsyeh', words: 'vă=you (polite)|mulțumesc=I thank|pentru=for|invitație=invitation', register: 'formal' },
      { ro: 'Aveți o casă foarte frumoasă.', en: 'You have a very beautiful home.', pron: 'a-VETS o KA-suh FWAR-teh froo-MWA-suh', words: 'aveți=you have|o=a|casă=house|foarte=very|frumoasă=beautiful', register: 'formal' },
      { ro: '{partner} mi-a povestit multe despre dumneavoastră.', en: '{partner} has told me a lot about you.', pron: '{partner} myah po-ves-TEET MOOL-teh DES-preh doom-nya-VWAS-truh', words: 'mi-a povestit=told me|multe=many things|despre=about|dumneavoastră=you (polite)', register: 'formal' },
      { ro: 'Ai o familie minunată.', en: 'You have a wonderful family.', pron: 'eye o fa-MEE-lyeh mee-noo-NA-tuh', words: 'ai=you have|o=a|familie=family|minunată=wonderful', note: 'Say this to your partner. To parents: "Aveți o familie minunată."' },
      { ro: 'Sunteți foarte amabili.', en: 'You are all very kind.', pron: 'soon-TETS FWAR-teh a-MA-beel', words: 'sunteți=you (pl.) are|foarte=very|amabili=kind', register: 'formal' },
      { ro: 'Pot să vă ajut cu ceva?', en: 'Can I help you with anything?', pron: 'pot suh vuh a-ZHOOT koo cheh-VA', words: 'pot=I can|să=to|vă=you (polite)|ajut=I help|cu=with|ceva=something', register: 'formal', note: 'Offer this in the kitchen. Big points.' },
      { ro: 'Unde este baia?', en: 'Where is the bathroom?', pron: 'OON-deh YES-teh BA-ya', words: 'unde=where|este=is|baia=the bathroom' },
      { ro: 'Mă simt ca acasă.', en: 'I feel at home.', pron: 'muh SEEMT ka a-KA-suh', words: 'mă simt=I feel|ca=like|acasă=at home' },
      { ro: 'Mulțumesc pentru tot!', en: 'Thank you for everything!', pron: 'mool-tsoo-MESK PEN-troo TOT', words: 'mulțumesc=thank you|pentru=for|tot=everything' },
      { ro: 'Doamna / Domnul', en: 'Mrs / Mr (how to address parents)', pron: 'DWAM-na / DOM-nool', note: 'Until invited to use first names, "doamna" + name and "domnul" + name are respectful.' },
      { ro: 'Cum vă simțiți?', en: 'How are you feeling? (polite)', pron: 'koom vuh seem-TSEETS', words: 'cum=how|vă simțiți=you (polite) feel', register: 'formal' },
    ],
  },
  {
    id: 'table',
    title: 'At the table',
    roTitle: 'La masă',
    icon: '🍲',
    blurb: 'Romanian hospitality means food. Toast, compliment, and politely say you are full.',
    phrases: [
      { ro: 'Poftă bună!', en: 'Enjoy your meal!', pron: 'POF-tuh BOO-nuh', words: 'poftă=appetite|bună=good', note: 'Said by everyone before eating. Reply with "Mulțumesc, la fel!" (thanks, same to you).' },
      { ro: 'Mulțumesc, la fel!', en: 'Thanks, same to you!', pron: 'mool-tsoo-MESK, la FEL', words: 'la fel=the same' },
      { ro: 'Noroc!', en: 'Cheers!', pron: 'no-ROK', words: 'noroc=luck', note: 'Look people in the eye when you clink glasses.' },
      { ro: 'Sănătate!', en: 'To your health! / Bless you!', pron: 'suh-nuh-TA-teh', words: 'sănătate=health', note: 'Used as a toast and when someone sneezes.' },
      { ro: 'E delicios!', en: "It's delicious!", pron: 'yeh deh-lee-CHOS', words: 'e=it is|delicios=delicious' },
      { ro: 'E foarte bun.', en: "It's really good.", pron: 'yeh FWAR-teh BOON', words: 'e=it is|foarte=very|bun=good' },
      { ro: 'Mi-e foame.', en: "I'm hungry.", pron: 'myeh FWA-meh', words: 'mi-e=to me is|foame=hunger', note: 'Literally "to me is hunger". Same pattern as mi-e sete, mi-e frig.' },
      { ro: 'Mi-e sete.', en: "I'm thirsty.", pron: 'myeh SEH-teh', words: 'mi-e=to me is|sete=thirst' },
      { ro: 'Mai vreau, te rog.', en: "I'd like some more, please.", pron: 'my VRYOW, teh ROG', words: 'mai=more|vreau=I want|te rog=please' },
      { ro: g('Nu, mulțumesc, sunt sătul.', 'Nu, mulțumesc, sunt sătulă.'), en: "No thank you, I'm full.", pron: g('noo, mool-tsoo-MESK, soont suh-TOOL', 'noo, mool-tsoo-MESK, soont suh-TOO-luh'), words: g('sunt=I am|sătul=full', 'sunt=I am|sătulă=full'), vary: 'me', note: 'Expect to be offered more anyway. Say it with a smile, maybe twice.' },
      { ro: 'Ce e asta?', en: 'What is this?', pron: 'cheh yeh AS-ta', words: 'ce=what|e=is|asta=this' },
      { ro: 'Mi-a plăcut foarte mult.', en: 'I really enjoyed it.', pron: 'myah pluh-KOOT FWAR-teh MOOLT', words: 'mi-a plăcut=it pleased me|foarte=very|mult=much' },
      { ro: 'Mulțumesc pentru masă.', en: 'Thank you for the meal.', pron: 'mool-tsoo-MESK PEN-troo MA-suh', words: 'pentru=for|masă=meal/table' },
      { ro: 'Puteți să-mi dați rețeta?', en: 'Could you give me the recipe?', pron: 'poo-TETS SUHM DATS reh-TSEH-ta', words: 'puteți=you (polite) can|să-mi dați=give me|rețeta=the recipe', register: 'formal' },
      { ro: 'Aș vrea o cafea.', en: "I'd like a coffee.", pron: 'ash VRYA o ka-FYA', words: 'aș vrea=I would like|o=a|cafea=coffee' },
      { ro: 'Un pahar de vin, te rog.', en: 'A glass of wine, please.', pron: 'oon pa-HAR deh VEEN, teh ROG', words: 'un=a|pahar=glass|de=of|vin=wine' },
      { ro: 'Sarmalele sunt minunate!', en: 'The sarmale are wonderful!', pron: 'sar-MA-leh-leh soont mee-noo-NA-teh', words: 'sarmalele=the cabbage rolls|sunt=are|minunate=wonderful', note: 'Sarmale are cabbage rolls, the national dish. Praise them.' },
      { ro: 'Îmi place ciorba.', en: 'I like the soup.', pron: 'ihm PLA-cheh CHOR-ba', words: 'îmi place=I like|ciorba=the sour soup', note: 'Ciorbă is a sour soup served at almost every family meal.' },
      { ro: 'Încă puțin?', en: 'A little more?', pron: 'IHN-kuh poo-TSEEN', words: 'încă=more/still|puțin=a little' },
    ],
  },
  {
    id: 'love',
    title: 'Love & affection',
    roTitle: 'Dragoste',
    icon: '❤️',
    blurb: 'Sweet things to say to your partner.',
    phrases: [
      { ro: 'Te iubesc.', en: 'I love you.', pron: 'teh yoo-BESK', words: 'te=you|iubesc=I love' },
      { ro: 'Și eu te iubesc.', en: 'I love you too.', pron: 'shee YEH-oo teh yoo-BESK', words: 'și=also|eu=I|te iubesc=love you' },
      { ro: 'Te iubesc mult.', en: 'I love you so much.', pron: 'teh yoo-BESK MOOLT', words: 'mult=much' },
      { ro: 'Mi-e dor de tine.', en: 'I miss you.', pron: 'myeh DOR deh TEE-neh', words: 'mi-e=to me is|dor=longing|de=of|tine=you', note: '"Dor" is a famous Romanian word for a deep, aching longing.' },
      { ro: 'Ți-e dor de mine?', en: 'Do you miss me?', pron: 'tsyeh DOR deh MEE-neh', words: 'ți-e=to you is|dor=longing|de mine=for me' },
      { ro: g('Ești frumos.', 'Ești frumoasă.'), en: g("You're handsome.", "You're beautiful."), pron: g('YESHT froo-MOS', 'YESHT froo-MWA-suh'), words: g('ești=you are|frumos=handsome', 'ești=you are|frumoasă=beautiful'), vary: 'partner' },
      { ro: g('Dragul meu', 'Draga mea'), en: 'My dear', pron: g('DRA-gool MEH-oo', 'DRA-ga MYA'), words: g('dragul=the dear (m.)|meu=my', 'draga=the dear (f.)|mea=my'), vary: 'partner' },
      { ro: g('Iubitule!', 'Iubito!'), en: 'My love! / Darling!', pron: g('yoo-BEE-too-leh', 'yoo-BEE-to'), vary: 'partner', note: 'The form used when calling someone.' },
      { ro: 'Puiule', en: 'Sweetie (lit. little chick)', pron: 'POO-yoo-leh', note: 'A very common pet name for anyone you love.' },
      { ro: 'Te pup!', en: 'Kisses! (sign-off)', pron: 'teh POOP', words: 'te=you|pup=I kiss', register: 'casual', note: 'How Romanians end calls and texts.' },
      { ro: 'Ești totul pentru mine.', en: "You're everything to me.", pron: 'YESHT TO-tool PEN-troo MEE-neh', words: 'ești=you are|totul=everything|pentru=for|mine=me' },
      { ro: g('Sunt norocos că te am.', 'Sunt norocoasă că te am.'), en: "I'm lucky to have you.", pron: g('soont no-ro-KOS kuh teh AM', 'soont no-ro-KWA-suh kuh teh AM'), words: g('sunt=I am|norocos=lucky|că=that|te am=I have you', 'sunt=I am|norocoasă=lucky|că=that|te am=I have you'), vary: 'me' },
      { ro: g('Mă faci fericit.', 'Mă faci fericită.'), en: 'You make me happy.', pron: g('muh FAHCH feh-ree-CHEET', 'muh FAHCH feh-ree-CHEE-tuh'), words: g('mă=me|faci=you make|fericit=happy', 'mă=me|faci=you make|fericită=happy'), vary: 'me' },
      { ro: 'Vino aici.', en: 'Come here.', pron: 'VEE-no a-EECH', words: 'vino=come|aici=here' },
      { ro: 'Ce dulce ești!', en: "You're so sweet!", pron: 'cheh DOOL-cheh YESHT', words: 'ce=how|dulce=sweet|ești=you are' },
      { ro: 'Noapte bună, somn ușor!', en: 'Good night, sleep well!', pron: 'NWAP-teh BOO-nuh, SOMN oo-SHOR', words: 'noapte bună=good night|somn=sleep|ușor=light', note: 'Literally "light sleep".' },
      { ro: 'Vise plăcute!', en: 'Sweet dreams!', pron: 'VEE-seh pluh-KOO-teh', words: 'vise=dreams|plăcute=pleasant' },
    ],
  },
  {
    id: 'daily',
    title: 'Everyday together',
    roTitle: 'Zi de zi',
    icon: '☕',
    blurb: 'Plans, food, sleep and texts. The small talk of a shared life.',
    phrases: [
      { ro: 'Ce facem azi?', en: 'What are we doing today?', pron: 'cheh FA-chem AZ', words: 'ce=what|facem=we do|azi=today' },
      { ro: 'Hai să mergem!', en: "Let's go!", pron: 'hy suh MER-jem', words: 'hai=come on|să=to|mergem=we go', note: '"Hai" is everywhere: hai să... = let\'s...' },
      { ro: 'Ce vrei să mănânci?', en: 'What do you want to eat?', pron: 'cheh VRAY suh muh-NIHNCH', words: 'ce=what|vrei=you want|să=to|mănânci=you eat' },
      { ro: g('Sunt obosit.', 'Sunt obosită.'), en: "I'm tired.", pron: g('soont o-bo-SEET', 'soont o-bo-SEE-tuh'), words: g('sunt=I am|obosit=tired', 'sunt=I am|obosită=tired'), vary: 'me' },
      { ro: 'Mă duc la culcare.', en: "I'm going to bed.", pron: 'muh DOOK la kool-KA-reh', words: 'mă duc=I go|la=to|culcare=bed(time)' },
      { ro: 'Ai dormit bine?', en: 'Did you sleep well?', pron: 'eye dor-MEET BEE-neh', words: 'ai dormit=you slept|bine=well' },
      { ro: 'Unde ești?', en: 'Where are you?', pron: 'OON-deh YESHT', words: 'unde=where|ești=you are' },
      { ro: 'Ajung în zece minute.', en: "I'll be there in ten minutes.", pron: 'a-ZHOONG ihn ZEH-cheh mee-NOO-teh', words: 'ajung=I arrive|în=in|zece=ten|minute=minutes' },
      { ro: 'Vin acum.', en: "I'm coming now.", pron: 'VEEN a-KOOM', words: 'vin=I come|acum=now' },
      { ro: 'Te sun mai târziu.', en: "I'll call you later.", pron: 'teh SOON my tihr-ZYOO', words: 'te=you|sun=I call|mai târziu=later' },
      { ro: 'Ce faci diseară?', en: 'What are you doing tonight?', pron: 'cheh FAHCH dee-SYAH-ruh', words: 'ce faci=what do you do|diseară=tonight' },
      { ro: 'Vrei să ne uităm la un film?', en: 'Do you want to watch a film?', pron: 'VRAY suh neh oo-ee-TUHM la oon FEELM', words: 'vrei=you want|să ne uităm=to watch (together)|la un film=a film' },
      { ro: 'Mi-e frig.', en: "I'm cold.", pron: 'myeh FREEG', words: 'mi-e=to me is|frig=cold' },
      { ro: 'Mi-e cald.', en: "I'm hot.", pron: 'myeh KALD', words: 'mi-e=to me is|cald=warm' },
      { ro: 'Îmi place!', en: 'I like it!', pron: 'ihm PLA-cheh', words: 'îmi=to me|place=pleases' },
      { ro: 'Nu-mi place.', en: "I don't like it.", pron: 'noom PLA-cheh', words: 'nu-mi=not to me|place=pleases' },
      { ro: 'Ce zici?', en: 'What do you think?', pron: 'cheh ZEECH', words: 'ce=what|zici=you say' },
      { ro: 'Cât e ceasul?', en: 'What time is it?', pron: 'kiht yeh CHAH-sool', words: 'cât=how much|e=is|ceasul=the clock' },
      { ro: 'E gata!', en: "It's ready! / Done!", pron: 'yeh GA-ta', words: 'e=it is|gata=ready' },
      { ro: 'Am uitat.', en: 'I forgot.', pron: 'am oo-ee-TAT', words: 'am=I have|uitat=forgotten' },
    ],
  },
  {
    id: 'reactions',
    title: 'Reactions',
    roTitle: 'Reacții',
    icon: '😮',
    blurb: 'Short replies that make you sound fluent while you listen.',
    phrases: [
      { ro: 'Serios?', en: 'Really?', pron: 'seh-RYOS' },
      { ro: 'Super!', en: 'Great!', pron: 'SOO-per' },
      { ro: 'Ce tare!', en: 'How cool!', pron: 'cheh TA-reh', words: 'ce=how|tare=strong/cool', register: 'casual' },
      { ro: 'Sigur.', en: 'Sure.', pron: 'SEE-goor' },
      { ro: 'Bineînțeles!', en: 'Of course!', pron: 'bee-neh-ihn-tseh-LES', words: 'bine=well|înțeles=understood' },
      { ro: 'Poate.', en: 'Maybe.', pron: 'PWA-teh' },
      { ro: 'Cred că da.', en: 'I think so.', pron: 'kred kuh DA', words: 'cred=I believe|că=that|da=yes' },
      { ro: 'Nu cred.', en: "I don't think so.", pron: 'noo KRED', words: 'nu=not|cred=I believe' },
      { ro: 'Ai dreptate.', en: "You're right.", pron: 'eye drep-TA-teh', words: 'ai=you have|dreptate=rightness' },
      { ro: 'Exact!', en: 'Exactly!', pron: 'eg-ZAKT' },
      { ro: 'Nicio problemă.', en: 'No problem.', pron: 'NEE-cho pro-BLEH-muh', words: 'nicio=no|problemă=problem' },
      { ro: 'Doamne!', en: 'Oh my God!', pron: 'DWAM-neh', words: 'Doamne=Lord' },
      { ro: 'Vai!', en: 'Oh no! / Oh dear!', pron: 'vy', note: 'Use it for surprise, sympathy or delight: "Vai, ce frumos!"' },
      { ro: 'Ce frumos!', en: 'How lovely!', pron: 'cheh froo-MOS', words: 'ce=how|frumos=beautiful' },
      { ro: 'Nu-i așa?', en: "Isn't it? / Right?", pron: 'NOO-y a-SHA', words: 'nu-i=is it not|așa=so' },
      { ro: 'Mă bucur.', en: "I'm glad.", pron: 'muh BOO-koor', words: 'mă bucur=I rejoice' },
      { ro: 'Ce păcat!', en: 'What a pity!', pron: 'cheh puh-KAT', words: 'ce=what|păcat=sin/pity' },
      { ro: 'Ce vreme frumoasă!', en: 'What lovely weather!', pron: 'cheh VREH-meh froo-MWA-suh', words: 'ce=what|vreme=weather|frumoasă=beautiful' },
      { ro: 'Las-o baltă.', en: 'Forget it. / Never mind.', pron: 'LA-so BAL-tuh', words: 'las-o=leave it|baltă=pond', register: 'casual', note: 'Literally "leave it in the pond". A fun idiom.' },
      { ro: 'Gata.', en: "That's it. / Enough. / Done.", pron: 'GA-ta' },
    ],
  },
  {
    id: 'questions',
    title: 'Questions & plans',
    roTitle: 'Întrebări',
    icon: '❓',
    blurb: 'Ask the questions that get other people talking.',
    phrases: [
      { ro: 'De ce?', en: 'Why?', pron: 'deh CHEH' },
      { ro: 'Când?', en: 'When?', pron: 'kihnd' },
      { ro: 'Cine?', en: 'Who?', pron: 'CHEE-neh' },
      { ro: 'Unde mergem?', en: 'Where are we going?', pron: 'OON-deh MER-jem', words: 'unde=where|mergem=we go' },
      { ro: 'La ce oră?', en: 'At what time?', pron: 'la cheh O-ruh', words: 'la=at|ce=what|oră=hour' },
      { ro: 'Cât costă?', en: 'How much does it cost?', pron: 'kiht KOS-tuh', words: 'cât=how much|costă=it costs' },
      { ro: 'Ce facem mâine?', en: 'What are we doing tomorrow?', pron: 'cheh FA-chem MIHY-neh', words: 'ce=what|facem=we do|mâine=tomorrow' },
      { ro: 'Vrei să vii cu mine?', en: 'Do you want to come with me?', pron: 'VRAY suh VEE-ee koo MEE-neh', words: 'vrei=you want|să vii=to come|cu mine=with me' },
      { ro: 'Pot să te ajut?', en: 'Can I help you?', pron: 'pot suh teh a-ZHOOT', words: 'pot=I can|să=to|te=you|ajut=I help', register: 'casual' },
      { ro: 'Ai timp?', en: 'Do you have time?', pron: 'eye TEEMP', words: 'ai=you have|timp=time' },
      { ro: 'Ce s-a întâmplat?', en: 'What happened?', pron: 'cheh sa ihn-tihm-PLAT', words: 'ce=what|s-a întâmplat=happened' },
      { ro: 'E totul bine?', en: 'Is everything OK?', pron: 'yeh TO-tool BEE-neh', words: 'e=is|totul=everything|bine=well' },
      { ro: 'Ce părere ai?', en: 'What do you think? (your opinion)', pron: 'cheh puh-REH-reh eye', words: 'ce=what|părere=opinion|ai=you have' },
      { ro: 'Cum a fost ziua ta?', en: 'How was your day?', pron: 'koom a FOST ZEE-wa ta', words: 'cum=how|a fost=was|ziua=the day|ta=your' },
      { ro: 'Ce ai făcut azi?', en: 'What did you do today?', pron: 'cheh eye fuh-KOOT AZ', words: 'ce=what|ai făcut=you did|azi=today' },
      { ro: 'Îți place?', en: 'Do you like it?', pron: 'ihts PLA-cheh', words: 'îți=to you|place=pleases' },
    ],
  },
  {
    id: 'celebrations',
    title: 'Celebrations',
    roTitle: 'Sărbători',
    icon: '🎉',
    blurb: 'Birthdays, Christmas and Easter. Romanians take wishes seriously.',
    phrases: [
      { ro: 'La mulți ani!', en: 'Happy birthday! / Happy New Year!', pron: 'la MOOLTS AN', words: 'la=to|mulți=many|ani=years', note: 'For birthdays, name days and New Year. The most useful wish of all.' },
      { ro: 'Crăciun fericit!', en: 'Merry Christmas!', pron: 'kruh-CHOON feh-ree-CHEET', words: 'Crăciun=Christmas|fericit=happy' },
      { ro: 'Sărbători fericite!', en: 'Happy holidays!', pron: 'suhr-buh-TOR feh-ree-CHEE-teh', words: 'sărbători=holidays|fericite=happy' },
      { ro: 'Un An Nou fericit!', en: 'Happy New Year!', pron: 'oon an NOW feh-ree-CHEET', words: 'un=a|an=year|nou=new|fericit=happy' },
      { ro: 'Paște fericit!', en: 'Happy Easter!', pron: 'PASH-teh feh-ree-CHEET', words: 'Paște=Easter|fericit=happy', note: 'Orthodox Easter is the biggest family holiday of the year.' },
      { ro: 'Hristos a înviat!', en: 'Christ is risen! (Easter greeting)', pron: 'hree-STOS a ihn-VYAT', words: 'Hristos=Christ|a înviat=has risen', note: 'The traditional Easter greeting. The reply is "Adevărat a înviat!"' },
      { ro: 'Adevărat a înviat!', en: 'Truly, He is risen! (the reply)', pron: 'a-deh-vuh-RAT a ihn-VYAT', words: 'adevărat=truly|a înviat=has risen' },
      { ro: 'Felicitări!', en: 'Congratulations!', pron: 'feh-lee-chee-TUHR' },
      { ro: 'Multă sănătate!', en: 'Wishing you good health!', pron: 'MOOL-tuh suh-nuh-TA-teh', words: 'multă=much|sănătate=health', note: 'Added to almost every wish: "La mulți ani și multă sănătate!"' },
      { ro: 'Un mărțișor pentru tine.', en: 'A mărțișor for you.', pron: 'oon muhr-tsee-SHOR PEN-troo TEE-neh', note: 'On 1 March, people give a small charm on a red-and-white string to welcome spring.' },
    ],
  },
  {
    id: 'numbers',
    title: 'Numbers 1–10',
    roTitle: 'Numere',
    icon: '🔢',
    blurb: 'Count to ten for times, prices and ages.',
    phrases: [
      { ro: 'unu', en: 'one', pron: 'OO-noo' },
      { ro: 'doi', en: 'two', pron: 'doy' },
      { ro: 'trei', en: 'three', pron: 'tray' },
      { ro: 'patru', en: 'four', pron: 'PA-troo' },
      { ro: 'cinci', en: 'five', pron: 'cheench' },
      { ro: 'șase', en: 'six', pron: 'SHA-seh' },
      { ro: 'șapte', en: 'seven', pron: 'SHAP-teh' },
      { ro: 'opt', en: 'eight', pron: 'opt' },
      { ro: 'nouă', en: 'nine', pron: 'NOH-wuh' },
      { ro: 'zece', en: 'ten', pron: 'ZEH-cheh' },
    ],
  },
]

/** Flattened, id-stamped phrase list in learning order. */
export const PHRASES: Phrase[] = PACKS.flatMap((pack) =>
  pack.phrases.map((p, i) => ({ ...p, id: `${pack.id}-${i + 1}`, packId: pack.id })),
)

export const PHRASE_BY_ID = new Map(PHRASES.map((p) => [p.id, p]))
export const PACK_BY_ID = new Map(PACKS.map((p) => [p.id, p]))

/** Pronunciation primer shown in the Phrases tab. */
export const SOUNDS: { letter: string; sound: string; example: string; exampleEn: string }[] = [
  { letter: 'ă', sound: 'uh, like the "a" in "about"', example: 'mă', exampleEn: 'me' },
  { letter: 'î / â', sound: 'a deeper "ih", said with your tongue pulled back. No exact English match', example: 'mâine', exampleEn: 'tomorrow' },
  { letter: 'ș', sound: 'sh', example: 'știu', exampleEn: 'I know' },
  { letter: 'ț', sound: 'ts, as in "cats"', example: 'puțin', exampleEn: 'a little' },
  { letter: 'ce / ci', sound: 'che / chee, as in "cheese"', example: 'cinci', exampleEn: 'five' },
  { letter: 'che / chi', sound: 'ke / kee (the h makes it hard)', example: 'cheamă', exampleEn: 'calls' },
  { letter: 'ge / gi', sound: 'je / jee, as in "jet"', example: 'mergem', exampleEn: 'we go' },
  { letter: 'j', sound: 'zh, like the "s" in "measure"', example: 'ajut', exampleEn: 'I help' },
  { letter: 'r', sound: 'a light tap or roll of the tongue', example: 'rog', exampleEn: 'I ask' },
  { letter: 'final -i', sound: 'often almost silent after a consonant', example: 'ani', exampleEn: 'years' },
  { letter: 'e- (start)', sound: 'often "ye" in e, este, ești, eu', example: 'ești', exampleEn: 'you are' },
  { letter: 'oa / ea', sound: 'wa / ya', example: 'foarte', exampleEn: 'very' },
]
