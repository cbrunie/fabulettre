"""Clients d'IA : texte (Anthropic) et image (Gemini REST), avec compteur de coût.

Clés lues UNIQUEMENT dans l'environnement (ANTHROPIC_API_KEY, GEMINI_API_KEY) ; un fichier .env
à la racine est chargé s'il existe (il est ignoré par git). Modèles et tarifs : voir .env.example.
Les SDK sont importés à la demande : le mode --mock tourne sans eux et sans réseau.
"""
from __future__ import annotations

import base64
import json
import os
import re
import threading
import time
from dataclasses import asdict, dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def charger_env() -> None:
    """Charge ROOT/.env s'il existe, sans écraser les variables déjà définies."""
    if not (ROOT / ".env").exists():
        return
    try:
        from dotenv import load_dotenv
    except ImportError:
        return
    load_dotenv(ROOT / ".env", override=False)


def _f(nom: str, defaut: float) -> float:
    return float(os.environ.get(nom, defaut))


@dataclass
class Config:
    text_model: str
    review_model: str
    image_model: str
    # Tarifs en euros (à vérifier sur les grilles officielles le jour J, convertis depuis l'USD).
    text_in_mtok: float
    text_out_mtok: float
    review_in_mtok: float
    review_out_mtok: float
    image_in_mtok: float
    image_par_image: float
    image_aspect_ratio: str = ""

    @classmethod
    def depuis_env(cls) -> "Config":
        charger_env()
        text_model = os.environ.get("TEXT_MODEL", "claude-sonnet-5-5")
        return cls(
            text_model=text_model,
            review_model=os.environ.get("REVIEW_MODEL", text_model),
            # « Nano Banana » = gemini-2.5-flash-image (nom public de Google AI Studio) : à confirmer
            # le jour J, une version plus récente peut exister. Configurable via IMAGE_MODEL.
            image_model=os.environ.get("IMAGE_MODEL", "gemini-2.5-flash-image"),
            text_in_mtok=_f("TEXT_PRICE_IN_EUR_PER_MTOK", 2.8),
            text_out_mtok=_f("TEXT_PRICE_OUT_EUR_PER_MTOK", 14.0),
            review_in_mtok=_f("REVIEW_PRICE_IN_EUR_PER_MTOK", _f("TEXT_PRICE_IN_EUR_PER_MTOK", 2.8)),
            review_out_mtok=_f("REVIEW_PRICE_OUT_EUR_PER_MTOK", _f("TEXT_PRICE_OUT_EUR_PER_MTOK", 14.0)),
            image_in_mtok=_f("IMAGE_PRICE_IN_EUR_PER_MTOK", 0.28),
            image_par_image=_f("IMAGE_PRICE_EUR_PER_IMAGE", 0.036),
            image_aspect_ratio=os.environ.get("IMAGE_ASPECT_RATIO", ""),
        )


# --- Compteur ----------------------------------------------------------------
@dataclass
class Appel:
    agent: str
    modele: str
    type: str  # "texte" | "image"
    tokens_entree: int = 0
    tokens_sortie: int = 0
    images: int = 0
    duree_s: float = 0.0
    cout_eur: float = 0.0


@dataclass
class Compteur:
    appels: list[Appel] = field(default_factory=list)
    _verrou: threading.Lock = field(default_factory=threading.Lock, repr=False, compare=False)

    def ajouter(self, appel: Appel) -> None:  # appelé depuis le pool d'images : protégé
        with self._verrou:
            self.appels.append(appel)

    def totaux(self, depuis: int = 0) -> dict:
        a = self.appels[depuis:]
        return {
            "cout_eur": round(sum(x.cout_eur for x in a), 4),
            "cout_texte_eur": round(sum(x.cout_eur for x in a if x.type != "image"), 4),
            "cout_images_eur": round(sum(x.cout_eur for x in a if x.type == "image"), 4),
            "duree_s": round(sum(x.duree_s for x in a), 2),
            "appels_ia": len(a),
            "tokens": {"entree": sum(x.tokens_entree for x in a), "sortie": sum(x.tokens_sortie for x in a)},
            "images": sum(x.images for x in a),
        }

    def export(self) -> list[dict]:
        return [asdict(x) for x in self.appels]


# --- Utilitaires -------------------------------------------------------------
def extraire_json(texte: str):
    """Extrait le premier objet JSON d'une réponse (tolère ```json ... ``` et le texte autour)."""
    m = re.search(r"```(?:json)?\s*(\{.*\})\s*```", texte, re.S)
    brut = m.group(1) if m else texte[texte.find("{"): texte.rfind("}") + 1]
    return json.loads(brut)


