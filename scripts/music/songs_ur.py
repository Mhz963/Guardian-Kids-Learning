"""Urdu songs. Poem texts are public domain and were checked against published sources:
- Lab Pe Aati Hai Dua, Allama Muhammad Iqbal (1902): text as on the English Wikipedia
  article (Urdu lyrics section), which matches the standard school version.
- Hamari Gaye, Ismail Merathi (1844-1917): text as on Rekhta (rekhta.org, nazm "Hamari Gaay").
- Machli Jal Ki Rani Hai: traditional folk rhyme.
All melodies here are composed for this app. Each lyric line is (Urdu, roman); roman words are
hyphenated into sung syllables and must have the same word count as the Urdu line.
"""
from songs_en import PAL


def _line(pitches, durs):
    p = pitches.split()
    assert len(p) == len(durs), (pitches, durs)
    return ' '.join(f'{n}/{d:g}' for n, d in zip(p, durs))


# --------------------------------------------------------------- Lab Pe Aati Hai Dua
# Rhythm follows the poem's metre (ramal: faa-i-laa-tun x3 + fa-lun): long = 1 beat, short = 1/2.
D14 = [1, .5, 1, 1, .5, .5, 1, 1, .5, .5, 1, 1, .5, 2]
D13 = [1, .5, 1, 1, .5, .5, 1, 1, .5, .5, 1, 1, 2.5]
D15 = [.5, .5, .5, 1, 1, .5, .5, 1, 1, .5, .5, 1, 1, .5, 2]
D12 = [1, .5, 1, 1, .5, .5, 1, 1, 1.5, 1, .5, 2.5]

A14 = _line('E4 G4 A4 A4 G4 A4 C5 B4 A4 G4 A4 G4 F4 E4', D14)
A13 = _line('E4 G4 A4 A4 G4 A4 C5 B4 A4 G4 A4 F4 E4', D13)
B14 = _line('A4 C5 B4 A4 G4 A4 F4 E4 D4 E4 F4 E4 D4 C4', D14)
B13 = _line('A4 C5 B4 A4 G4 A4 F4 E4 D4 E4 F4 D4 C4', D13)
B15 = _line('A4 A4 C5 B4 A4 G4 A4 F4 E4 D4 E4 F4 E4 D4 C4', D15)
B12 = _line('A4 C5 B4 A4 G4 A4 F4 E4 D4 E4 D4 C4', D12)
C14 = _line('G4 A4 C5 C5 B4 C5 E5 D5 C5 B4 A4 B4 A4 G4', D14)
C13 = _line('G4 A4 C5 C5 B4 C5 E5 D5 C5 B4 A4 B4 G4', D13)

CH_A = 'C,Am | Am,G | Dm,C'
CH_B = 'Am | F,G7 | G7,C'
CH_C = 'C,F | C,F | G'

