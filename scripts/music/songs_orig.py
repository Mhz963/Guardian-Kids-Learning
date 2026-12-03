"""Guardian Kids original songs: lyrics and melodies composed for this app."""
from songs_en import PAL

O = 'Guardian Kids original'

_ABC_LETTERS = ['A B C D, E F G,', 'H I J K, L M N,', 'O P Q R, S T U,', 'V W{3} X Y Z!']

ABC = {
    'id': 'noors-abc-song', 'title_en': "Noor's ABC Song", 'title_ur': 'نور کا اے بی سی گیت',
    'lang': 'en', 'kind': 'original', 'credit': O, 'color': PAL['sunshine'],
    'scene': {'bg': 'home', 'art': ['book', 'pencil', 'apple', 'star', 'ball']},
    'bpm': 112, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'C4/1 E4/1 G4/1 E4/1 F4/1 A4/1 G4/2',
            'D4/1 F4/1 A4/1 F4/1 E4/1 D4/1 C4/2',
            'C4/1 E4/1 G4/1 C5/1 B4/1 A4/1 G4/2',
            'F4/1 F4/.5 G4/.5 A4/1 G4/1 A4/1 G4/3',
            'E4/1 F4/.5 G4/1.5 A4/.5 A4/.5 G4/1 E4/2 r/1',
            'D4/.5 E4/.5 F4/1 A4/1 B4/1 C5/2 G4/.5 C5/1.5',
        ],
        'chords': 'C | F,C | Dm | G,C | C | G | F | D7,G | C,F | C | Dm,G | C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _ABC_LETTERS + ['Noor can shine and so can you,', "Let's sing our ABC{3}, hoo-ray!"]},
        {'tune': 'A', 'var': 1, 'lines': _ABC_LETTERS + ['Sing it high and sing it low,', "Let's sing our ABC{3}, hoo-ray!"]},
        {'tune': 'A', 'var': 2, 'lines': _ABC_LETTERS + ['Noor can shine and so can you,', "Let's sing our ABC{3}, hoo-ray!"]},
    ],
}

_COUNT_CHORUS = ['Count with Noor, count with me,', 'One to ten is fun, you see!']

COUNTING = {
    'id': 'counting-with-noor', 'title_en': 'Counting with Noor', 'title_ur': 'نور کے ساتھ گنتی',
    'lang': 'en', 'kind': 'original', 'credit': O, 'color': PAL['coral'],
    'scene': {'bg': 'grass', 'art': ['star', 'apple', 'balloon', 'tree', 'hen']},
    'bpm': 116, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'C4/1 E4/1 G4/2 A4/1 G4/1 E4/2',
            'D4/1 F4/1 A4/2 F4/1 E4/1 D4/2',
            'E4/1 F4/1 G4/2 A4/1 A4/1 G4/2',
            'C5/1 B4/1 A4/2 G4/1 D4/1 C4/2',
            'E4/1 F4/1 G4/2 A4/1 B4/1 C5/2',
            'C5/.5 B4/.5 A4/1 G4/1 E4/1 D4/1 C4/3',
        ],
        'chords': 'C | F,C | Dm | G | C | F,C | Am | G,C | C | G,C | F,C | G7,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': [
            'One, two, three, count with me,', 'Four, five, six, clap clap clap!',
            'Sev-en, eight, stand up straight,', 'Nine and ten, count a-gain!'] + _COUNT_CHORUS},
        {'tune': 'A', 'var': 1, 'lines': [
            'One, two, three, climb the tree,', 'Four, five, six, build with bricks,',
            "Sev-en, eight, don't be late,", 'Nine and ten, count a-gain!'] + _COUNT_CHORUS},
        {'tune': 'A', 'var': 2, 'lines': [
            'One, two, three, count with me,', 'Four, five, six, clap clap clap!',
            'Sev-en, eight, stand up straight,', 'Nine and ten, count a-gain!'] + _COUNT_CHORUS},
    ],
}

_COL1 = ['Red like an ap-ple, yel-low like the sun,', 'Green like the grass where we jump and run,',
         'Blue like the sky and the o-cean too,', 'Col-ours all a-round for me and you!']
_COL2 = ['Pink like a flow-er, pur-ple like a plum,', 'Brown like a bear and a big brown drum,',
         'White like the snow and the black of night,', 'Col-ours all a-round us, shin-ing bright!']

