"""Composition de texte arabe pour PIL, sans libraqm.

PIL n’est pas compilé avec libraqm dans cet environnement : ni `direction`,
ni `language` ne sont acceptés, et le reshaping de `arabic_reshaper` casse la
ligature lam-alif. On passe donc par HarfBuzz (uharfbuzz) pour obtenir les
glyphes, leurs positions et les marques de base, puis on dessine glyphe par
glyphe avec FreeType.
"""
from __future__ import annotations

from pathlib import Path

import freetype
import uharfbuzz as hb
from PIL import Image, ImageDraw


ARABIC_RANGES = (
    ("\u0600", "\u06ff"),   # arabe, ponctuation arabe (، ؛ ؟), chiffres arabes
    ("\u0750", "\u077f"),   # supplément arabe
    ("\u08a0", "\u08ff"),   # arabe étendu-A
    ("\ufb50", "\ufdff"),   # formes de présentation A
    ("\ufe70", "\ufeff"),   # formes de présentation B
)


def _char_kind(ch: str) -> str:
    """Direction d'un caractère : ltr, rtl, sp (espace) ou neu (neutre).

    Seules les lettres et les chiffres latins sont « forts » à gauche : la
    ponctuation latine (point, virgule, guillemets, parenthèses) est neutre et
    se rattache au mot voisin, comme le veut l'algorithme bidi.
    """
    if ch.isspace():
        return "sp"
    if ch.isascii() and ch.isalnum():
        return "ltr"
    for bas, haut in ARABIC_RANGES:
        if bas <= ch <= haut:
            return "rtl"
    return "neu"


def _runs(text: str):
    """Découpe le texte logique en segments ltr / rtl / sp, ordre logique.

    Règles appliquées, dans cet ordre :

    1. une ponctuation **collée** à un mot prend la direction de ce mot
       (« » autour d'un titre latin, « : » après un mot arabe) ;
    2. un neutre isolé entre deux directions opposées prend la direction du
       paragraphe, ici RTL (UAX #9, règle N2) ;
    3. un espace entre deux segments de même direction appartient à ce segment
       — sinon « The Price Is Right » se poserait à l'envers.
    """
    brut: list[list] = []
    for ch in text:
        k = _char_kind(ch)
        if brut and brut[-1][0] == k:
            brut[-1][1] += ch
        else:
            brut.append([k, ch])

    # 1. Ponctuation collée : on regarde le caractère juste avant / après.
    for i, run in enumerate(brut):
        if run[0] != "neu":
            continue
        avant = brut[i - 1][0] if i > 0 else None
        apres = brut[i + 1][0] if i + 1 < len(brut) else None
        colle_gauche = avant in ("ltr", "rtl")
        colle_droite = apres in ("ltr", "rtl")
        if colle_droite and not colle_gauche:
            run[0] = apres
        elif colle_gauche and not colle_droite:
            run[0] = avant
        elif colle_gauche and colle_droite:
            run[0] = apres if avant != apres else avant
        else:
            run[0] = "rtl"      # 2. neutre isolé : direction du paragraphe

    # 3. Espaces entre deux segments de même direction : fusionnés.
    directions = [k for k, _ in brut]
    for i, run in enumerate(brut):
        if run[0] != "sp":
            continue
        gauche = next((directions[j] for j in range(i - 1, -1, -1)
                       if directions[j] not in ("sp", "neu")), None)
        droite = next((directions[j] for j in range(i + 1, len(directions))
                       if directions[j] not in ("sp", "neu")), None)
        if gauche == droite and gauche in ("ltr", "rtl"):
            run[0] = gauche

    fusion: list[list] = []
    for kind, buf in brut:
        if fusion and fusion[-1][0] == kind:
            fusion[-1][1] += buf
        else:
            fusion.append([kind, buf])
    return [(k, b) for k, b in fusion]


