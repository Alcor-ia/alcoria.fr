"""Night sky with the Milky Way, computed: voie_lactee.py <out.png> [width]. Equirectangular, seamless, band on a great circle."""
import sys, math
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter


def volume(n, beta, rng):
    k = np.fft.fftfreq(n)
    kx, ky, kz = np.meshgrid(k, k, np.fft.rfftfreq(n), indexing='ij')
    r = np.sqrt(kx * kx + ky * ky + kz * kz); r[0, 0, 0] = 1
    spec = (rng.normal(size=r.shape) + 1j * rng.normal(size=r.shape)) / r ** (beta / 2); spec[0, 0, 0] = 0
    v = np.fft.irfftn(spec, s=(n, n, n), axes=(0, 1, 2)).astype(np.float32)
    v -= v.min(); v /= v.max()
    return v


def ciel(W=8192, seed=11, tilt=24.0, elev=7.0, core_shift=-0.38, gain=1.0):
    H = W // 2
    rng = np.random.default_rng(seed)
    vol = volume(192, 3.2, rng); fin = volume(192, 2.3, rng)
    u = (np.arange(W, dtype=np.float32) + 0.5) / W; v = (np.arange(H, dtype=np.float32) + 0.5) / H
    lon = (u - 0.5) * 2 * np.pi; lat = (0.5 - v) * np.pi
    cl = np.cos(lat)[:, None]
    d = np.stack([cl * np.cos(lon)[None, :], -cl * np.sin(lon)[None, :], np.repeat(np.sin(lat)[:, None], W, 1)], 0)
    e, t = math.radians(elev), math.radians(tilt)
    p = np.array([0, math.cos(e), math.sin(e)]); up = np.array([0, -math.sin(e), math.cos(e)])
    tg = np.array([1.0, 0, 0]) * math.cos(t) + up * math.sin(t)
    nrm = np.cross(p, tg)
    b = np.arcsin(np.clip(np.tensordot(nrm, d, 1), -1, 1)).astype(np.float32)
    l = np.arctan2(np.tensordot(tg, d, 1), np.tensordot(p, d, 1)).astype(np.float32) - core_shift
    l = (l + np.pi) % (2 * np.pi) - np.pi

    def s(vv, scale, off):
        c = [((d[i] * scale + off[i]) % 1.0) * vv.shape[0] for i in range(3)]
        return map_coordinates(vv, c, order=1, mode='wrap').astype(np.float32)

    n1 = s(vol, 0.45, (0.1, 0.3, 0.7)); n2 = s(vol, 1.1, (0.6, 0.2, 0.4)); n3 = s(fin, 2.6, (0.3, 0.8, 0.1)); n4 = s(fin, 6.0, (0.9, 0.5, 0.2))
    bw = b + 0.10 * (n1 - 0.5)
    core = np.exp(-(l / 0.6) ** 2)
    sig = 0.055 + 0.065 * core
    bande = 0.6 * np.exp(-(bw / sig) ** 2) + 0.4 / (1 + (bw / (sig * 0.8)) ** 2) ** 2
    halo = np.exp(-(bw / (sig * 2.6)) ** 2)
    nuee = np.clip((n2 - 0.25) * 1.8, 0, 1.4) ** 1.5 * (0.6 + 0.8 * n3)
    fil = (1 - np.abs(2 * n2 - 1)) * 0.6 + (1 - np.abs(2 * n3 - 1)) * 0.4
    voie = np.exp(-((bw - 0.015 - 0.05 * (n2 - 0.5)) / (sig * 0.5)) ** 2)
    pous = np.clip((fil - 0.56) * 2.6, 0, 1) ** 1.3 * voie
    pous = np.clip(pous + 0.55 * np.clip((n3 * 0.7 + n1 * 0.5 - 0.66) * 2.5, 0, 1) * bande * (0.6 + 0.4 * n4), 0, 1)
    lum = (0.02 * halo + (0.10 + 0.30 * core) * bande * (0.5 + 0.5 * nuee)) * (0.3 + 0.7 * np.exp(-(l / 2.1) ** 2))
    bulbe = 0.10 * np.exp(-(l / 0.26) ** 2 - (bw / 0.11) ** 2)
    k = np.clip(core * bande * 0.35 + bulbe, 0, 1)[..., None]
    froid = np.array([0.50, 0.66, 1.0], np.float32); chaud = np.array([1.0, 0.90, 0.74], np.float32)
    img = (lum + bulbe * (0.5 + 0.5 * nuee))[..., None] * (froid * (1 - k) + chaud * k)
    img *= (1 - 0.35 * pous[..., None]) * np.power(np.array([1.0, 0.86, 0.70], np.float32), pous[..., None])
    rose = np.clip((n4 - 0.72) * 6, 0, 1) * bande * np.clip((n2 - 0.5) * 3, 0, 1)
    img += rose[..., None] * np.array([0.10, 0.03, 0.05], np.float32)
    img += np.array([0.0018, 0.0034, 0.0115], np.float32) * (0.6 + 0.8 * n1[..., None])

    dens = (0.45 + 1.6 * halo + 3.0 * bande * (1 - 0.8 * pous)) * np.cos(lat)[:, None]
    grain = rng.random((H, W), dtype=np.float32)
    semis = np.zeros((H, W, 3), np.float32)
    for seuil, lo, hi, expo in [(0.03, 0.015, 0.14, 2.6), (0.003, 0.15, 0.9, 2.2), (0.0002, 1.0, 6.0, 1.6)]:
        m = grain < seuil * dens
        grain = np.where(m, 2.0, grain)
        nb = int(m.sum()); x = rng.random(nb, dtype=np.float32)
        val = lo + (hi - lo) * x ** expo
        tt = rng.random(nb, dtype=np.float32)[:, None] ** 1.5
        col = np.array([0.72, 0.82, 1.0], np.float32) * (1 - tt) + np.array([1.0, 0.82, 0.62], np.float32) * tt
        semis[m] += val[:, None] * col
    points = gaussian_filter(semis, (0.55, 0.55, 0))  * 2.2
    eclat = np.clip(semis - 0.9, 0, None)
    points += gaussian_filter(eclat, (2.2, 2.2, 0)) * 9 + gaussian_filter(eclat, (7, 7, 0)) * 14
    img = img * (0.94 + 0.12 * n4[..., None]) + points
    img *= gain
    img = img / (1 + 0.55 * img)
    img = np.clip(img, 0, 1) ** (1 / 2.2)
    return Image.fromarray((img * 255 + 0.5).astype(np.uint8))


if __name__ == '__main__':
    ciel(int(sys.argv[2]) if len(sys.argv) > 2 else 8192).save(sys.argv[1])