LAB = {
    'id': 'lab-pe-aati-hai-dua', 'title_en': 'Lab Pe Aati Hai Dua', 'title_ur': 'لب پہ آتی ہے دعا',
    'lang': 'ur', 'kind': 'poem', 'credit': 'Allama Muhammad Iqbal', 'color': PAL['gold'],
    'scene': {'bg': 'night', 'art': ['star', 'moon', 'lamp', 'flower', 'book', 'mosque']},
    'bpm': 88, 'meter': '4/4', 'style': 'gentle', 'key': 0,
    'tunes': {
        'c1': {'notes': [A14, B14], 'chords': f'{CH_A} | {CH_B}'},
        'c2': {'notes': [C14, B15], 'chords': f'{CH_C} | {CH_B}'},
        'c3': {'notes': [C14, B13], 'chords': f'{CH_C} | {CH_B}'},
        'c4': {'notes': [C14, B14], 'chords': f'{CH_C} | {CH_B}'},
        'c5': {'notes': [C13, B13], 'chords': f'{CH_C} | {CH_B}'},
        'c6': {'notes': [A13, B12], 'chords': f'{CH_A} | {CH_B}'},
    },
    'form': [
        {'tune': 'c1', 'var': 0, 'lines': [
            ('لب پہ آتی ہے دعا بن کے تمنا میری', 'lab pe aa-ti hai du-aa ban ke ta-man-na me-ri'),
            ('زندگی شمع کی صورت ہو خدایا میری', 'zin-da-gi sham-a ki soo-rat ho khu-daa-ya me-ri')]},
        {'tune': 'c2', 'var': 0, 'lines': [
            ('دور دنیا کا مرے دم سے اندھیرا ہو جائے', 'door dun-ya ka me-re dam se an-dhe-ra ho jaa-e'),
            ('ہر جگہ مرے چمکنے سے اجالا ہو جائے', 'har ja-gah me-re cha-mak-ne se u-jaa-la ho jaa-e')]},
        {'tune': 'c3', 'var': 1, 'lines': [
            ('ہو مرے دم سے یوں ہی مرے وطن کی زینت', 'ho me-re dam se yun hi me-re wa-tan ki zee-nat'),
            ('جس طرح پھول سے ہوتی ہے چمن کی زینت', 'jis ta-rah phool se ho-ti hai cha-man ki zee-nat')]},
        {'tune': 'c4', 'var': 1, 'lines': [
            ('زندگی ہو مری پروانے کی صورت یا رب', 'zin-da-gi ho me-ri par-waa-ne ki soo-rat yaa rab'),
            ('علم کی شمع سے ہو مجھ کو محبت یا رب', 'il-m ki sham-a se ho mujh ko mu-hab-bat yaa rab')]},
        {'tune': 'c5', 'var': 1, 'lines': [
            ('ہو مرا کام غریبوں کی حمایت کرنا', 'ho me-ra kaam gha-ree-bon ki hi-maa-yat kar-na'),
            ('دردمندوں سے ضعیفوں سے محبت کرنا', 'dard-man-don se za-ee-fon se mu-hab-bat kar-na')]},
        {'tune': 'c6', 'var': 2, 'lines': [
            ('مرے اللہ برائی سے بچانا مجھ کو', 'me-re al-laah bu-raa-i se ba-chaa-na mujh ko'),
            ('نیک جو راہ ہو اس رہ پہ چلانا مجھ کو', 'nek jo raah ho us rah pe cha-laa-na mujh ko')]},
        {'tune': 'c1', 'var': 2, 'lines': [
            ('لب پہ آتی ہے دعا بن کے تمنا میری', 'lab pe aa-ti hai du-aa ban ke ta-man-na me-ri'),
            ('زندگی شمع کی صورت ہو خدایا میری', 'zin-da-gi sham-a ki soo-rat ho khu-daa-ya me-ri')]},
    ],
}

# --------------------------------------------------------------- Hamari Gaye
X8 = 'G4/1 E4/1 G4/1 A4/.5 G4/.5 C5/1 A4/1 G4/2'
X9 = 'G4/.5 G4/.5 E4/1 G4/1 A4/.5 G4/.5 C5/1 A4/1 G4/2'
XH9 = 'C5/.5 C5/.5 A4/1 C5/1 D5/.5 C5/.5 A4/1 B4/1 G4/2'
XH8 = 'C5/1 A4/1 C5/1 D5/.5 C5/.5 A4/1 B4/1 G4/2'
Y10 = 'A4/.5 A4/.5 G4/1 E4/.5 G4/.5 A4/1 G4/.5 E4/.5 D4/1 C4/2'
Y9 = 'A4/1 G4/1 E4/.5 G4/.5 A4/1 G4/.5 E4/.5 D4/1 C4/2'
CX = 'C | F,C'
CXH = 'F | G'
CY = 'F,C | G,C'

