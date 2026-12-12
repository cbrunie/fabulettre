"""Modèles pydantic conformes à docs/CONTRATS.md (v2 : découpage BD, issue #18).

Changer un champ ici = changer le contrat = nouvelle entrée dans team/memory/decisions.md.
Les champs inconnus sont ignorés (tolérance aux sorties des modèles et aux fichiers de data/).
"""
from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field, model_validator

Niveau = Literal["CP", "CE1", "CE2", "CM1", "CM2"]
Avis = Literal["trop_facile", "parfait", "trop_dur"]
AgentCible = Literal["scenariste", "redacteur", "adaptateur", "dessinateur"]
AGENTS_CIBLES: tuple[str, ...] = ("scenariste", "redacteur", "adaptateur", "dessinateur")


# --- Hero -------------------------------------------------------------------
class Proche(BaseModel):
    nom: str
    role: str = ""
    caractere: str = ""
    # Ajouts optionnels (présents dans data/heros/*.json) : utiles au Dessinateur.
    apparence: str = ""
    signes_distinctifs: list[str] = Field(default_factory=list)
    niveau: Optional[str] = None


class Hero(BaseModel):
    id: str
    prenom: str
    age: int
    classe: str
    niveau: Niveau
    niveau_description: str = ""
    apparence: str
    signes_distinctifs: list[str] = Field(default_factory=list)
    caractere: str = ""
    proches: list[Proche] = Field(default_factory=list)
    univers: str
    style_graphique: str
    co_lecteurs: list[str] = Field(default_factory=list)
    # Goûts et garde-fous saisis par le parent dans le formulaire (web/lib/fiche.ts) : ton, interets, mission,
    # compagnon, a_eviter, intensite, alerte_niveau… Dict libre : on conserve tout, le pipeline n'en lit que
    # quelques clés (pipeline.contexte -> variable `gouts` des prompts).
    preferences: Optional[dict] = None


# --- Memoire (Archiviste) ----------------------------------------------------
class PersonnageMemoire(BaseModel):
    nom: str
    caractere: str = ""
    etat: str = ""


class NiveauCourant(BaseModel):
    niveau: Niveau
    ajustement: Literal[-1, 0, 1] = 0


class Memoire(BaseModel):
    resume: str = ""
    faits_etablis: list[str] = Field(default_factory=list)
    personnages: list[PersonnageMemoire] = Field(default_factory=list)
    objets: list[str] = Field(default_factory=list)
    lieux: list[str] = Field(default_factory=list)
    fils_ouverts: list[str] = Field(default_factory=list)
    niveau_courant: NiveauCourant


# --- ChapterRequest (entrée) -------------------------------------------------
class Choix(BaseModel):
    type: Literal["option", "idee_libre"]
    valeur: str


class Reglages(BaseModel):
    score_min: int = Field(80, ge=0, le=100)
    iterations_max: int = Field(3, ge=1, le=10)


class ChapterRequest(BaseModel):
    hero: Hero
    chapitre_numero: int = Field(ge=1)
    chapitres_total: int = 12
    memoire: Optional[Memoire] = None
    options_proposees: list[str] = Field(default_factory=list)
    choix: Optional[Choix] = None
    avis: Optional[Avis] = None
    reglages: Reglages = Field(default_factory=Reglages)


# --- Evaluation (Relecteur) --------------------------------------------------
class Criteres(BaseModel):
    envie_de_lire: int = Field(0, ge=0, le=25)
    respect_du_choix: int = Field(0, ge=0, le=15)
    continuite: int = Field(0, ge=0, le=15)
    niveau_lecture: int = Field(0, ge=0, le=15)
    adequation_age: int = Field(0, ge=0, le=10)
    ressemblance_heros: int = Field(0, ge=0, le=10)
    style_graphique: int = Field(0, ge=0, le=10)


CRITERES_MAX: dict[str, int] = {
    "envie_de_lire": 25, "respect_du_choix": 15, "continuite": 15, "niveau_lecture": 15,
    "adequation_age": 10, "ressemblance_heros": 10, "style_graphique": 10,
}


class Remarque(BaseModel):
    critere: str
    agent_cible: AgentCible
    probleme: str
    correction: str = ""


class Evaluation(BaseModel):
    score: int = Field(ge=0, le=100)
    criteres: Criteres
    eliminatoire: bool = False
    remarques: list[Remarque] = Field(default_factory=list)


# --- Iteration / Generation --------------------------------------------------
class Tokens(BaseModel):
    entree: int = 0
    sortie: int = 0


class Iteration(BaseModel):
    n: int
    score: int
    criteres: Criteres
    remarques: list[Remarque] = Field(default_factory=list)
    agents_relances: list[AgentCible] = Field(default_factory=list)
    cout_eur: float = 0.0
    cout_texte_eur: float = 0.0   # appels texte et vision (agents, Gardien, Relecteur)
    cout_images_eur: float = 0.0  # générations d'images
    images_reutilisees: int = 0   # cases dont la scène n'a pas changé (cache, aucune image régénérée)
    economie_cache_eur: float = 0.0
    duree_s: float = 0.0
    appels_ia: int = 0
    tokens: Tokens = Field(default_factory=Tokens)
    images: int = 0


