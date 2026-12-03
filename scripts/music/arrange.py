"""Arranger: turns song note data into a mixed stereo track plus exact lyric timings."""
import numpy as np

import synth as S
from mixio import Bus
from theory import parse_notes, parse_chords, split_syllables, roman_display

METER = {  # beats (quarter notes) per bar, felt-beat length in quarters
    '4/4': (4.0, 1.0), '3/4': (3.0, 1.0), '6/8': (3.0, 1.5), '2/4': (2.0, 1.0),
}

# strum patterns: (beat offset in bar, direction, velocity)
UKE_GAIN = 0.30
DRUM_GAIN = 1.7

STRUM = {
    '4/4': [(0, 'D', 1.0), (1, 'D', 0.75), (1.5, 'U', 0.55), (2.5, 'U', 0.55), (3, 'D', 0.8), (3.5, 'U', 0.55)],
    '3/4': [(1, 'D', 0.8), (2, 'D', 0.7)],
    '6/8': [(0, 'D', 1.0), (1, 'U', 0.55), (1.5, 'D', 0.85), (2.5, 'U', 0.55)],
}


def chord_midis(root, iv, lo=55, hi=71, count=4):
    """Close ukulele-style voicing inside [lo, hi]."""
    pcs = [(root + i) % 12 for i in iv]
    notes = []
    for pc in pcs:
        m = lo + ((pc - lo) % 12)
        notes.append(m)
    notes = sorted(set(notes))
    while len(notes) < count:
        notes.append(notes[0] + 12 if notes[0] + 12 <= hi + 5 else notes[-1])
    return sorted(notes)[:count]


