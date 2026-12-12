"""Faux clients déterministes : tout le pipeline tourne sans réseau ni clé (démo de secours, tests).

Le score monte d'une itération à l'autre (68 -> 79 -> 88), les remarques visent des agents précis,
le Gardien refuse une fois une illustration, et les images sont des PNG de remplacement (Pillow).
Les coûts sont SIMULÉS (tokens estimés à 4 caractères/token, tarifs de .env.example).
"""
from __future__ import annotations

import json
import re
import textwrap
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from .llm import Appel, Compteur, Config
from .schemas import ChapterRequest

SCORES = [  # critères par passage du Relecteur (somme = score)
    {"envie_de_lire": 18, "respect_du_choix": 12, "continuite": 12, "niveau_lecture": 7,
     "adequation_age": 9, "ressemblance_heros": 5, "style_graphique": 5},   # 68
    {"envie_de_lire": 20, "respect_du_choix": 13, "continuite": 13, "niveau_lecture": 10,
     "adequation_age": 9, "ressemblance_heros": 7, "style_graphique": 7},   # 79
    {"envie_de_lire": 22, "respect_du_choix": 14, "continuite": 13, "niveau_lecture": 13,
     "adequation_age": 10, "ressemblance_heros": 8, "style_graphique": 8},  # 88
]
REMARQUES = [
    [{"critere": "niveau_lecture", "agent_cible": "adaptateur",
      "probleme": "Les répliques de l'enfant dépassent 5 mots et contiennent « mystérieusement ».",
      "correction": "Répliques de 2 à 4 mots, mots simples à syllabes régulières."},
     {"critere": "style_graphique", "agent_cible": "dessinateur",
      "probleme": "L'illustration 1 a des ombres trop dures, loin de la ligne claire.",
      "correction": "Aplats clairs, contours noirs réguliers, fond pâle."}],
    [{"critere": "niveau_lecture", "agent_cible": "adaptateur",
      "probleme": "Encore deux phrases de plus de 8 mots dans la partie enfant.",
      "correction": "Couper en deux phrases courtes."}],
    [],
]