COLOURS = {
    'id': 'colours-all-around', 'title_en': 'Colours All Around', 'title_ur': 'ہر طرف رنگ',
    'lang': 'en', 'kind': 'original', 'credit': O, 'color': PAL['peach'],
    'scene': {'bg': 'grass', 'art': ['rainbow', 'apple', 'sun', 'flower', 'bear', 'drum']},
    'bpm': 138, 'meter': '3/4',
    'tunes': {'A': {
        'notes': [
            'G4/2 E4/.5 F4/.5 G4/1 E4/2 A4/1 G4/1 F4/.5 E4/.5 D4/3',
            'F4/2 D4/.5 E4/.5 F4/1 D4/1 E4/1 G4/2 B4/1 C5/3',
            'C5/2 A4/.5 B4/.5 C5/1 A4/1 F4/1 A4/2 G4/1 E4/3',
            'F4/1.5 F4/.5 E4/.5 F4/.5 G4/2 E4/1 D4/2 B3/1 C4/3',
        ],
        'chords': 'C | C | F | G | Dm | G7 | G | C | F | F | Am | C | Dm | C | G | C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _COL1},
        {'tune': 'A', 'var': 1, 'lines': _COL2},
        {'tune': 'A', 'var': 2, 'lines': _COL1},
    ],
}

_DAYS = ['Sun-day, Mon-day, Tues-day, Wednes-day,', 'Thurs-day, Fri-day, Sat-ur-day!']

DAYS = {
    'id': 'days-of-the-week', 'title_en': 'Days of the Week', 'title_ur': 'ہفتے کے دن',
    'lang': 'en', 'kind': 'original', 'credit': O, 'color': PAL['skydark'],
    'scene': {'bg': 'sky', 'art': ['sun', 'moon', 'star', 'cloud', 'rainbow']},
    'bpm': 120, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'E4/1 C4/1 F4/1 D4/1 G4/1 E4/1 A4/1 F4/1',
            'B4/1 G4/1 C5/1 A4/1 B4/1 A4/1 G4/2',
            'A4/1 G4/1 F4/1 E4/1 F4/1 E4/1 D4/2',
            'E4/1 F4/1 G4/1 A4/1 G4/1 D4/1 C4/2',
        ],
        'chords': 'C,Dm | C,F | G,Am | G | F,C | Dm,G | C | G,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _DAYS + ['Sev-en days in ev-ery week,', 'Sing a-long with Noor and me!']},
        {'tune': 'A', 'var': 1, 'lines': _DAYS + ['Ev-ery day is bright and new,', 'Noor will learn and play with you!']},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _DAYS + ['Sev-en days in ev-ery week,', 'Sing a-long with Noor and me!']},
    ],
}

_SAL1 = ['Sa-laam, hel-lo, good morn-ing, friend!', 'A wave, a smile, a hand to lend.',
         "Say please and thank you, that's the way,", 'Kind words make a hap-py day!']
_SAL2 = ['Sa-laam, hel-lo, to all I meet,', 'At home, at school, and on the street.',
         'Ex-cuse me, sor-ry, thank you too,', 'Kind words for me and for you!']

SALAAM = {
    'id': 'salaam-hello', 'title_en': 'Salaam, Hello', 'title_ur': 'سلام، ہیلو',
    'lang': 'en', 'kind': 'original', 'credit': O, 'color': PAL['mint'],
    'scene': {'bg': 'home', 'art': ['hand', 'house', 'mosque', 'book', 'bag']},
    'bpm': 108, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'G4/.5 C5/1.5 B4/.5 G4/1.5 A4/.5 A4/1 G4/.5 E4/2',
            'F4/.5 A4/1.5 G4/.5 E4/1.5 F4/.5 F4/1 E4/.5 D4/2',
            'G4/.5 C5/1.5 B4/.5 A4/1 G4/.5 A4/1 B4/1 C5/2',
            'A4/1 G4/1 F4/1 E4/1 D4/1 D4/1 C4/2',
        ],
        'chords': 'C,G | F,C | F,C | Dm,G | C,G | F,C | F,C | G,C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': _SAL1},
        {'tune': 'A', 'var': 1, 'lines': _SAL2},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 2, 'lines': _SAL1},
    ],
}

