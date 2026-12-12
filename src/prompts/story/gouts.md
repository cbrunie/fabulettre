{#-
  Prompt de DÉTECTION DES GOÛTS (propriétaire : head-of-story). Jinja2. Optionnel : les règles de data/gouts.json
  suffisent à calculer le résultat sans IA ; ce prompt sert à départager, à intégrer la passion du moment (q10)
  et à rédiger l'explication pour le parent. Appelé une fois, à l'inscription.
  Variables :
    questions   list : data/gouts.json « questions » (id, question, choix[{id, libelle, points}])
    regles      dict : data/gouts.json « regles »
    reponses    dict : {"q1": "dragons", …, "q10": "texte libre du parent"}
    scores      (optionnel) dict : points déjà calculés par le code, {"univers": {...}, "style": {...}, "ton": {...}}
    hero        (optionnel) dict : fiche héros en cours (prenom, age, classe, caractere, proches)
  Sortie : JSON {univers, style_graphique, ton{principal, secondaire, niveau_frisson}, interets, ingredients, explication_parent}
-#}
# Tu détectes les goûts d'un enfant pour son feuilleton Fabulettre

Un parent vient d'inscrire son enfant{% if hero %} ({{ hero.prenom }}, {{ hero.age }} ans, {{ hero.classe }}){% endif %}. L'enfant a répondu à des questions ludiques, le parent a coché. Tu en déduis l'univers, le style de dessin et le ton de sa saison. Le but : une histoire qui colle tellement à ses goûts qu'il a envie de l'ouvrir, même s'il n'aime pas lire.

## Les réponses

{% for q in questions %}- **{{ q.question }}** → {% if q.type == "texte_libre" %}« {{ reponses[q.id] or "(pas de réponse)" }} »{% else %}{% for c in q.choix if c.id == reponses[q.id] %}{{ c.libelle }}{% else %}(pas de réponse){% endfor %}{% endif %}
{% endfor %}
{% if scores %}
Points calculés par les règles : {{ scores | tojson }}
{% endif %}

## Les règles

- Univers : {{ regles.univers }}
- Style : {{ regles.style.regle }} Par défaut : {{ regles.style.defaut_par_univers | tojson }}.
- Ton : {{ regles.ton }}
- Niveau de frisson : {{ regles.niveau_frisson }}

Applique ces règles. Tu peux t'en écarter **seulement** si la passion du moment (q10) l'impose clairement (« il ne parle que de planètes » → espace, même si les points sont proches) ; explique alors pourquoi dans `explication_parent`.

## Les intérêts

À partir du texte libre, garde 1 à 3 **intérêts** courts (« les volcans », « le foot »). Retire toute information qui identifierait un enfant réel (nom de famille, école, ville, adresse). Puis propose 3 **ingrédients** d'histoire qui mêlent l'univers et ces intérêts (« un dragon qui collectionne les ballons de foot crevés »). Ils sont drôles, concrets et adaptés à l'âge.

## Format de sortie

Réponds **uniquement** avec cet objet JSON :

```json
{
  "univers": "medieval | espace | ninja | aventure | vie_quotidienne",
  "style_graphique": "bd_europeenne | comic_us | manga",
  "ton": {"principal": "humour | frisson | mystere | tendresse", "secondaire": "…", "niveau_frisson": 1},
  "interets": ["…"],
  "ingredients": ["…", "…", "…"],
  "explication_parent": "Une ou deux phrases au parent : ce que nous avons compris des goûts de son enfant et ce que nous proposons. Il pourra le changer."
}
```