def _b64(chemin: Path) -> str:
    return base64.b64encode(Path(chemin).read_bytes()).decode()


def _mime(chemin: Path) -> str:
    return "image/jpeg" if Path(chemin).suffix.lower() in (".jpg", ".jpeg") else "image/png"


# --- Client texte : Anthropic -----------------------------------------------
class AnthropicText:
    def __init__(self, config: Config, compteur: Compteur):
        if not os.environ.get("ANTHROPIC_API_KEY"):
            raise RuntimeError("ANTHROPIC_API_KEY absente de l'environnement (voir .env.example) ou utilisez --mock.")
        import anthropic  # import à la demande

        self.client = anthropic.Anthropic()  # lit ANTHROPIC_API_KEY ; 2 relances automatiques
        self.config, self.compteur = config, compteur

    def complete(self, agent: str, system: str, user: str, images: list[Path] = (),
                 review: bool = False, max_tokens: int = 4096) -> str:
        c = self.config
        modele = c.review_model if review else c.text_model
        contenu = [{"type": "image", "source": {"type": "base64", "media_type": _mime(p), "data": _b64(p)}}
                   for p in images]
        contenu.append({"type": "text", "text": user})
        t0 = time.monotonic()
        rep = self.client.messages.create(model=modele, max_tokens=max_tokens, system=system,
                                          messages=[{"role": "user", "content": contenu}])
        ti, to = rep.usage.input_tokens, rep.usage.output_tokens
        pin, pout = (c.review_in_mtok, c.review_out_mtok) if review else (c.text_in_mtok, c.text_out_mtok)
        self.compteur.ajouter(Appel(agent, modele, "texte", ti, to, 0, round(time.monotonic() - t0, 2),
                                    round((ti * pin + to * pout) / 1e6, 5)))
        return "".join(b.text for b in rep.content if getattr(b, "type", "") == "text")


# --- Client image : Gemini (REST generativelanguage.googleapis.com) -----------
class GeminiImage:
    URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

    def __init__(self, config: Config, compteur: Compteur):
        self.cle = os.environ.get("GEMINI_API_KEY")
        if not self.cle:
            raise RuntimeError("GEMINI_API_KEY absente de l'environnement (voir .env.example) ou utilisez --mock.")
        import httpx  # import à la demande

        self.http = httpx.Client(timeout=120)
        self.config, self.compteur = config, compteur

    def generate(self, agent: str, prompt: str, sortie: Path, references: list[Path] = ()) -> Path:
        """Génère une image. `references` : fiche du héros + illustrations précédentes (cohérence)."""
        c = self.config
        parts = [{"inlineData": {"mimeType": _mime(p), "data": _b64(p)}} for p in references if Path(p).exists()]
        parts.append({"text": prompt})
        corps = {"contents": [{"role": "user", "parts": parts}],
                 "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]}}
        if c.image_aspect_ratio:
            corps["generationConfig"]["imageConfig"] = {"aspectRatio": c.image_aspect_ratio}
        t0 = time.monotonic()
        derniere_erreur = None
        for _ in range(2):  # une relance si pas d'image renvoyée
            r = self.http.post(self.URL.format(model=c.image_model), json=corps,
                               headers={"x-goog-api-key": self.cle})
            r.raise_for_status()
            data = r.json()
            usage = data.get("usageMetadata", {})
            ti = usage.get("promptTokenCount", 0)
            images = [p["inlineData"]["data"] for cand in data.get("candidates", [])
                      for p in cand.get("content", {}).get("parts", []) if "inlineData" in p]
            if images:
                sortie.parent.mkdir(parents=True, exist_ok=True)
                sortie.write_bytes(base64.b64decode(images[0]))
                self.compteur.ajouter(Appel(agent, c.image_model, "image", ti, usage.get("candidatesTokenCount", 0),
                                            1, round(time.monotonic() - t0, 2),
                                            round(ti * c.image_in_mtok / 1e6 + c.image_par_image, 5)))
                return sortie
            derniere_erreur = json.dumps(data)[:300]
        raise RuntimeError(f"Gemini n'a pas renvoyé d'image : {derniere_erreur}")


def clients_reels(compteur: Compteur):
    config = Config.depuis_env()
    return AnthropicText(config, compteur), GeminiImage(config, compteur)