class Generation(BaseModel):
    iterations: list[Iteration] = Field(default_factory=list)
    iteration_retenue: int
    statut: Literal["pret_a_relire", "a_arbitrer"]
    cout_eur: float
    cout_texte_eur: float = 0.0
    cout_images_eur: float = 0.0
    duree_s: float
    appels_ia: int


# --- Chapter (sortie) --------------------------------------------------------
class Bloc(BaseModel):
    voix: Literal["parent", "enfant"]
    personnage: Optional[str] = None
    lecteur: Optional[str] = None
    texte: str


class Illustration(BaseModel):
    id: str
    scene: str
    prompt: str
    fichier: str = ""


class Enigme(BaseModel):
    type: str
    consigne: str
    contenu: str
    solution: str


class Bulle(BaseModel):
    personnage: str = ""
    voix: Literal["parent", "enfant"] = "enfant"
    lecteur: Optional[str] = None
    type: str = "parole"  # parole | pensee | cri | chuchote (tolérant : la mise en page normalise)
    texte: str


class Case(BaseModel):
    id: str = ""
    scene: str = ""
    cadrage: str = "plan_moyen"
    personnages: list[str] = Field(default_factory=list)
    illustration_id: str = ""
    cartouche: str = ""
    bulles: list[Bulle] = Field(default_factory=list)
    onomatopee: str = ""


class Planche(BaseModel):
    page: int = 1
    gabarit: str = ""
    cases: list[Case] = Field(default_factory=list)


def blocs_depuis_planches(planches: list[Planche]) -> list[Bloc]:
    """Ordre de lecture : pour chaque case, le cartouche (parent) puis les bulles."""
    blocs = []
    for pl in planches:
        for c in pl.cases:
            if c.cartouche.strip():
                blocs.append(Bloc(voix="parent", texte=c.cartouche))
            blocs += [Bloc(voix=b.voix, personnage=b.personnage or None, lecteur=b.lecteur, texte=b.texte)
                      for b in c.bulles if b.texte.strip()]
    return blocs


def planches_depuis_blocs(blocs: list[Bloc], par_planche: int = 4) -> list[Planche]:
    """Ancien format (blocs seuls) : un récit parent ouvre une case, les répliques suivantes y deviennent des bulles."""
    cases: list[Case] = []
    for b in blocs:
        if b.voix == "parent" or not cases:
            cases.append(Case(cartouche=b.texte if b.voix == "parent" else ""))
        if b.voix == "enfant" or (b.voix == "parent" and b.personnage):
            cases[-1].bulles.append(Bulle(personnage=b.personnage or "", voix=b.voix, lecteur=b.lecteur,
                                          texte=b.texte))
            if b.voix == "parent":
                cases[-1].cartouche = ""
    return [Planche(page=i // par_planche + 1, cases=cases[i:i + par_planche])
            for i in range(0, len(cases), par_planche)]


def numeroter_cases(planches: list[Planche]) -> None:
    """Ids uniques c1..cN dans l'ordre de lecture, et illustration_id = ill-<id> (une image par case)."""
    vus, k = set(), 0
    for pl in planches:
        for c in pl.cases:
            k += 1
            if not c.id or c.id in vus:
                c.id = f"c{k}"
            vus.add(c.id)
            c.illustration_id = c.illustration_id or f"ill-{c.id}"


class ChapterText(BaseModel):
    """Sortie du Rédacteur et de l'Adaptateur (sous-ensemble de Chapter, interne au pipeline).
    Les planches sont la source ; les blocs en sont dérivés (métriques, Relecteur). L'ancien format
    (blocs seuls, prompts de secours v1) est converti en planches."""
    titre: str
    accroche: str
    planches: list[Planche] = Field(default_factory=list)
    blocs: list[Bloc] = Field(default_factory=list)
    options_suite: list[str] = Field(default_factory=list)
    enigme: Optional[Enigme] = None

    @model_validator(mode="after")
    def _synchroniser(self):
        if not self.planches and self.blocs:
            self.planches = planches_depuis_blocs(self.blocs)
        numeroter_cases(self.planches)
        if self.planches:
            self.blocs = blocs_depuis_planches(self.planches)
        if not self.blocs:
            raise ValueError("ni planches ni blocs : chapitre vide")
        return self

    def cases(self) -> list[Case]:
        return [c for pl in self.planches for c in pl.cases]

    def sans_lecteur_heros(self, prenom: str) -> "ChapterText":
        """evals/metrics.py reconnaît le héros aux répliques SANS `lecteur` : une bulle lue par le héros lui-même
        (`"lecteur": "Léo"`) perd ce champ, sinon le héros compte 0 réplique. Les blocs sont redérivés."""
        p = prenom.strip().lower()
        for c in self.cases():
            for b in c.bulles:
                if b.lecteur and b.lecteur.strip().lower() == p:
                    b.lecteur = None
        for b in self.blocs:
            if b.lecteur and b.lecteur.strip().lower() == p:
                b.lecteur = None
        if self.planches:
            self.blocs = blocs_depuis_planches(self.planches)
        return self


class Chapter(BaseModel):
    titre: str
    accroche: str
    planches: list[Planche] = Field(default_factory=list)
    blocs: list[Bloc]
    illustrations: list[Illustration]
    options_suite: list[str]
    enigme: Optional[Enigme] = None
    memoire: Memoire
    evaluation: Evaluation
    generation: Generation
