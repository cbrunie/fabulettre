"""Faux clients déterministes : tout le pipeline tourne sans réseau ni clé (démo de secours, tests).

Le score monte d'une itération à l'autre (68 -> 79 -> 88), les remarques visent des agents précis,
le chapitre est découpé en 7 cases (une image par case), le Gardien refuse une fois la case c2,
et les images sont des PNG de remplacement (Pillow).
Les coûts sont SIMULÉS (tokens estimés à 4 caractères/token, tarifs de .env.example).
"""
from __future__ import annotations

import json
import re
import textwrap
import threading
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from .llm import Appel, Compteur, Config
from .schemas import ChapterRequest, Proche

ANIMAUX = (r"\b(chat|chatte|chien|chienne|chiot|lapin|hamster|cochon d'inde|souris|perroquet|tortue|poisson|cheval"
           r"|poney|renard|hibou|chouette|dragon|animal|compagnon)\b")
PAIRS = r"\b(copain|copine|ami|amie|frère|frere|sœur|soeur|cousin|cousine|jumeau|jumelle)\b"
FEMININ = r"\b(sœur|soeur|copine|amie|cousine|jumelle|mamie|grand-mère|maman|mère|tante|maîtresse|reine|fille)\b"
DECORS = {  # décor du mock selon l'univers (Léo, medieval, reste identique)
    "medieval": {"sol": "le sol de la tour", "nuit": "le château", "sous": "sous le château",
                 "couloir": "couloir secret sous la tour", "objet": "son bouclier en bois"},
    "ninja": {"sol": "le sol du dojo", "nuit": "le temple", "sous": "sous le temple",
              "couloir": "couloir secret sous le dojo", "objet": "son bâton de bambou"},
    "espace": {"sol": "le plancher de la soute", "nuit": "la station", "sous": "sous la soute",
               "couloir": "couloir secret sous la soute", "objet": "sa lampe de casque"},
    "aventure": {"sol": "le sol de la cabane", "nuit": "la jungle", "sous": "sous la cabane",
                 "couloir": "couloir secret sous la cabane", "objet": "sa loupe"},
    "vie_quotidienne": {"sol": "le plancher du grenier", "nuit": "la maison", "sous": "sous la maison",
                        "couloir": "couloir secret sous le grenier", "objet": "sa lampe de poche"},
}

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
      "probleme": "Case c1 : ombres trop dures, loin de la ligne claire.",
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
        self.refusees: set[str] = set()
        self._verrou = threading.Lock()  # le Gardien est appelé depuis le pool d'images

    def complete(self, agent: str, system: str, user: str, images=(), review: bool = False, **_) -> str:
        with self._verrou:
            k = self.nb[agent] = self.nb.get(agent, 0) + 1
        time.sleep(self.delai)
        reponse = self.gardien_heros(user) if agent == "gardien_heros" else getattr(self, agent)(k)
        sortie = json.dumps(reponse, ensure_ascii=False)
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

    def _proche(self, motif: str, sauf: tuple = ()) -> Proche | None:
        return next((pr for pr in self.h.proches if pr.nom not in sauf and re.search(motif, pr.role.lower())), None)

    @property
    def casting(self) -> dict:
        """Distribue les rôles du mock d'après le RÔLE et le genre des proches, pas leur ordre dans la liste :
        `ami` = copain, frère ou sœur (sinon un autre proche humain), `animal` = le compagnon."""
        prefs = self.h.preferences or {}
        bete = self._proche(ANIMAUX)
        comp = prefs.get("compagnon") if isinstance(prefs.get("compagnon"), dict) else None
        animal = bete.nom if bete else (comp or {}).get("nom") or "Moustache"
        espece = (bete.role if bete else (comp or {}).get("espece") or "chat").lower()
        humains = tuple(pr.nom for pr in self.h.proches if not re.search(ANIMAUX, pr.role.lower()))
        ami = self._proche(PAIRS, sauf=(animal,)) or next((pr for pr in self.h.proches if pr.nom in humains), None)
        ami_f = bool(ami and re.search(FEMININ, ami.role.lower()))
        heros_f = prefs.get("accord") == "elle" or bool(re.match(r"\s*(petite\s+)?fille\b", self.h.apparence.lower()))
        cri = ("miaule", "MIAOU") if "chat" in espece else ("aboie", "OUAF") if "chien" in espece else \
            ("pousse un petit cri", "HOP")
        return {"ami": ami.nom if ami else "Tom", "animal": animal,
                "il": "elle" if heros_f else "il", "Il_ami": "Elle" if ami_f else "Il", "il_ami": "elle" if ami_f
                else "il", "cri": cri[0], "onomatopee": cri[1], **DECORS.get(self.h.univers, DECORS["medieval"])}

    def _choix(self) -> str:
        if self.req.choix:
            return self.req.choix.valeur
        return "partir à l'aventure"

    # --- agents --------------------------------------------------------------
    def _cases(self):
        """Découpage commun au Scénariste et au Rédacteur : 7 cases, dont une sans le héros (gros plan)."""
        c = self.casting
        p, ami, animal = self.h.prenom, c["ami"], c["animal"]
        yeux = "ses yeux brillent derrière ses lunettes" if any("lunettes" in s for s in self.h.signes_distinctifs) \
            else "ses yeux brillent"
        return [
            ("c1", f"{p} et {ami} devant une trappe ouverte dans {c['sol']}, {animal} assis à côté",
             "plan_large", [p, ami, animal]),
            ("c2", f"{p} descend l'escalier de pierre, une petite lanterne à la main", "plan_moyen", [p]),
            ("c3", f"{ami} suit {p} en tremblant, {c['il_ami']} serre {c['objet']}", "plan_moyen", [p, ami]),
            ("c4", f"Gros plan sur une clé dorée qui brille dans la poussière, la patte de {animal} posée dessus",
             "gros_plan", [animal]),
            ("c5", f"{p} ramasse la clé, {yeux}", "gros_plan", [p]),
            ("c6", f"{p}, {ami} et {animal} découvrent une porte aux trois serrures au fond du couloir",
             "contre_plongee", [p, ami, animal]),
            ("c7", f"{animal} renifle des traces de pattes qui partent dans le noir, {p} les regarde",
             "plongee", [p, animal]),
        ]

    def scenariste(self, k):
        c = self.casting
        p, ami, animal = self.h.prenom, c["ami"], c["animal"]
        debut = (f"{p} choisit de {self._choix().lower()}." if self.req.choix
                 else f"Premier chapitre : {p} découvre une trappe.")
        return {
            "titre": f"{p} et le passage secret",
            "resume": f"{debut} Avec {ami} et {animal}, {c['il']} trouve un indice.",
            "scenes": [{"id": f"s{i}", "scene": sc, "cadrage": cad, "personnages": pers}
                       for i, (_, sc, cad, pers) in enumerate(self._cases(), 1)],
            "options_suite": ["Ouvrir la porte avec la clé dorée", "Suivre les traces de pattes"],
            "enigme": {"type": "code_secret", "consigne": "Remplace chaque chiffre par la lettre de l'alphabet.",
                       "contenu": "3 12 5", "solution": "CLE"},
        }

    def _texte(self, court: bool):
        """Chapitre en planches. `court=False` : version du Rédacteur, trop dure pour le niveau ;
        `court=True` : version adaptée (répliques de 2 à 4 mots, graphèmes simples)."""
        c = self.casting
        p, ami, animal = self.h.prenom, c["ami"], c["animal"]
        # Au chapitre 1 il n'y a pas encore de choix : on ne fait pas dire « X a choisi ».
        intro = f"{p} a choisi : {self._choix().lower()}. " if self.req.choix else ""
        lecteur = self.h.co_lecteurs[0] if self.h.co_lecteurs else None

        def b(qui, texte, typ="parole"):
            return {"personnage": qui, "voix": "enfant", "lecteur": lecteur if qui == ami else None,
                    "type": typ, "texte": texte}

        dialogues = {  # case -> (cartouche lu par le parent, bulles lues par l'enfant, onomatopée)
            "c1": (f"{intro}La nuit tombe sur {c['nuit']}, et la trappe grince.",
                   [b(p, "On y va !" if court else
                      "On y va tout de suite, mystérieusement, sans faire le moindre bruit !")], "CRRIII"),
            "c2": ("L'escalier descend, descend, descend. Il fait de plus en plus sombre, et ça sent le vieux fromage.",
                   [b(p, "Tu as vu ?", "chuchote")], ""),
            "c3": (f"{ami} avale sa dernière bouchée de pain. {c['Il_ami']} tremble un peu, mais {c['il_ami']} ne lâche pas {p}.",
                   [b(ami, "Je te suis !")], ""),
            "c4": (f"En bas, quelque chose brille dans la poussière. {animal} pose la patte dessus et {c['cri']} une fois.",
                   [], c["onomatopee"]),
            "c5": ("C'est une clé dorée, toute petite et toute chaude, comme si quelqu'un venait de la perdre.",
                   [b(p, "Une clé ! À qui ?" if court else "Une clé extraordinaire ! Mais à qui appartient-elle ?")],
                   ""),
            "c6": ("Au fond du couloir, une porte attend. Elle a trois serrures et une drôle de poignée.",
                   [b(p, "Qui est là ?", "chuchote"),
                    {"personnage": "Voix derrière la porte", "voix": "parent", "type": "cri",
                     "texte": "Qui ose descendre dans mon couloir à cette heure-ci ?"},
                    b(p, "Pas si vite !")], "TOC TOC"),
            "c7": (f"Par terre, des traces de pattes filent dans le noir. {animal} les renifle, la queue en l'air.",
                   [b(p, "Chut, Moustache !" if animal == "Moustache" else f"Chut, {animal} !", "chuchote")], ""),
        }
        cases = [{"id": cid, "scene": sc, "cadrage": cad, "personnages": pers, "cartouche": dialogues[cid][0],
                  "bulles": dialogues[cid][1], "onomatopee": dialogues[cid][2]}
                 for cid, sc, cad, pers in self._cases()]
        return {
            "titre": f"{p} et le passage secret",
            "accroche": f"{p} a choisi : {self._choix()} !" if self.req.choix else f"Une nouvelle aventure commence pour {p} !",
            "planches": [{"page": 1, "gabarit": "ouverture", "cases": cases[:3]},
                         {"page": 2, "gabarit": "4-cases", "cases": cases[3:]}],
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

    def gardien_heros(self, prompt: str):
        """Déterministe malgré le parallélisme : la case c2 est refusée à sa première vérification."""
        signes = self.h.signes_distinctifs or ["signe distinctif"]
        m = re.search(r"ill-c\d+", prompt)
        cid = m.group(0) if m else ""
        with self._verrou:
            ko = cid == "ill-c2" and cid not in self.refusees
            self.refusees.add(cid)
        return {"conforme": not ko, "signes": {s: not (ko and i == 0) for i, s in enumerate(signes)},
                "style_respecte": True, "score_ressemblance": 6 if ko else 9,
                "correction": f"{signes[0]} absent : le dessiner bien visible, comme sur la référence." if ko else ""}

    def archiviste(self, k):
        m = (self.req.memoire.model_dump() if self.req.memoire else
             {"resume": "", "faits_etablis": [], "personnages": [], "objets": [], "lieux": [], "fils_ouverts": [],
              "niveau_courant": {"niveau": self.h.niveau, "ajustement": 0}})
        p, c = self.h.prenom, self.casting
        action = f"a choisi de {self._choix().lower()}" if self.req.choix else "a ouvert une trappe secrète"
        m["resume"] = (m["resume"] + f" Chapitre {self.req.chapitre_numero} : {p} {action} et a trouvé "
                       "une clé dorée devant une porte à trois serrures.").strip()
        m["faits_etablis"].append(f"{p} possède une clé dorée trouvée {c['sous']}")
        m["objets"].append("clé dorée")
        m["lieux"].append(c["couloir"])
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