def runs(text: str):
    """Segments (direction, texte) dans l'ordre logique — API publique."""
    return _runs(text)


class ArabicText:
    def __init__(self, path: str | Path, size: int):
        self.path = str(path)
        self.size = size
        self.face = freetype.Face(self.path)
        self.face.set_pixel_sizes(0, size)
        data = Path(self.path).read_bytes()
        self.hb_face = hb.Face(hb.Blob(data))
        self.hb_font = hb.Font(self.hb_face)
        upem = self.hb_face.upem
        self.hb_font.scale = (upem, upem)
        self.upem = upem

    def _shape_run(self, text: str, direction: str):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.direction = direction
        buf.script = "Arab" if direction == "rtl" else "Latn"
        buf.language = "ar"
        hb.shape(self.hb_font, buf, {"kern": True, "liga": True})
        scale = self.size / self.upem
        glyphs = []
        x = 0.0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            adv = pos.x_advance * scale
            glyphs.append((info.codepoint, x + pos.x_offset * scale, -pos.y_offset * scale, adv))
            x += adv
        return glyphs, x

    def shape(self, text: str):
        """Glyphes placés de gauche à droite après réordonnancement bidirectionnel.

        `get_display` donne l’ordre visuel (UAX #9). Chaque segment est ensuite
        façonné dans sa propre direction : l’arabe en RTL (HarfBuzz applique les
        ligatures et renvoie les glyphes de droite à gauche), les nombres et mots
        latins en LTR pour que « 8/10 » ne devienne pas « 01/8 ».
        """
        total = 0.0
        placed = []
        # Base RTL : les segments sont posés de droite à gauche, mais chacun est
        # façonné dans sa propre direction — d’où l’ordre visuel correct.
        for kind, run in reversed(_runs(text)):
            if kind == "sp":  # espaces : largeur seule, aucun glyphe
                total += self._shape_run(" " * len(run), "ltr")[1]
                continue
            glyphs, width = self._shape_run(run, kind)
            for gid, gx, gy, _adv in glyphs:
                placed.append((gid, gx + total, gy))
            total += width
        return placed, total

    def width(self, text: str) -> float:
        return self.shape(text)[1]

    def draw(self, img: Image.Image, xy, text: str, fill, anchor: str = "la"):
        """`anchor` : l (left), r (right), m (middle) + a/m/d (asc/desc)."""
        glyphs, total = self.shape(text)
        x0, y0 = xy
        if anchor[0] == "r":
            start = x0 - total
        elif anchor[0] == "m":
            start = x0 - total / 2
        else:
            start = x0
        ascender = self.face.size.ascender / 64
        descender = self.face.size.descender / 64
        if anchor[1] == "m":
            base = y0 - (ascender + descender) / 2
        elif anchor[1] == "d":
            base = y0 - descender
        else:
            base = y0 + ascender
        draw = ImageDraw.Draw(img)
        for gid, gx, gy in glyphs:
            self.face.load_glyph(gid, freetype.FT_LOAD_RENDER | freetype.FT_LOAD_TARGET_NORMAL)
            bitmap = self.face.glyph.bitmap
            if bitmap.width == 0 or bitmap.rows == 0:
                continue
            glyph_img = Image.frombytes("L", (bitmap.width, bitmap.rows), bytes(bitmap.buffer))
            # bitmap_top est mesuré depuis la ligne de base, vers le haut.
            px = int(round(start + gx + self.face.glyph.bitmap_left))
            py = int(round(base - gy - self.face.glyph.bitmap_top))
            draw.bitmap((px, py), glyph_img, fill=fill)
        return total

    def wrap(self, text: str, max_width: float):
        words, rows, row = text.split(), [], ""
        for word in words:
            trial = f"{row} {word}".strip()
            if not row or self.width(trial) <= max_width:
                row = trial
            else:
                rows.append(row)
                row = word
        if row:
            rows.append(row)
        return rows
