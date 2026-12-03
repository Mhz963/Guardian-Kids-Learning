"""Note / chord / lyric parsing."""
import re

NOTE_BASE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}

CHORD_Q = {
    '': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10),
    'maj7': (0, 4, 7, 11), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), 'dim': (0, 3, 6), '6': (0, 4, 7, 9),
    'add9': (0, 4, 7, 14),
}


def note_midi(name):
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', name)
    if not m:
        raise ValueError(f'bad note {name!r}')
    pc = NOTE_BASE[m.group(1)] + {'#': 1, 'b': -1, '': 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + pc


def parse_notes(s):
    """'C4/1 _D4/.5 r/2' -> list of dicts {midi|None, dur, slur}."""
    out = []
    for tok in s.split():
        slur = tok.startswith('_')
        if slur:
            tok = tok[1:]
        name, _, d = tok.partition('/')
        dur = float(d) if d else 1.0
        if name in ('r', 'R'):
            out.append({'midi': None, 'dur': dur, 'slur': False})
        else:
            out.append({'midi': note_midi(name), 'dur': dur, 'slur': slur})
    return out


def parse_chord(name):
    m = re.fullmatch(r'([A-G])([#b]?)(.*)', name.strip())
    if not m:
        raise ValueError(f'bad chord {name!r}')
    root = NOTE_BASE[m.group(1)] + {'#': 1, 'b': -1, '': 0}[m.group(2)]
    q = m.group(3)
    if q not in CHORD_Q:
        raise ValueError(f'unknown chord quality {name!r}')
    return root % 12, CHORD_Q[q]


def parse_chords(s, bar_beats):
    """'C | F,C | G7' -> list of (start_beat, dur_beats, root_pc, intervals) relative to section start."""
    bars = [b.strip() for b in s.split('|') if b.strip()]
    out = []
    for i, b in enumerate(bars):
        parts = [p.strip() for p in b.split(',')]
        d = bar_beats / len(parts)
        for j, p in enumerate(parts):
            root, iv = parse_chord(p)
            out.append((i * bar_beats + j * d, d, root, iv))
    return out, len(bars)


def split_syllables(line):
    """English lyric line -> [(display_word, n_syllable_notes)]. Hyphens split syllables,
    'W{3}' forces a note count, hyphens are removed from the display text and '+' shows
    as a literal hyphen without splitting (e.g. 'E+I+E+I+O{5}')."""
    words = []
    for w in line.split():
        n = 0
        disp = []
        for syl in w.split('-'):
            m = re.search(r'\{(\d+)\}', syl)
            if m:
                n += int(m.group(1))
                syl = syl.replace(m.group(0), '')
            else:
                n += 1
            disp.append(syl.replace('+', '-'))
        words.append((''.join(disp), n))
    return words


def roman_display(line):
    """Roman Urdu with syllable hyphens -> readable text (hyphens removed, {n} removed)."""
    return ' '.join(w for w, _ in split_syllables(line))
