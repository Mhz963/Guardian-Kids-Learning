"""English public-domain nursery rhymes with their traditional tunes.

Tunes follow the standard public-domain settings (several checked against the scores
published on the rhymes' Wikipedia pages; Jack and Jill follows J. W. Elliott, 1870).
Notes are written in a comfortable singing register; the lead plays them an octave up.
Note syntax: 'E4/1' = pitch/beats (quarter notes), 'r/1' = rest, '_D4/.5' = slur
(continues the previous syllable).
"""

PAL = {
    'sky': '#7EC8F2', 'skydark': '#3FA3DD', 'mint': '#8FDCC2', 'peach': '#FFC9A8',
    'sunshine': '#FFD966', 'gold': '#F2D56B', 'golddark': '#C9A227', 'coral': '#FF8A80',
    'lilac': '#C7B3F5', 'grass': '#7ED67A', 'navy': '#1B2A4A',
}

T = 'Traditional'

TWINKLE = {
    'id': 'twinkle-twinkle', 'title_en': 'Twinkle Twinkle Little Star', 'title_ur': 'چمک چمک ننھے تارے',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['lilac'],
    'scene': {'bg': 'night', 'art': ['star', 'moon', 'cloud']},
    'bpm': 104, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'C4/1 C4/1 G4/1 G4/1 A4/1 A4/1 G4/2',
            'F4/1 F4/1 E4/1 E4/1 D4/1 D4/1 C4/2',
            'G4/1 G4/1 F4/1 F4/1 E4/1 E4/1 D4/2',
            'G4/1 G4/1 F4/1 F4/1 E4/1 E4/1 D4/2',
            'C4/1 C4/1 G4/1 G4/1 A4/1 A4/1 G4/2',
            'F4/1 F4/1 E4/1 E4/1 D4/1 D4/1 C4/2',
        ],
        'chords': 'C | F,C | F,C | G,C | C,F | C,G | C,F | C,G | C | F,C | F,C | G,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': [
            'Twin-kle, twin-kle, lit-tle star,', 'How I won-der what you are!',
            'Up a-bove the world so high,', 'Like a dia-mond in the sky.',
            'Twin-kle, twin-kle, lit-tle star,', 'How I won-der what you are!']},
        {'tune': 'A', 'var': 1, 'lines': [
            'When the blaz-ing sun is gone,', 'When he noth-ing shines up-on,',
            'Then you show your lit-tle light,', 'Twin-kle, twin-kle, all the night.',
            'Twin-kle, twin-kle, lit-tle star,', 'How I won-der what you are!']},
        {'tune': 'A', 'var': 2, 'lines': [
            'Twin-kle, twin-kle, lit-tle star,', 'How I won-der what you are!',
            'Up a-bove the world so high,', 'Like a dia-mond in the sky.',
            'Twin-kle, twin-kle, lit-tle star,', 'How I won-der what you are!']},
    ],
}

BAA_BAA = {
    'id': 'baa-baa-black-sheep', 'title_en': 'Baa Baa Black Sheep', 'title_ur': 'با با کالی بھیڑ',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['peach'],
    'scene': {'bg': 'farm', 'art': ['sheep', 'bag', 'house', 'grass']},
    'bpm': 112, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'C4/1 C4/1 G4/1 G4/1 A4/.5 B4/.5 C5/.5 A4/.5 G4/2',
            'F4/1 F4/1 E4/1 E4/1 D4/1 D4/1 C4/2',
            'G4/1 G4/.5 G4/.5 F4/1 F4/.5 F4/.5 E4/1 E4/.5 E4/.5 D4/1.5',
            'D4/.5 G4/1 G4/.5 G4/.5 F4/.5 G4/.5 A4/.5 F4/.5 E4/1 D4/.5 D4/.5 C4/2',
        ],
        'chords': 'C | F,C | G7,C | G,C | C,G7 | C,G | C,G7 | C'}},
    'form': [
        {'tune': 'A', 'var': v, 'lines': [
            'Baa, baa, black sheep, have you an-y wool?', 'Yes sir, yes sir, three bags full!',
            'One for the mas-ter, and one for the dame,',
            'And one for the lit-tle boy who lives down the lane.']} for v in (0, 1, 2)
    ],
}