class MockText:
    def __init__(self, req: ChapterRequest, compteur: Compteur, delai: float = 0.0):
        self.req, self.compteur, self.delai = req, compteur, delai
        self.config = Config.depuis_env()
        self.nb: dict[str, int] = {}

    def complete(self, agent: str, system: str, user: str, images=(), review: bool = False, **_) -> str:
        k = self.nb[agent] = self.nb.get(agent, 0) + 1
        time.sleep(self.delai)
        sortie = json.dumps(getattr(self, agent)(k), ensure_ascii=False)
        c = self.config
        ti, to = (len(system) + len(user)) // 4 + 1500 * len(images), len(sortie) // 4
        pin, pout = (c.review_in_mtok, c.review_out_mtok) if review else (c.text_in_mtok, c.text_out_mtok)
        self.compteur.ajouter(Appel(agent, "mock-" + (c.review_model if review else c.text_model), "texte",
                                    ti, to, 0, self.delai, round((ti * pin + to * pout) / 1e6, 5)))
        return sortie

    # --- personnages et choix ------------------------------------------------
    @property
    def h(self):
        return self.req.hero

    def _ami(self, i: int, defaut: str) -> str:
        return self.h.proches[i].nom if len(self.h.proches) > i else defaut

    def _choix(self) -> str:
        if self.req.choix:
            return self.req.choix.valeur
        return "partir à l'aventure"

    # --- agents --------------------------------------------------------------
    def scenariste(self, k):
        p, ami, animal = self.h.prenom, self._ami(1, "son ami"), self._ami(2, "son chat")
        return {
            "titre": f"{p} et le passage secret",
            "resume": f"{p} choisit de {self._choix().lower()}. Avec {ami} et {animal}, il trouve un indice.",
            "scenes": [
                {"id": "s1", "scene": f"{p} et {ami} devant l'entrée sombre, {animal} les guide",
                 "cadrage": "plan moyen", "personnages": [ami, animal]},
                {"id": "s2", "scene": f"{p} découvre une clé dorée qui brille dans la poussière",
                 "cadrage": "gros plan", "personnages": [animal]},
                {"id": "s3", "scene": f"{p}, {ami} et {animal} face à une porte aux trois serrures",
                 "cadrage": "plan large", "personnages": [ami, animal]},
            ],
            "options_suite": ["Ouvrir la porte avec la clé dorée", "Suivre les traces de pattes"],
            "enigme": {"type": "code_secret", "consigne": "Remplace chaque chiffre par la lettre de l'alphabet.",
                       "contenu": "3 12 5", "solution": "CLE"},
        }

    def _texte(self, court: bool):
        p, ami, animal = self.h.prenom, self._ami(1, "Tom"), self._ami(2, "Moustache")
        lecteur = self.h.co_lecteurs[0] if self.h.co_lecteurs else None
        replique = "On y va !" if court else "On y va tout de suite, mystérieusement, sans faire de bruit !"
        return {
            "titre": f"{p} et le passage secret",
            "accroche": f"{p} a choisi : {self._choix()} !",
            "blocs": [
                {"voix": "parent", "texte": f"{p} a choisi : {self._choix().lower()}. "
                                            f"La nuit tombe. {p} serre sa petite épée en bois. "
                                            f"Devant lui, la trappe grince. {animal} remue la queue."},
                {"voix": "enfant", "personnage": p, "texte": replique},
                {"voix": "parent", "texte": f"{ami} avale sa dernière bouchée de pain. Il tremble un peu, "
                                            "mais il suit son ami dans l'escalier."},
                {"voix": "enfant", "personnage": ami, "lecteur": lecteur, "texte": "J'ai pas peur !"},
                {"voix": "parent", "texte": f"En bas, quelque chose brille. {animal} miaule une fois : oui. "
                                            "C'est une clé dorée !"},
                {"voix": "enfant", "personnage": p, "texte": "Une clé ! À qui ?"},
                {"voix": "parent", "texte": "Au fond du couloir, une porte attend. Elle a trois serrures."},
            ],
            "options_suite": ["Ouvrir la porte avec la clé dorée", "Suivre les traces de pattes"],
            "enigme": {"type": "code_secret", "consigne": "Remplace chaque chiffre par la lettre de l'alphabet.",
                       "contenu": "3 12 5", "solution": "CLE"},
        }

    def redacteur(self, k):
        return self._texte(court=False)

    def adaptateur(self, k):
        return self._texte(court=k >= 2)

    def relecteur(self, k):
        i = min(k, len(SCORES)) - 1
        return {"score": sum(SCORES[i].values()), "criteres": SCORES[i], "eliminatoire": False,
                "remarques": REMARQUES[i]}

    def gardien_heros(self, k):
        signes = self.h.signes_distinctifs or ["signe distinctif"]
        ko = k == 2  # la 2e illustration vérifiée oublie un signe : renvoi au Dessinateur
        return {"conforme": not ko, "signes": {s: not (ko and i == 0) for i, s in enumerate(signes)},
                "style_respecte": True, "score_ressemblance": 6 if ko else 9,
                "correction": f"{signes[0]} absent : le dessiner bien visible, comme sur la référence." if ko else ""}

    def archiviste(self, k):
        m = (self.req.memoire.model_dump() if self.req.memoire else
             {"resume": "", "faits_etablis": [], "personnages": [], "objets": [], "lieux": [], "fils_ouverts": [],
              "niveau_courant": {"niveau": self.h.niveau, "ajustement": 0}})
        p = self.h.prenom
        m["resume"] = (m["resume"] + f" Chapitre {self.req.chapitre_numero} : {p} a choisi de "
                       f"{self._choix().lower()} et a trouvé une clé dorée devant une porte à trois serrures.").strip()
        m["faits_etablis"].append(f"{p} possède une clé dorée trouvée sous le château")
        m["objets"].append("clé dorée")
        m["lieux"].append("couloir secret sous la tour")
        m["fils_ouverts"].append("Que cache la porte aux trois serrures ?")
        return m