class Song:
    def __init__(self, spec):
        self.spec = spec
        self.bpm = spec['bpm']
        self.meter = spec.get('meter', '4/4')
        self.bar, self.felt = METER[self.meter]
        self.key = spec.get('key', 0)
        self.style = spec.get('style', 'bouncy')
        self.lead_oct = spec.get('lead_oct', 12)
        self.rng = np.random.default_rng(abs(hash(spec['id'])) % (2 ** 32))
        self.melody = []   # (beat, dur, midi, role)
        self.chords = []   # (beat, dur, root, iv, var)
        self.bars = []     # (beat, var, section_kind)
        self.lines_out = []

    def sec(self, beat):
        return beat * 60.0 / self.bpm

    # ------------------------------------------------------------ structure
    def build(self):
        sp = self.spec
        cursor = 0.0
        first = sp['form'][0]
        tune = sp['tunes'][first['tune']]
        intro_bars = sp.get('intro_bars', 2)
        if intro_bars:
            cursor = self._intro(tune, intro_bars, first.get('transpose', 0))
        for sec in sp['form']:
            cursor = self._section(sec, cursor)
        self.end_beat = cursor
        self._ending(cursor)

    def _tune_events(self, tune, sec):
        notes_lines = list(tune['notes'])
        for idx, s in sec.get('notes', {}).items():
            notes_lines[idx] = s
        parsed = [parse_notes(s) for s in notes_lines]
        chords, nbars = parse_chords(tune['chords'], self.bar)
        total = sum(n['dur'] for line in parsed for n in line)
        if abs(total - nbars * self.bar) > 1e-6:
            raise ValueError(f"{self.spec['id']}: tune {sec['tune']} has {total} beats but "
                             f"{nbars} bars of chords ({nbars * self.bar} beats)")
        return parsed, chords, nbars

    def _intro(self, tune, nbars, tr):
        parsed, chords, total_bars = self._tune_events(tune, {'tune': '?'})
        start_beat = (total_bars - nbars) * self.bar
        b = 0.0
        for line in parsed:
            for n in line:
                if n['midi'] is not None and b >= start_beat - 1e-9:
                    self.melody.append((b - start_beat, n['dur'], n['midi'] + self.key + tr, 'intro'))
                b += n['dur']
        for (cb, cd, r, iv) in chords:
            if cb >= start_beat - 1e-9:
                self.chords.append((cb - start_beat, cd, (r + self.key + tr) % 12, iv, 0))
        for i in range(nbars):
            self.bars.append((i * self.bar, 0, 'intro'))
        return nbars * self.bar

    def _section(self, sec, cursor):
        tune = self.spec['tunes'][sec['tune']]
        parsed, chords, nbars = self._tune_events(tune, sec)
        var = sec.get('var', 0)
        tr = sec.get('transpose', 0)
        instrumental = sec.get('instrumental', False)
        role = 'instr' if instrumental else 'lead'
        lines = sec.get('lines')
        if not instrumental and len(lines) != len(parsed):
            raise ValueError(f"{self.spec['id']}: {len(lines)} lyric lines vs {len(parsed)} note lines")
        b = cursor
        for li, line in enumerate(parsed):
            syl_spans = []  # [start_beat, end_beat]
            for n in line:
                if n['midi'] is not None:
                    self.melody.append((b, n['dur'], n['midi'] + self.key + tr, role if not n['slur'] else role + '_slur'))
                    if n['slur']:
                        if not syl_spans:
                            raise ValueError('slur without syllable')
                        syl_spans[-1][1] = b + n['dur']
                    else:
                        syl_spans.append([b, b + n['dur']])
                b += n['dur']
            if not instrumental:
                self._lyric_line(lines[li], syl_spans)
        if sec.get('canon'):
            # a round: bells + whistle repeat the tune a few beats behind (cut at the section end)
            end = cursor + nbars * self.bar
            off = sec['canon']
            bb = cursor
            for line in parsed:
                for n in line:
                    if n['midi'] is not None and bb + off < end - 1e-9:
                        self.melody.append((bb + off, min(n['dur'], end - bb - off),
                                            n['midi'] + self.key + tr, 'canon'))
                    bb += n['dur']
        for (cb, cd, r, iv) in chords:
            self.chords.append((cursor + cb, cd, (r + self.key + tr) % 12, iv, var))
        for i in range(nbars):
            self.bars.append((cursor + i * self.bar, var, 'instr' if instrumental else 'verse'))
        return cursor + nbars * self.bar

    def _lyric_line(self, line, spans):
        if self.spec['lang'] == 'ur':
            urdu, roman = line
            uwords = urdu.split()
            rwords = split_syllables(roman)
            if len(uwords) != len(rwords):
                raise ValueError(f"{self.spec['id']}: Urdu/roman word mismatch: {urdu} | {roman}")
            words = [(u, n) for u, (_, n) in zip(uwords, rwords)]
            text = urdu
        else:
            words = split_syllables(line)
            text = ' '.join(w for w, _ in words)
        need = sum(n for _, n in words)
        if need != len(spans):
            raise ValueError(f"{self.spec['id']}: line '{line}' has {need} syllables but {len(spans)} notes")
        out_words = []
        k = 0
        for w, n in words:
            s = spans[k][0]
            e = spans[k + n - 1][1]
            out_words.append({'w': w, 'start': round(self.sec(s), 3), 'end': round(self.sec(e), 3)})
            k += n
        entry = {'text': text, 'start': out_words[0]['start'], 'end': out_words[-1]['end']}
        if self.spec['lang'] == 'ur':
            entry['roman'] = roman_display(line[1])
        entry['words'] = out_words
        self.lines_out.append(entry)

    def _ending(self, cursor):
        last = self.chords[-1]
        self.final_chord = (cursor, last[2], last[3])

    # ------------------------------------------------------------ rendering
    def render(self):
        self.build()
        total_sec = self.sec(self.end_beat + self.bar) + 4
        bus = Bus(total_sec)
        gentle = self.style == 'gentle'
        self._render_melody(bus, gentle)
        self._render_uke(bus, gentle)
        self._render_bass(bus, gentle)
        self._render_pad(bus, gentle)
        if self.spec.get('drums', True):
            self._render_drums(bus, gentle)
        if self.spec.get('loop'):
            mix = bus.render(rt60=2.0 if gentle else 1.4)
            # wrap everything after the loop point back onto the start -> seamless loop
            n = int(round(self.sec(self.end_beat) * S.SR))
            out = mix[:n].copy()
            tail = mix[n:]
            k = 0
            while k < len(tail):
                seg = tail[k:k + n]
                out[:len(seg)] += seg
                k += n
            return out
        self._render_ending(bus, gentle)
        mix = bus.render(rt60=1.6 if gentle else 1.2)
        return mix

    def _vel(self, beat, base=0.9):
        pos = (beat % self.bar)
        acc = 1.0 if abs(pos) < 1e-6 else (0.93 if abs(pos % self.felt) < 1e-6 else 0.85)
        return base * acc * (1 + self.rng.uniform(-0.04, 0.04))

    def _render_melody(self, bus, gentle):
        canon = [e for e in self.melody if e[3] == 'canon']
        mel = sorted([e for e in self.melody if e[3] != 'canon'], key=lambda e: e[0])
        lead_gain = self.spec.get('lead_gain', 0.55)
        whistle_gain = self.spec.get('whistle_gain', 0.20 if gentle else 0.15)
        music_box = self.spec.get('lead_inst') == 'glock'
        for i, (b, d, m, role) in enumerate(canon):
            lm = m + self.lead_oct
            v = self._vel(b)
            bus.add(S.glock(lm + 12, 1.2, v), self.sec(b), 0.09, pan=-0.45, send=0.35)
            bus.add(S.whistle(lm - 12, self.sec(d) * 0.9, 1.0), self.sec(b), 0.12, pan=-0.4, send=0.3)
        for i, (b, d, m, role) in enumerate(mel):
            t = self.sec(b)
            dur_s = self.sec(d)
            nxt = mel[i + 1][0] if i + 1 < len(mel) else b + d
            legato = self.sec(max(d, min(nxt - b, d + 0.5)))
            slur = role.endswith('_slur')
            base_role = role.replace('_slur', '')
            v = self._vel(b) * (0.8 if slur else 1.0)
            lm = m + self.lead_oct
            if music_box:
                bus.add(S.glock(lm, max(2.0, dur_s + 1.0), v * 0.9), t, lead_gain, pan=0.0, send=0.45)
                if whistle_gain:
                    bus.add(S.whistle(lm - 12, legato * 0.95, 1.0), t, whistle_gain, pan=-0.1, send=0.4)
                continue
            if base_role == 'intro':
                bus.add(S.marimba(lm, dur_s, v * 0.9), t, lead_gain * 0.8, pan=-0.05, send=0.2)
                bus.add(S.glock(lm + 12, 1.4, v), t, 0.10, pan=0.25, send=0.3)
                continue
            if base_role == 'instr':
                bus.add(S.marimba(lm, dur_s, v * 0.8), t, lead_gain * 0.6, pan=-0.05, send=0.2)
                bus.add(S.whistle(lm, legato * 0.95, 1.0), t, whistle_gain * 2.0, pan=0.1, send=0.3)
                bus.add(S.glock(lm + 12, 1.4, v), t, 0.12, pan=0.25, send=0.3)
                continue
            bus.add(S.marimba(lm, dur_s, v), t, lead_gain, pan=-0.05, send=0.16)
            bus.add(S.whistle(lm, legato * 0.95, 1.0), t, whistle_gain, pan=0.08, send=0.25)
            var = self._var_at(b)
            if var >= 1 and not slur:
                # bells double the tune an octave up, lightly
                bus.add(S.glock(lm + 12, 1.2, v), t, 0.075, pan=0.3, send=0.3)

    def _var_at(self, beat):
        v = 0
        for (bb, var, kind) in self.bars:
            if bb <= beat + 1e-9:
                v = var
            else:
                break
        return v

    def _render_uke(self, bus, gentle):
        if gentle or self.meter == '3/4' and self.style == 'gentle':
            pat = None
        else:
            pat = STRUM[self.meter if self.meter in STRUM else '4/4']
        for (cb, cd, root, iv, var) in self.chords:
            notes = chord_midis(root, iv)
            if pat is None:
                # gentle finger-picked arpeggio in eighths
                order = [0, 2, 1, 3, 2, 1]
                k = 0
                b = cb
                while b < cb + cd - 1e-9:
                    m = notes[order[k % len(order)]]
                    if k % len(order) == 0:
                        m = notes[0] - 12 if notes[0] - 12 >= 48 else notes[0]
                    snd = S.uke_note(m, 0.3)
                    n = int(min(self.sec(1.5), 1.7) * S.SR)
                    sig = snd[:n] * np.linspace(1, 0, n) ** 0.5
                    bus.add(sig, self.sec(b), 0.45 * (1.0 if k % 2 == 0 else 0.8), pan=0.25, send=0.3)
                    b += 0.5
                    k += 1
                continue
            bar_start = np.floor(cb / self.bar + 1e-9) * self.bar
            strums = [(bar_start + off, dirn, v) for (off, dirn, v) in pat
                      if cb - 1e-9 <= bar_start + off < cb + cd - 1e-9]
            if not any(abs(s[0] - cb) < 1e-9 for s in strums):
                strums.insert(0, (cb, 'D', 0.8))
            strums.sort()
            for j, (sb, dirn, v) in enumerate(strums):
                nb = strums[j + 1][0] if j + 1 < len(strums) else cb + cd
                hold = self.sec(nb - sb) + 0.03
                order = notes if dirn == 'D' else notes[::-1]
                bright = 0.6 if dirn == 'D' else 0.8
                for si, m in enumerate(order):
                    snd = S.uke_note(m, bright)
                    n = min(len(snd), int(hold * S.SR))
                    sig = snd[:n].copy()
                    r = min(n, int(0.03 * S.SR))
                    sig[n - r:] *= np.linspace(1, 0, r)
                    vv = v * (1 + self.rng.uniform(-0.06, 0.06)) * (0.85 if si == 0 and dirn == 'U' else 1)
                    bus.add(sig, self.sec(sb) + si * 0.011, UKE_GAIN * vv, pan=0.3, send=0.18)

    def _render_bass(self, bus, gentle):
        for (cb, cd, root, iv, var) in self.chords:
            r = 40 + ((root - 4) % 12)
            fifth = r + 7 if r + 7 <= 52 else r - 5
            hits = []
            if self.meter == '6/8':
                hits = [(0, 1.0, r), (1.5, 1.0, fifth)] if cd >= 3 - 1e-9 else [(0, cd * 0.7, r)]
            elif self.meter == '3/4':
                hits = [(0, 0.9, r)]
            else:
                if cd >= 4 - 1e-9:
                    hits = [(0, 1.5, r), (2, 1.0, fifth), (3, 0.5, r)] if not gentle else [(0, 2.0, r), (2, 1.8, fifth)]
                else:
                    hits = [(0, min(cd, 1.5), r)]
            for off, d, m in hits:
                if off >= cd - 1e-9:
                    continue
                bus.add(S.bass(m, self.sec(d)), self.sec(cb + off), 0.24, pan=0.0, send=0.04)

    def _render_pad(self, bus, gentle):
        for (cb, cd, root, iv, var) in self.chords:
            if not gentle and var < 1:
                continue
            notes = chord_midis(root, iv, lo=57, hi=72, count=3)
            sig = S.pad_chord(notes, self.sec(cd), 1.0)
            bus.add(sig, self.sec(cb), 0.22 if gentle else 0.16, send=0.4)

    def _render_drums(self, bus, gentle):
        G = DRUM_GAIN
        kick = S.kick()
        shakers = [S.shaker() for _ in range(4)]
        tamb = S.tambourine()
        clp = S.clap()
        for bi, (bb, var, kind) in enumerate(self.bars):
            eighths = int(round(self.bar / 0.5))
            for e in range(eighths):
                off = e * 0.5
                on_felt = abs(off % self.felt) < 1e-9
                v = (0.55 if on_felt else 1.0) if self.meter != '6/8' else (1.0 if on_felt else 0.6)
                g = 0.045 if gentle else 0.07
                bus.add(shakers[(bi * 3 + e) % 4], self.sec(bb + off) + 0.004, G * g * v, pan=-0.35, send=0.08)
            if gentle:
                bus.add(kick, self.sec(bb), G * 0.10, send=0.0)
                continue
            kb = {'4/4': [0, 2], '6/8': [0, 1.5]}.get(self.meter, [0])
            for k in kb:
                bus.add(kick, self.sec(bb + k), G * 0.30, send=0.0)
            backbeat = {'4/4': [1, 3], '6/8': [1.5]}.get(self.meter, [1, 2])
            if var >= 1 or kind == 'instr':
                for k in backbeat:
                    bus.add(tamb, self.sec(bb + k), G * 0.11, pan=0.35, send=0.12)
            if var >= 2:
                for k in backbeat:
                    bus.add(clp, self.sec(bb + k), G * 0.10, pan=-0.1, send=0.2)
        self._render_counter(bus)

    def _render_counter(self, bus):
        """Var-2 sections: a light bell counter-line (chord tones on the off-beats)."""
        for (cb, cd, root, iv, var) in self.chords:
            if var < 2:
                continue
            tones = chord_midis(root, iv, lo=79, hi=92, count=3)
            seq = [tones[0], tones[1], tones[2], tones[1]]
            b = cb + 0.5
            k = 0
            while b < cb + cd - 1e-9:
                bus.add(S.glock(seq[k % 4], 0.9, 0.7), self.sec(b), 0.05, pan=-0.4, send=0.35)
                b += 1.0
                k += 1

    def _render_ending(self, bus, gentle):
        cursor, root, iv = self.final_chord
        t = self.sec(cursor)
        notes = chord_midis(root, iv)
        for si, m in enumerate(notes):
            bus.add(S.uke_note(m, 0.6), t + si * 0.018, UKE_GAIN * 0.6, pan=0.3, send=0.25)
        r = 40 + ((root - 4) % 12)
        bus.add(S.bass(r, 2.0), t, 0.24)
        tonic = 72 + ((root - 0) % 12)
        if tonic > 79:
            tonic -= 12
        for k, iv_ in enumerate([0, 4 if 4 in iv else 3, 7, 12]):
            bus.add(S.glock(tonic + 12 + iv_, 2.5, 0.8), t + k * self.sec(0.25), 0.09, pan=0.2, send=0.4)
        bus.add(S.marimba(tonic, 2.0, 0.9), t, 0.45, send=0.25)
        if not gentle:
            bus.add(S.kick(), t, DRUM_GAIN * 0.3, send=0)
            bus.add(S.tambourine(), t, DRUM_GAIN * 0.1, pan=0.35, send=0.2)
        bus.add(S.pad_chord(chord_midis(root, iv, lo=57, hi=72, count=3), 2.2), t, 0.16, send=0.4)

    # ------------------------------------------------------------ metadata
    def meta(self, duration):
        sp = self.spec
        felt_bpm = self.bpm / self.felt
        return {
            'id': sp['id'], 'title_en': sp['title_en'], 'title_ur': sp['title_ur'], 'lang': sp['lang'],
            'kind': sp['kind'], 'credit': sp['credit'], 'file': f"/songs/{sp['id']}.mp3",
            'duration': round(duration, 2), 'bpm': round(felt_bpm, 1), 'color': sp['color'],
            'scene': sp['scene'], 'lines': self.lines_out,
        }