ROW = {
    'id': 'row-row-row-your-boat', 'title_en': 'Row Row Row Your Boat', 'title_ur': 'کشتی چلاؤ',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['sky'],
    'scene': {'bg': 'sea', 'art': ['boat', 'water', 'fish', 'sun', 'river']},
    'bpm': 126, 'meter': '6/8',
    'tunes': {'A': {
        'notes': [
            'C4/1.5 C4/1.5 C4/1 D4/.5 E4/1.5',
            'E4/1 D4/.5 E4/1 F4/.5 G4/3',
            'C5/.5 C5/.5 C5/.5 G4/.5 G4/.5 G4/.5 E4/.5 E4/.5 E4/.5 C4/.5 C4/.5 C4/.5',
            'G4/1 F4/.5 E4/1 D4/.5 C4/3',
        ],
        'chords': 'C | C | C | C | C | C | G7 | C'}},
    'form': [
        {'tune': 'A', 'var': v, 'canon': (6 if c else 0), 'lines': [
            'Row, row, row your boat,', 'Gent-ly down the stream,',
            'Mer-ri-ly, mer-ri-ly, mer-ri-ly, mer-ri-ly,', 'Life is but a dream.']}
        for v, c in ((0, False), (1, False), (1, True), (2, True))
    ],
}


def _mac(animal, sound):
    return [
        'Old Mac-Don-ald had a farm,', 'E+I+E+I+O{5}!',
        f'And on his farm he had a {animal},', 'E+I+E+I+O{5}!',
        f'With a {sound} {sound} here and a {sound} {sound} there,',
        f'Here a {sound}, there a {sound}, ev-ery-where a {sound} {sound},',
        'Old Mac-Don-ald had a farm,', 'E+I+E+I+O{5}!',
    ]


OLD_MACDONALD = {
    'id': 'old-macdonald', 'title_en': 'Old MacDonald Had a Farm', 'title_ur': 'اولڈ میکڈونلڈ کا فارم',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['grass'],
    'scene': {'bg': 'farm', 'art': ['cow', 'duck', 'sheep', 'dog', 'hen', 'house']},
    'bpm': 128, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'G4/1 G4/1 G4/1 D4/1 E4/1 E4/1 D4/2',
            'B4/1 B4/1 A4/1 A4/1 G4/3',
            'D4/1 G4/1 G4/1 G4/1 D4/1 E4/1 E4/1 D4/2',
            'B4/1 B4/1 A4/1 A4/1 G4/3',
            'D4/.5 D4/.5 G4/1 G4/1 G4/1 D4/.5 D4/.5 G4/1 G4/1 G4/2',
            'G4/.5 G4/.5 G4/1 G4/.5 G4/.5 G4/1 G4/.5 G4/.5 G4/.5 G4/.5 G4/1 G4/1',
            'G4/1 G4/1 G4/1 D4/1 E4/1 E4/1 D4/2',
            'B4/1 B4/1 A4/1 A4/1 G4/4',
        ],
        'chords': 'G | C,G | G,D | G | G | C,G | G,D | G | G | G | G | G | G | C,G | G,D | G'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _mac('cow', 'moo')},
        {'tune': 'A', 'var': 1, 'lines': _mac('duck', 'quack')},
        {'tune': 'A', 'var': 1, 'lines': _mac('sheep', 'baa')},
        {'tune': 'A', 'var': 2, 'lines': _mac('dog', 'woof')},
    ],
}

MARY = {
    'id': 'mary-had-a-little-lamb', 'title_en': 'Mary Had a Little Lamb', 'title_ur': 'میری کا ننھا میمنا',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['mint'],
    'scene': {'bg': 'grass', 'art': ['sheep', 'flower', 'tree', 'book']},
    'bpm': 112, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'E4/1 D4/1 C4/1 D4/1 E4/1 E4/1 E4/2',
            'D4/1 D4/1 D4/2 E4/1 G4/1 G4/2',
            'E4/1 D4/1 C4/1 D4/1 E4/1 E4/1 E4/1',
            'E4/1 D4/1 D4/1 E4/1 D4/1 C4/4',
        ],
        'chords': 'C | C | G | C | C | C | G | C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': [
            'Ma-ry had a lit-tle lamb,', 'Lit-tle lamb, lit-tle lamb,',
            'Ma-ry had a lit-tle lamb,', 'Its fleece was white as snow.']},
        {'tune': 'A', 'var': 1, 'lines': [
            'Ev-ery-where that Ma-ry went,', 'Ma-ry went, Ma-ry went,',
            'Ev-ery-where that Ma-ry went,', 'The lamb was sure to go.']},
        {'tune': 'A', 'var': 2, 'lines': [
            'Ma-ry had a lit-tle lamb,', 'Lit-tle lamb, lit-tle lamb,',
            'Ma-ry had a lit-tle lamb,', 'Its fleece was white as snow.']},
    ],
}

_HUMPTY_LINES = [
    'Hump-ty Dump-ty sat on a wall,', 'Hump-ty Dump-ty had a great fall.',
    "All the king's hor-ses and all the king's men",
    "Could-n't put Hump-ty to-geth-er a-gain.",
]

