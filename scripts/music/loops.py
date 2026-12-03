"""Background loops: menu theme loop (built on the Guardian Kids Theme melody) and a dreamy story loop."""
from arrange import Song
from mixio import master
import songs_orig

THEME_LOOP = {
    'id': 'theme-loop', 'lang': 'en', 'bpm': 96, 'meter': '4/4', 'key': 2, 'style': 'gentle',
    'loop': True, 'intro_bars': 0, 'lead_gain': 0.38, 'whistle_gain': 0.0,
    'tunes': songs_orig.THEME['tunes'],
    'form': [{'tune': 'C', 'var': 1, 'instrumental': True}, {'tune': 'V', 'var': 0, 'instrumental': True}],
}

STORY_LOOP = {
    'id': 'story-loop', 'lang': 'en', 'bpm': 66, 'meter': '4/4', 'key': 0, 'style': 'gentle',
    'loop': True, 'intro_bars': 0, 'lead_inst': 'glock', 'lead_gain': 0.16, 'whistle_gain': 0.05,
    'drums': False, 'lead_oct': 12,
    'tunes': {'S': {
        'notes': [
            'G4/3 E4/1 A4/2 C5/2 A4/3 F4/1 G4/4',
            'E4/3 G4/1 B4/2 G4/2 A4/3 C5/1 D5/4',
            'C5/3 A4/1 F4/2 A4/2 G4/2 E4/1 F4/1 D4/4',
        ],
        'chords': 'C | Am | F | G | C | Em | F | G | Am | F | C,F | G'}},
    'form': [{'tune': 'S', 'var': 0, 'instrumental': True}],
}


def build_all():
    out = []
    for spec, target in ((THEME_LOOP, -20.0), (STORY_LOOP, -23.0)):
        mix = Song(spec).render()
        x = master(mix, target_lufs=target, ceiling_db=-3.0, fade_in=0, fade_out=0, hp=None)
        out.append((spec['id'], x))
    return out