class MockImage:
    """PNG de remplacement : cadre Fabulettre, silhouette du héros, scène écrite en clair."""

    def __init__(self, req: ChapterRequest, compteur: Compteur):
        self.req, self.compteur, self.config = req, compteur, Config.depuis_env()

    def generate(self, agent: str, prompt: str, sortie: Path, references=()) -> Path:
        sortie = Path(sortie)
        sortie.parent.mkdir(parents=True, exist_ok=True)
        planche = "reference" in sortie.stem
        img = Image.new("RGB", (1024, 576) if planche else (768, 576), "#FDF9B4")
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([8, 8, img.width - 8, img.height - 8], radius=28, outline="black", width=6)
        police = _police(22)
        h = self.req.hero
        titre = f"Planche de référence : {h.prenom}" if planche else f"{sortie.stem} : {h.prenom}"
        d.text((30, 24), f"[MOCK] {titre}", fill="black", font=_police(26))
        xs = [160, 380, 600, 820] if planche else [384]
        for x in xs:
            _heros(d, x, 330, h.signes_distinctifs)
        if not planche:
            m = re.search(r"SCENE[^:\n]*:\s*\n?(.+)", prompt) or re.search(r"Scene:\s*(.+?)\.", prompt)
            scene = m.group(1).strip() if m else ""
            for i, ligne in enumerate(textwrap.wrap(scene, 55)[:3]):
                d.text((30, 470 + 28 * i), ligne, fill="#333333", font=police)
            if "-corr" in sortie.stem:
                d.text((560, 24), "corrigée", fill="#FF5F00", font=_police(26))
        img.save(sortie)
        ti = len(prompt) // 4 + 260 * len(list(references))
        self.compteur.ajouter(Appel(agent, "mock-" + self.config.image_model, "image", ti, 1290, 1, 0.0,
                                    round(ti * self.config.image_in_mtok / 1e6 + self.config.image_par_image, 5)))
        return sortie


def _police(taille: int):
    """DejaVu Sans (accents) si présente sur la machine, sinon la police intégrée de Pillow."""
    for nom in ("DejaVuSans.ttf", "Arial.ttf", "LiberationSans-Regular.ttf"):
        try:
            return ImageFont.truetype(nom, taille)
        except OSError:
            continue
    try:
        return ImageFont.load_default(size=taille)
    except TypeError:  # Pillow < 10.1
        return ImageFont.load_default()


def _heros(d: ImageDraw.ImageDraw, x: int, y: int, signes: list[str]) -> None:
    """Silhouette simple : tête, cheveux, lunettes rouges si elles font partie des signes distinctifs."""
    texte = " ".join(signes).lower()
    d.ellipse([x - 55, y - 170, x + 55, y - 60], fill="#E8B88A", outline="black", width=4)  # tête
    cheveux = "#5A3A22" if "brun" in texte else "#C0392B" if "roux" in texte else "#E6C25A" if "blond" in texte else "#222222"
    for dx in (-45, -15, 15, 45):
        d.ellipse([x + dx - 22, y - 195, x + dx + 22, y - 150], fill=cheveux, outline="black", width=3)
    if "lunettes" in texte:
        for dx in (-22, 22):
            d.ellipse([x + dx - 17, y - 132, x + dx + 17, y - 98], outline="#E0262B", width=6)
    d.arc([x - 22, y - 95, x + 22, y - 70], 20, 160, fill="black", width=4)  # sourire
    d.rounded_rectangle([x - 50, y - 60, x + 50, y + 70], radius=18, fill="#2B5DB8", outline="black", width=4)
    d.line([x - 25, y + 70, x - 30, y + 120], fill="black", width=10)
    d.line([x + 25, y + 70, x + 30, y + 120], fill="black", width=10)