GAYE = {
    'id': 'hamari-gaye', 'title_en': 'Hamari Gaye (Our Cow)', 'title_ur': 'ہماری گائے',
    'lang': 'ur', 'kind': 'poem', 'credit': 'Ismail Merathi', 'color': PAL['grass'],
    'scene': {'bg': 'farm', 'art': ['cow', 'milk', 'grass', 'sun', 'bread']},
    'bpm': 112, 'meter': '4/4',
    'tunes': {
        'p1': {'notes': [X8, Y10], 'chords': f'{CX} | {CY}'},
        'p2': {'notes': [X9, Y9], 'chords': f'{CX} | {CY}'},
        'p3': {'notes': [XH9, Y9], 'chords': f'{CXH} | {CY}'},
        'p4': {'notes': [XH8, Y9], 'chords': f'{CXH} | {CY}'},
        'p5': {'notes': [X8, Y9], 'chords': f'{CX} | {CY}'},
    },
    'form': [
        {'tune': 'p1', 'var': 0, 'lines': [
            ('رب کا شکر ادا کر بھائی', 'rab kaa shukr a-daa kar bhaa-i'),
            ('جس نے ہماری گائے بنائی', 'jis ne ha-maa-ri gaa-e ba-naa-i')]},
        {'tune': 'p2', 'var': 0, 'lines': [
            ('اس مالک کو کیوں نہ پکاریں', 'us maa-lik ko kyun na pu-kaa-ren'),
            ('جس نے پلائیں دودھ کی دھاریں', 'jis ne pi-laa-en doodh ki dhaa-ren')]},
        {'tune': 'p3', 'var': 1, 'lines': [
            ('خاک کو اس نے سبزہ بنایا', 'khaak ko us ne sab-za ba-naa-ya'),
            ('سبزے کو پھر گائے نے کھایا', 'sab-ze ko phir gaa-e ne khaa-ya')]},
        {'tune': 'p4', 'var': 1, 'lines': [
            ('کل جو گھاس چری تھی بن میں', 'kal jo ghaas cha-ri thi ban mein'),
            ('دودھ بنی اب گائے کے تھن میں', 'doodh ba-ni ab gaa-e ke than mein')]},
        {'tune': 'p5', 'var': 1, 'lines': [
            ('سبحان اللہ دودھ ہے کیسا', 'sub-haan al-laah doodh hai kai-sa'),
            ('تازہ گرم سفید اور میٹھا', 'taa-za ga-ram sa-fed aur mee-tha')]},
        {'tune': 'p2', 'var': 1, 'instrumental': True},
        {'tune': 'p2', 'var': 2, 'lines': [
            ('رب کی حمد و ثنا کر بھائی', 'rab ki hamd o sa-naa kar bhaa-i'),
            ('جس نے ایسی گائے بنائی', 'jis ne ai-si gaa-e ba-naa-i')]},
    ],
}

# --------------------------------------------------------------- Machli Jal Ki Rani Hai
_MACHLI = [
    ('مچھلی جل کی رانی ہے', 'mach-li jal ki raa-ni hai'),
    ('جیون اس کا پانی ہے', 'jee-van us ka paa-ni hai'),
    ('ہاتھ لگاؤ ڈر جائے گی', 'haath la-gaa-o dar jaa-e gi'),
    ('باہر نکالو مر جائے گی', 'baa-har ni-kaa-lo mar jaa-e gi'),
    ('پانی میں ڈالو جی جائے گی', 'paa-ni mein daa-lo ji jaa-e gi'),
]

MACHLI = {
    'id': 'machli-jal-ki-rani', 'title_en': 'Machli Jal Ki Rani Hai', 'title_ur': 'مچھلی جل کی رانی ہے',
    'lang': 'ur', 'kind': 'rhyme', 'credit': 'Traditional', 'color': PAL['sky'],
    'scene': {'bg': 'sea', 'art': ['fish', 'water', 'hand', 'river']},
    'bpm': 116, 'meter': '4/4', 'key': 2,
    'tunes': {'A': {
        'notes': [
            'G4/1 E4/1 A4/1 G4/1 F4/1 E4/1 D4/2',
            'G4/1 E4/1 A4/1 G4/1 E4/1 D4/1 C4/2',
            'C5/1 B4/.5 A4/.5 G4/1 E4/1 F4/1 E4/1 D4/2',
            'C5/1 A4/1 B4/.5 A4/.5 G4/1 F4/.5 E4/.5 D4/1 C4/2',
            'C5/1 D5/1 C5/.5 A4/.5 G4/1 A4/.5 B4/.5 D5/1 C5/2',
        ],
        'chords': 'C,F | Dm,G | C,F | G,C | Am,C | F,G | F,G | G7,C | F,C | G,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _MACHLI},
        {'tune': 'A', 'var': 1, 'lines': _MACHLI},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _MACHLI},
    ],
}

