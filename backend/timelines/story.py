import re


MANIFEST = {
    "title": "Parallel Universe",
    "tagline": "One situation. Three realities. Let the multiverse answer back.",
    "mentor_pitch": (
        "Describe any moment, conflict, or impossible choice and the universe engine will generate "
        "alternate realities with different emotional logic, visual tone, and consequences."
    ),
    "input_prompt": "Tell the AI what situation should fracture reality.",
    "input_placeholder": (
        "Example: I discover my best friend leaked my startup idea the night before our launch."
    ),
    "generation_modes": [
        "Mercy timeline",
        "Power timeline",
        "Chaos timeline",
    ],
}

PALETTES = [
    ["#7bf1a8", "#57d6ff", "#08131d"],
    ["#ff7b72", "#ffc857", "#140b10"],
    ["#d4b5ff", "#7a5cff", "#050816"],
]

LENSES = [
    {
        "id": "mercy",
        "label": "Mercy Timeline",
        "title": "Mercy Prime",
        "theme": "Compassion guiding the fracture",
        "summary": "People choose repair over revenge, but every rescue has a cost.",
        "logic": "healing the relationship before the damage hardens into destiny",
    },
    {
        "id": "power",
        "label": "Power Timeline",
        "title": "Crown Velocity",
        "theme": "Control becomes the survival strategy",
        "summary": "You win fast, visibly, and with consequences that refuse to stay hidden.",
        "logic": "taking control before the world decides your role for you",
    },
    {
        "id": "chaos",
        "label": "Chaos Timeline",
        "title": "Glass Echo",
        "theme": "Uncertainty mutates into possibility",
        "summary": "Nothing feels stable, but the strange version of events reveals new futures.",
        "logic": "letting disruption uncover truths that order would have buried",
    },
]


def _normalize_text(value):
    return re.sub(r"\s+", " ", (value or "")).strip()


def _clip_text(value, limit=170):
    if len(value) <= limit:
        return value
    return f"{value[: limit - 3].rstrip()}..."


def _extract_focus(value):
    words = re.findall(r"[A-Za-z']+", value.lower())
    filtered = [word for word in words if len(word) > 3]
    if not filtered:
        return "the moment"
    return " ".join(filtered[:3])


def _build_consequences(situation, lens):
    focus = _extract_focus(situation)
    return [
        {
            "label": "Catalyst",
            "detail": f"In this branch, {situation}",
        },
        {
            "label": "World Reaction",
            "detail": f"The surrounding world reorganizes itself around {lens['logic']}.",
        },
        {
            "label": "Butterfly Effect",
            "detail": f"Within weeks, even minor details begin orbiting around {focus}.",
        },
    ]


def _build_universe(situation, lens, palette):
    focus = _extract_focus(situation)
    universe_name = f"{lens['title']}: {focus.title()}"
    return {
        "id": lens["id"],
        "name": universe_name,
        "theme": lens["theme"],
        "palette": palette,
        "summary": lens["summary"],
        "opening_scene": (
            f"A version of you steps into a skyline washed in neon static, carrying the weight of: "
            f"{_clip_text(situation, 140)}"
        ),
        "fork": (
            f"This universe is powered by {lens['logic']}, turning your situation into a new social rule."
        ),
        "signature": (
            f"The emotional signature of this branch is {lens['label'].lower()}, where {focus} becomes "
            "the center of gravity."
        ),
    }


def build_multiverse_payload(situation):
    normalized_situation = _normalize_text(situation)
    universes = [
        _build_universe(normalized_situation, lens, PALETTES[index])
        for index, lens in enumerate(LENSES)
    ]
    selected_universe = universes[0]

    return {
        "situation": normalized_situation,
        "prompt_summary": f"Multiverse generated from: {_clip_text(normalized_situation, 120)}",
        "selected_universe": selected_universe,
        "alternate_universes": universes[1:],
        "consequences": _build_consequences(normalized_situation, LENSES[0]),
        "mentor_note": (
            "This version reads like an AI world-builder: grounded in the user's premise, but stylized "
            "into emotionally distinct realities."
        ),
        "multiverse": universes,
    }