HUMPTY = {
    'id': 'humpty-dumpty', 'title_en': 'Humpty Dumpty', 'title_ur': 'ہمپٹی ڈمپٹی',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['sunshine'],
    'scene': {'bg': 'grass', 'art': ['egg', 'crown', 'horse', 'house']},
    'bpm': 108, 'meter': '6/8',
    'tunes': {'A': {
        'notes': [
            'E4/1 G4/.5 F4/1 A4/.5 G4/.5 A4/.5 B4/.5 C5/1.5',
            'E4/1 G4/.5 F4/1 A4/.5 G4/.5 E4/.5 C4/.5 D4/1.5',
            'E4/.5 E4/.5 G4/.5 F4/.5 F4/.5 A4/.5 G4/.5 A4/.5 B4/.5 C5/1.5',
            'E5/.5 E5/.5 C5/.5 F5/.5 F5/.5 E5/.5 D5/.5 C5/.5 B4/.5 C5/1.5',
        ],
        'chords': 'C,F | G,C | C,F | C,G | C,F | G,C | C,F | G,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _HUMPTY_LINES},
        {'tune': 'A', 'var': 1, 'lines': _HUMPTY_LINES},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _HUMPTY_LINES},
    ],
}

_HICKORY_LINES = [
    'Hick-o-ry, dick-o-ry, dock,', 'The mouse ran up the clock.',
    'The clock struck one, the mouse ran down,', 'Hick-o-ry, dick-o-ry, dock.',
]

HICKORY = {
    'id': 'hickory-dickory-dock', 'title_en': 'Hickory Dickory Dock', 'title_ur': 'ہکری ڈکری ڈاک',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['coral'],
    'scene': {'bg': 'home', 'art': ['clock', 'mouse', 'bell']},
    'bpm': 108, 'meter': '6/8',
    'tunes': {'A': {
        'notes': [
            'E4/.5 F4/.5 G4/.5 G4/.5 A4/.5 B4/.5 C5/2.5',
            'G4/.5 E4/.5 _F4/.5 G4/.5 G4/.5 A4/.5 _B4/.5 C5/2.5',
            'G4/.5 C5/1 C5/.5 B4/1 B4/.5 A4/1 A4/.5 G4/1.5',
            'G4/.5 A4/.5 G4/.5 F4/.5 E4/.5 D4/.5 C4/3',
        ],
        'chords': 'C,G | C | C,G | C | C,G | F,C | C,G7 | C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _HICKORY_LINES},
        {'tune': 'A', 'var': 1, 'lines': _HICKORY_LINES},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _HICKORY_LINES},
    ],
}

JACK_JILL = {
    'id': 'jack-and-jill', 'title_en': 'Jack and Jill', 'title_ur': 'جیک اور جِل',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['skydark'],
    'scene': {'bg': 'grass', 'art': ['mountain', 'water', 'tree', 'bed']},
    'bpm': 120, 'meter': '6/8',
    'tunes': {'A': {
        'notes': [
            'G4/1 G4/.5 G4/1 G4/.5 C5/1 C5/.5 C5/1',
            'C5/.5 D5/1 D5/.5 D5/1 D5/.5 E5/1.5 C5/1.5',
            'G4/1 G4/.5 G4/1 G4/.5 A4/1 A4/.5 A4/1',
            'A4/.5 G4/1 F4/.5 E4/1 D4/.5 C4/1.5 C4/1.5',
        ],
        'chords': 'C | C | G | C | C | F | G7 | C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': [
            'Jack and Jill went up the hill', 'To fetch a pail of wa-ter;',
            'Jack fell down and broke his crown,', 'And Jill came tum-bling af-ter.']},
        {'tune': 'A', 'var': 1,
         'notes': {1: 'C5/.5 D5/1 D5/.5 D5/1 D5/.5 E5/1.5 C5/1',
                   2: 'C5/.5 G4/1 G4/.5 G4/1 G4/.5 A4/1 A4/.5 A4/1',
                   3: 'A4/.5 G4/.5 G4/.5 F4/.5 E4/1 D4/.5 C4/1.5 C4/1.5'},
         'lines': [
             'Up Jack got, and home did trot,', 'As fast as he could ca-per;',
             'He went to bed to mend his head', 'With vin-e-gar and brown pa-per.']},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': [
            'Jack and Jill went up the hill', 'To fetch a pail of wa-ter;',
            'Jack fell down and broke his crown,', 'And Jill came tum-bling af-ter.']},
    ],
}