# --------------------------------------------------------------- Ginti Ka Geet (original)
GINTI = {
    'id': 'ginti-ka-geet', 'title_en': 'Ginti Ka Geet (Counting Song)', 'title_ur': 'گنتی کا گیت',
    'lang': 'ur', 'kind': 'original', 'credit': 'Guardian Kids original', 'color': PAL['sunshine'],
    'scene': {'bg': 'grass', 'art': ['star', 'apple', 'balloon', 'flower', 'sun']},
    'bpm': 112, 'meter': '4/4', 'key': 2,
    'tunes': {'A': {
        'notes': [
            'C4/1 E4/1 G4/2 A4/1 G4/1 F4/1 E4/1',
            'D4/1 F4/1 A4/2 G4/1 A4/1 B4/1 G4/1',
            'E4/1 G4/1 C5/2 A4/1 C5/1 B4/1 G4/1',
            'C5/1 G4/1 A4/1 B4/1 C5/1 C5/1 C5/2',
            'E4/1 F4/1 G4/2 A4/1 A4/1 G4/1 E4/1',
            'F4/1 A4/1 G4/1 F4/1 E4/.5 D4/.5 D4/1 C4/2',
        ],
        'chords': 'C | F,C | Dm | G | C | F,G | C,G | C | C | F,C | F,G | G,C'}},
    'form': [
        {'tune': 'A', 'var': v, 'lines': [
            ('ایک، دو، تین، آؤ گنیں', 'aik do teen aa-o gi-nen'),
            ('چار، پانچ، چھ، مل کے چلیں', 'chaar paanch chhe mil ke cha-len'),
            ('سات، آٹھ، نو، ہنستے رہو', 'saat aath nau hans-te ra-ho'),
            ('دس ہو گئے، واہ واہ واہ', 'das ho ga-e waah waah waah'),
            ('نور کے ساتھ گنتی گائیں', 'noor ke saath gin-ti gaa-en'),
            ('ایک سے دس تک ہم سب جائیں', 'aik se das tak hum sab jaa-en'),
        ]} for v in (0, 1, 2)
    ],
}

# --------------------------------------------------------------- Rangon Ka Geet (original)
_RANG1 = [
    ('لال ہے سیب، پیلا کیلا', 'laal hai seb pee-la ke-la'),
    ('نیلا آسمان، ہرا پتا', 'nee-la aas-maan ha-ra pat-ta'),
    ('سفید دودھ اور کالی رات', 'sa-fed doodh aur kaa-li raat'),
    ('نور کے ساتھ رنگوں کی بات', 'noor ke saath ran-gon ki baat'),
]
_RANG2 = [
    ('پیلا سورج، لال گلاب', 'pee-la soo-raj laal gu-laab'),
    ('ہری گھاس اور نیلا پانی', 'ha-ri ghaas aur nee-la paa-ni'),
    ('گلابی پھول، نارنجی آم', 'gu-laa-bi phool naa-ran-ji aam'),
    ('رنگ ہیں اللہ کی سوغات', 'rang hain al-laah ki sau-ghaat'),
]

RANGON = {
    'id': 'rangon-ka-geet', 'title_en': 'Rangon Ka Geet (Colours Song)', 'title_ur': 'رنگوں کا گیت',
    'lang': 'ur', 'kind': 'original', 'credit': 'Guardian Kids original', 'color': PAL['coral'],
    'scene': {'bg': 'grass', 'art': ['apple', 'banana', 'leaf', 'milk', 'flower', 'mango']},
    'bpm': 104, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'G4/1 G4/.5 E4/1.5 F4/.5 G4/.5 A4/1 G4/3',
            'A4/1 A4/.5 C5/.5 B4/1 A4/.5 G4/.5 F4/1 D4/3',
            'E4/.5 G4/1 C5/1 B4/.5 A4/1 G4/1 E4/3',
            'D4/1 E4/.5 F4/1.5 A4/.5 G4/.5 D4/1 C4/3',
        ],
        'chords': 'C | F,C | F,G | Dm,G | C,Am | C | Dm,F | G7,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _RANG1},
        {'tune': 'A', 'var': 1, 'lines': _RANG2,
         'notes': {2: 'E4/.5 G4/1 C5/.5 B4/1 A4/.5 A4/.5 G4/1 E4/3'}},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _RANG1},
    ],
}

SONGS = [LAB, GAYE, MACHLI, GINTI, RANGON]