BRUSH = {
    'id': 'brush-brush-brush', 'title_en': 'Brush Brush Brush', 'title_ur': 'برش برش برش',
    'lang': 'en', 'kind': 'original', 'credit': O, 'color': PAL['sky'],
    'scene': {'bg': 'home', 'art': ['toothbrush', 'tooth', 'cup', 'mouth', 'towel']},
    'bpm': 126, 'meter': '4/4',
    'tunes': {'A': {
        'notes': [
            'C5/.5 r/.5 C5/.5 r/.5 A4/1 G4/1 E4/2 r/2',
            'F4/1 F4/1 E4/1 D4/1 G4/3 r/1',
            'E4/1 F4/1 G4/1 A4/1 G4/1 F4/1 E4/2',
            'F4/1 F4/1 E4/1 D4/1 C4/3 r/1',
        ],
        'chords': 'F,C | C | Dm,G | G | C,F | G7,C | F,G | C'}},
    'form': [
        {'tune': 'A', 'var': 0, 'lines': [
            'Brush, brush, brush your teeth,', 'Morn-ing and at night,',
            'Up and down and round and round,', 'Make them shin-y bright!']},
        {'tune': 'A', 'var': 1, 'lines': [
            'Brush, brush, brush your teeth,', 'Front and back and top,',
            'Count to twen-ty, nice and slow,', 'Rinse and spit and stop!']},
        {'tune': 'A', 'var': 1, 'instrumental': True},
        {'tune': 'A', 'var': 1, 'lines': [
            'Brush, brush, brush your teeth,', 'Noor will brush with you,',
            'Big white smile for ev-ery-one,', 'Shin-y, clean and new!']},
        {'tune': 'A', 'var': 2, 'lines': [
            'Brush, brush, brush your teeth,', 'Morn-ing and at night,',
            'Up and down and round and round,', 'Make them shin-y bright!']},
    ],
}

_THEME_CHORUS = ['Guard-i-an Kids, we learn and grow,', 'Shin-ing like a star with Noor,',
                 'Ev-ery day a lit-tle more,', 'Guard-i-an Kids, here we go!']

THEME = {
    'id': 'guardian-kids-theme', 'title_en': 'Guardian Kids Theme', 'title_ur': 'گارڈین کڈز ترانہ',
    'lang': 'en', 'kind': 'original', 'credit': O, 'color': PAL['gold'],
    'scene': {'bg': 'sky', 'art': ['star', 'sun', 'book', 'rainbow', 'lamp']},
    'bpm': 112, 'meter': '4/4', 'key': 2,
    'tunes': {
        'V': {'notes': [
            'E4/1 F4/.5 G4/1 E4/.5 G4/.5 A4/.5 C5/1 B4/1 G4/2',
            'F4/1 G4/.5 A4/1 G4/.5 F4/.5 E4/.5 D4/1 E4/1 D4/2',
            'E4/1 F4/.5 G4/1 E4/.5 G4/.5 A4/.5 C5/1 D5/1 E5/2',
            'D5/1 C5/.5 A4/1 G4/.5 A4/.5 B4/.5 B4/1 A4/1 G4/2',
        ], 'chords': 'C,Am | F,G | F | G | C,Am | F,C | Dm,G | G'},
        'C': {'notes': [
            'C5/1 B4/.5 A4/.5 G4/2 A4/.5 A4/1 G4/.5 E4/2',
            'F4/1 G4/.5 A4/1 G4/.5 F4/1 E4/1 G4/3',
            'C5/1 B4/.5 A4/1 G4/.5 A4/.5 B4/.5 D5/2 r/2',
            'C5/1 B4/.5 A4/.5 G4/2 A4/1 B4/1 C5/2',
        ], 'chords': 'C | F,C | F | C,G | Am,G | Dm,G | Am,C | G,C'},
    },
    'form': [
        {'tune': 'V', 'var': 0, 'lines': [
            'Ev-ery morn-ing when the sun comes up,', 'Noor is wait-ing with a gold-en glow,',
            'Let-ters, num-bers, songs and sto-ries too,', "Come a-long, there's so much we can know!"]},
        {'tune': 'C', 'var': 1, 'lines': _THEME_CHORUS},
        {'tune': 'V', 'var': 1, 'lines': [
            'When we stum-ble, Noor will help us try,', "Ask a ques-tion and we'll find a way,",
            'Read-ing, count-ing, shar-ing kind-ness too,', 'Lit-tle steps will make a bright-er day!']},
        {'tune': 'C', 'var': 2, 'lines': _THEME_CHORUS},
        {'tune': 'C', 'var': 2, 'transpose': 2, 'lines': _THEME_CHORUS},
    ],
}

SONGS = [ABC, COUNTING, COLOURS, DAYS, SALAAM, BRUSH, THEME]
