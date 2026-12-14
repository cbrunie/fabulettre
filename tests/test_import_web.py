"""Vérifie l'import du site sur des fichiers de test sans télécharger les originaux Git LFS."""
import json

import pytest
from PIL import Image

from scripts import demo_import, form_prompts


def test_import_partiel_preserve_alias_et_decor(tmp_path, monkeypatch):
    dest = tmp_path / "img"
    dest.mkdir()
    monkeypatch.setattr(demo_import, "FORM", dest)
    manifeste = dest / "manifest.json"
    alias = {"fichier": "/lettres/leo-ch4/ill-c2.webp", "ratio": "7:4"}
    manifeste.write_text(json.dumps({"scene-leo-2": alias}), "utf-8")
    form_prompts.ecrire_manifeste_web([
        {"id": "niveau-N1", "fichier_png": "niveau-n1.png", "ratio": "1:1", "alt": "Lecture"},
        {"id": "deco-plume", "fichier_png": "deco-plume.png", "ratio": "1:1", "alt": "Plume"},
    ], manifeste)
    assert json.loads(manifeste.read_text("utf-8"))["scene-leo-2"] == alias
    assert "ill-c2" not in demo_import.cibles_formulaire()

    (dest / "deco-plume.webp").write_bytes(b"decor existant")
    (tmp_path / "deco-plume.png").write_bytes(b"fond magenta")
    (tmp_path / "inconnu.png").write_bytes(b"ne pas publier")
    Image.new("RGB", (1024, 1024), "white").save(tmp_path / "niveau-n1.png")
    demo_import.importer_site(tmp_path)
    assert (dest / "deco-plume.webp").read_bytes() == b"decor existant"
    assert not (dest / "inconnu.webp").exists()
    with Image.open(dest / "niveau-n1.webp") as image:
        assert image.format == "WEBP"
        assert image.size == (256, 256)


def test_pointeur_lfs_ne_remplace_pas_une_image(tmp_path):
    dest = tmp_path / "image.webp"
    dest.write_bytes(b"version publiee")
    with pytest.raises(ValueError, match="git lfs pull"):
        demo_import.ecrire_image_web(b"version https://git-lfs.github.com/spec/v1\n", dest, 256)
    assert dest.read_bytes() == b"version publiee"
