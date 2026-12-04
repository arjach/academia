"""Música original para los reels de Academia Parábola (sin derechos de terceros).

Genera tres bases instrumentales en WAV, sintetizadas desde cero:
  estudio  · lo-fi tranquilo, 84 BPM  (explicaciones: errores, álgebra)
  energia  · pop liviano, 116 BPM     (desafíos y juegos)
  calido   · acústico suave, 96 BPM   (presentación, profes, anuncios)

Uso: python3 generar.py [segundos]
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def nota(n):  # número MIDI → Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def env(n, a=0.01, d=0.1, s=0.7, r=0.2):
    t = np.arange(n) / SR
    dur = n / SR
    e = np.ones(n) * s
    e[t < a] = t[t < a] / a
    m = (t >= a) & (t < a + d)
    e[m] = 1 - (1 - s) * (t[m] - a) / d
    m = t > dur - r
    e[m] *= np.clip((dur - t[m]) / r, 0, 1)
    return e


def pad(freqs, dur, brillo=0.3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.12):  # dos osciladores levemente desafinados
            ff = f * 2 ** (det / 12)
            x += np.sin(2 * np.pi * ff * t) + brillo * np.sin(4 * np.pi * ff * t) / 2
    return x * env(n, a=0.25, d=0.3, s=0.8, r=0.4) / (len(freqs) * 2)


def pulso(f, dur, tipo='pluck'):
    n = int(dur * SR)
    t = np.arange(n) / SR
    if tipo == 'pluck':  # cuerda pulsada suave
        x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 for k in range(1, 6))
        return x * np.exp(-t * 6)
    if tipo == 'bajo':
        x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
        return x * env(n, a=0.005, d=0.15, s=0.6, r=0.08)
    raise ValueError(tipo)


def bombo(dur=0.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def ruido(dur, desde, hasta, caida):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sos = butter(4, [desde, hasta], btype='band', fs=SR, output='sos')
    return sosfilt(sos, rng.standard_normal(n)) * np.exp(-t * caida)


def tambor_caja(dur=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return ruido(dur, 1200, 6000, 22) * 0.7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.4


def platillo(dur=0.08):
    return ruido(dur, 7000, 15000, 60)


def poner(pista, x, seg, vol=1.0):
    i = int(seg * SR)
    if i >= len(pista):
        return
    x = x[: len(pista) - i]
    pista[i : i + len(x)] += x * vol


# Acordes como números MIDI (voicings cercanos, tonalidades cálidas)
PROGRESIONES = {
    'estudio': [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]],  # Am7 Fmaj7 G7 Em7
    'energia': [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]],  # C G Am F
    'calido': [[62, 66, 69, 73], [59, 62, 66, 69], [55, 59, 62, 66], [57, 61, 64, 67]],  # Dmaj7 Bm7 Gmaj7 A7
}
BPM = {'estudio': 84, 'energia': 116, 'calido': 96}


def tema(nombre, segundos):
    bpm = BPM[nombre]
    negra = 60 / bpm
    compas = 4 * negra
    n = int(segundos * SR)
    pista = np.zeros(n)
    prog = PROGRESIONES[nombre]
    c = 0
    while c * compas < segundos:
        acorde = prog[c % len(prog)]
        t0 = c * compas
        poner(pista, pad([nota(m) for m in acorde], compas + 0.3, 0.2 if nombre == 'estudio' else 0.35), t0, 0.5)
        raiz = nota(acorde[0] - 24)
        for b in range(4):
            tb = t0 + b * negra
            # bajo
            if nombre == 'energia' or b in (0, 2):
                poner(pista, pulso(raiz, negra * 0.9, 'bajo'), tb, 0.55)
            # batería
            if b in (0, 2):
                poner(pista, bombo(), tb, 0.8 if nombre != 'estudio' else 0.6)
            if b in (1, 3) and c > 0:
                poner(pista, tambor_caja(), tb, 0.35 if nombre == 'estudio' else 0.45)
            for corch in (0, 0.5):
                if nombre == 'estudio' and corch == 0.5 and b % 2 == 0:
                    poner(pista, platillo(), tb + corch * negra + 0.03, 0.12)  # swing leve
                else:
                    poner(pista, platillo(), tb + corch * negra, 0.10 if nombre == 'estudio' else 0.16)
            # arpegio pulsado
            if nombre in ('energia', 'calido') or b % 2 == 1:
                for k, corch in enumerate((0, 0.5)):
                    m = acorde[(b * 2 + k) % len(acorde)] + 12
                    poner(pista, pulso(nota(m), negra * 0.9), tb + corch * negra, 0.22)
        c += 1
    # paso bajo suave para sacar barro y un poco de "cinta" en el lo-fi
    sos = butter(2, 35, btype='high', fs=SR, output='sos')
    pista = sosfilt(sos, pista)
    if nombre == 'estudio':
        sos = butter(2, 5200, btype='low', fs=SR, output='sos')
        pista = sosfilt(sos, pista) + rng.standard_normal(n) * 0.0006
    # fundido de entrada y salida
    f = int(0.4 * SR)
    pista[:f] *= np.linspace(0, 1, f)
    g = int(1.2 * SR)
    pista[-g:] *= np.linspace(1, 0, g)
    pista /= np.max(np.abs(pista)) + 1e-9
    return (pista * 0.89 * 32767).astype(np.int16)


if __name__ == '__main__':
    seg = float(sys.argv[1]) if len(sys.argv) > 1 else 32
    for nombre in PROGRESIONES:
        wavfile.write(f'{nombre}.wav', SR, np.stack([tema(nombre, seg)] * 2, axis=1))
        print('✓', nombre)