RAIN = {
    'id': 'rain-rain-go-away', 'title_en': 'Rain Rain Go Away', 'title_ur': 'بارش بارش جاؤ',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['sky'],
    'scene': {'bg': 'sky', 'art': ['rain', 'cloud', 'umbrella', 'sun', 'rainbow']},
    'bpm': 104, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'G4/1 E4/1 G4/.5 G4/.5 E4/1',
            'G4/.5 G4/.5 E4/.5 A4/.5 G4/.5 G4/.5 E4/1',
            'F4/.5 F4/.5 D4/.5 D4/.5 F4/.5 F4/.5 D4/1',
            'G4/.5 _F4/.5 E4/.5 _D4/.5 E4/.5 C4/.5 C4/1',
        ],
        'chords': 'C | C | Dm,G7 | G7,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': [
            'Rain, rain, go a-way,', 'Come a-gain an-oth-er day,',
            'Lit-tle chil-dren want to play,', 'Rain, rain, go a-way.']},
        {'tune': 'A', 'var': 0, 'lines': [
            'Rain, rain, go to Spain,', 'Nev-er show your face a-gain,',
            'Lit-tle chil-dren want to play,', 'Rain, rain, go a-way.']},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 1, 'lines': [
            'Rain, rain, go a-way,', 'Come a-gain an-oth-er day,',
            'Lit-tle chil-dren want to play,', 'Rain, rain, go a-way.']},
        {'tune': 'A', 'var': 2, 'lines': [
            'Rain, rain, go to Spain,', 'Nev-er show your face a-gain,',
            'Lit-tle chil-dren want to play,', 'Rain, rain, go a-way.']},
    ],
}

_DIDDLE_LINES = [
    'Hey, did-dle, did-dle, the cat and the fid-dle,', 'The cow jumped o-ver the moon;',
    'The lit-tle dog laughed to see such sport,', 'And the dish ran a-way with the spoon.',
]

HEY_DIDDLE = {
    'id': 'hey-diddle-diddle', 'title_en': 'Hey Diddle Diddle', 'title_ur': 'ہے ڈڈل ڈڈل',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['lilac'],
    'scene': {'bg': 'night', 'art': ['cat', 'cow', 'moon', 'dog', 'plate', 'spoon']},
    'bpm': 112, 'meter': '6/8',
    'tunes': {'A': {
        'notes': [
            'A4/.5 A4/.5 A4/.5 A4/.5 Bb4/.5 C5/.5 G4/.5 G4/.5 G4/.5 G4/.5 F4/.5',
            'G4/.5 A4/1 A4/.5 A4/.5 Bb4/.5 C5/.5 G4/2 r/.5',
            'A4/.5 Bb4/.5 Bb4/.5 Bb4/.5 Bb4/.5 _C5/.5 D5/.5 C5/1 A4/.5 F4/.5',
            'G4/.5 A4/.5 C4/.5 C4/.5 C4/.5 C4/.5 D4/.5 E4/.5 F4/2 r/1',
        ],
        'chords': 'F | C7 | F | C7 | Bb | F,Dm | F,C7 | F'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _DIDDLE_LINES},
        {'tune': 'A', 'var': 1, 'lines': _DIDDLE_LINES},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _DIDDLE_LINES},
    ],
}


def _london(a):
    return [f'Lon-don Bridge is fall-ing down,' if a is None else f'Build it up with {a},',
            'Fall-ing down, fall-ing down,' if a is None else f'{a[0].upper() + a[1:]}, {a},',
            f'Lon-don Bridge is fall-ing down,' if a is None else f'Build it up with {a},',
            'My fair la-dy.']


LONDON = {
    'id': 'london-bridge', 'title_en': 'London Bridge', 'title_ur': 'لندن برج',
    'lang': 'en', 'kind': 'rhyme', 'credit': T, 'color': PAL['peach'],
    'scene': {'bg': 'sky', 'art': ['river', 'boat', 'queen', 'crown']},
    'bpm': 112, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'G4/.75 A4/.25 G4/.5 F4/.5 E4/.5 F4/.5 G4/1',
            'D4/.5 E4/.5 F4/1 E4/.5 F4/.5 G4/1',
            'G4/.75 A4/.25 G4/.5 F4/.5 E4/.5 F4/.5 G4/1',
            'D4/1 G4/1 E4/.5 C4/1.5',
        ],
        'chords': 'C | G7,C | C | G,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _london(None)},
        {'tune': 'A', 'var': 1, 'lines': _london('wood and clay')},
        {'tune': 'A', 'var': 1, 'lines': _london('sticks and stones')},
        {'tune': 'A', 'var': 2, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _london('sticks and stones')},
    ],
}

SONGS = [TWINKLE, BAA_BAA, ROW, OLD_MACDONALD, MARY, HUMPTY, HICKORY, JACK_JILL, RAIN, HEY_DIDDLE, LONDON]
