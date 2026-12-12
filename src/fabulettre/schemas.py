"""Modèles pydantic conformes à docs/CONTRATS.md (v1).

Changer un champ ici = changer le contrat = nouvelle entrée dans team/memory/decisions.md.
Les champs inconnus sont ignorés (tolérance aux sorties des modèles et aux fichiers de data/).
"""
from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field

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
    duree_s: float = 0.0
    appels_ia: int = 0
    tokens: Tokens = Field(default_factory=Tokens)
    images: int = 0


class Generation(BaseModel):
    iterations: list[Iteration] = Field(default_factory=list)
    iteration_retenue: int
    statut: Literal["pret_a_relire", "a_arbitrer"]
    cout_eur: float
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


class ChapterText(BaseModel):
    """Sortie du Rédacteur et de l'Adaptateur (sous-ensemble de Chapter, interne au pipeline)."""
    titre: str
    accroche: str
    blocs: list[Bloc]
    options_suite: list[str] = Field(default_factory=list)
    enigme: Optional[Enigme] = None


class Chapter(BaseModel):
    titre: str
    accroche: str
    blocs: list[Bloc]
    illustrations: list[Illustration]
    options_suite: list[str]
    enigme: Optional[Enigme] = None
    memoire: Memoire
    evaluation: Evaluation
    generation: Generation
