#!/usr/bin/env python3
"""Dix décors inventés uniquement par fiche (aucun code de dessin) : la preuve que le moteur Roblox sait construire
n'importe quel lieu décrit par l'histoire. Écrit banc/decors-demo.json = { decors, plans }.

    python3 cartoon/banc/faire_decors.py
    node cartoon/plan.mjs cartoon/banc/decors-demo.json /tmp/decors      (une image par plan)
"""
import json
from pathlib import Path

def o(t, p=None, **k):
    d = {"t": t}
    if p is not None: d["p"] = p
    d.update(k); return d

D = {}

# 1. La salle de classe
D["classe"] = {"piece": {"l": 10, "p": 9, "h": 3.4, "mur": "#cfe8d6", "sol": "#e3ae6e", "solMotif": "parquet"}, "objets": [
    o("tableau", [0, 1.9, -4.4], txt="RULE N°1"), o("horloge", [3.6, 2.7, -4.42]),
    o("bureau", [-3.2, 0, -3.2], c="#c98d50"), o("plante", [-4.4, 0, -4.0], s=2),
    o("rangee", [-2.6, 0, -1.4], n=3, pas=[2.6, 0, 0], de=o("pupitre")), o("rangee", [-2.6, 0, 0.6], n=3, pas=[2.6, 0, 0], de=o("pupitre")), o("rangee", [-2.6, 0, 2.6], n=3, pas=[2.6, 0, 0], de=o("pupitre")),
    o("fenetre", [-4.96, 1.9, -1.5], rot=[0, 90, 0], s=1.3), o("fenetre", [-4.96, 1.9, 1.8], rot=[0, 90, 0], s=1.3),
    o("casier", [4.7, 0, 1.5], rot=[0, -90, 0]), o("pancarte", [4.94, 2.4, -2.2], rot=[0, -90, 0], s=[1.8, 0.9, 1], txt="A+|CLUB", c="#f6c21f", encre="#20222a")]}

# 2. Le couloir de l'école
D["couloir"] = {"piece": {"l": 5, "p": 18, "h": 3.4, "mur": "#f1ece2", "sol": "#ffffff", "solMotif": "damier", "sol2": "#9fb0c8"}, "objets": [
    o("rangee", [-2.2, 0, -7], n=5, pas=[0, 0, 3.2], rot=[0, 0, 0], de=o("casier", rot=[0, 90, 0], c="#e3342b")),
    o("rangee", [2.2, 0, -7], n=5, pas=[0, 0, 3.2], de=o("casier", rot=[0, -90, 0], c="#2f7fd0")),
    o("porte", [0, 0, -8.9], c="#3fae5a", s=1.3), o("pancarte", [0, 3.0, -8.85], s=[1.6, 0.45, 1], txt="EXIT", c="#3fae5a", encre="#ffffff"),
    o("rangee", [0, 3.36, -6], n=4, pas=[0, 0, 4], de=o("boite", s=[1.4, 0.06, 0.5], c="#ffffff", emi=1.2)),
    o("plante", [1.6, 0, 7.6], s=2.2), o("banc", [-1.5, 0, 6.5], rot=[0, 90, 0])]}

# 3. La cave
D["cave"] = {"piece": {"l": 9, "p": 10, "h": 3.0, "mur": "#8a5a4a", "motif": "briques", "mur2": "#5a3a32", "sol": "#7a8292", "solMotif": "dalles", "sol2": "#4f5664", "plafond": "#3a2a26"}, "lumiere": "nuit", "objets": [
    o("escalier", [-3.2, 0, -2.2], n=9, c="#8a6a4a"), o("etagere", [2.6, 0, -4.6]), o("etagere", [-0.4, 0, -4.6]),
    o("semis", n=7, zone=[1.0, -3.4, 4.0, 1.5], de=o("caisse"), ech=[0.7, 1.3], graine="cv"), o("tonneau", [-3.6, 0, 2.6]), o("tonneau", [-3.0, 0, 3.4], s=0.9),
    o("lumiere", [0, 2.6, 0.5], c="#ffcf8a", lum=9, portee=10), o("cylindre", [0, 2.86, 0.5], r=0.2, r2=0.34, h=0.28, c="#f6c21f", emi=1.2),
    o("coffre", [3.4, 0, 3.4], rot=[0, -40, 0]), o("cristal", [-1.2, 0, -3.6], c="#7ae0ff", s=0.7)]}

# 4. La rue commerçante : l'objet « rue » pose toute la ville d'un coup (voir DECORS.md, « Le niveau de finition »)
D["rue"] = {"ciel": ["#6fb1ee", "#e3f1ff"], "brume": ["#d5e6f7", 30, 110], "sol": {"c": "#8fcf70"}, "nuages": True, "objets": [
    o("rue", txt="CANDY|BANK|GAMES|PIZZA|BOOKS|PETS|TOYS"), o("panneau", [-2.6, 0, -1.2], txt="OPEN|24/7", c="#f6c21f")]}

# 5. Le volcan
D["volcan"] = {"ciel": ["#2a0f14", "#b8402a"], "brume": ["#5a1f1a", 14, 60], "sol": {"c": "#3a2c2a"}, "lumiere": "lave", "objets": [
    o("volcan", [0, 0, -16], s=2.2), o("volcan", [-18, 0, -26], s=1.4), o("montagne", [16, 0, -24], c="#4a3a36", c2="#6b4a44"),
    o("lave", [0, 0, -3.5], s=[30, 1, 3]), o("lave", [-7, 0, 3], s=[5, 1, 5]), o("pont", [0, 0.1, -3.5], c="#6b4a2e"),
    o("semis", n=14, zone=[-9, -9, 9, 6], de=o("rocher", c="#4f4340"), ech=[0.6, 2.2], graine="vo"), o("feu", [3.2, 0, 1.2]), o("cristal", [-3.4, 0, 1.6], c="#ff8a3a"),
    o("panneau", [2.2, 0, -1.2], txt="DANGER", c="#f6c21f")]}

# 6. Le fond de la mer
D["fondMarin"] = {"ciel": ["#0b3d6b", "#2fb5d5"], "brume": ["#1f8fb5", 6, 34], "sol": {"c": "#e9d6a8"}, "lumiere": "eau", "objets": [
    o("semis", n=12, zone=[-9, -10, 9, 3], de=o("corail"), ech=[0.8, 2.0], graine="co1"), o("semis", n=8, zone=[-9, -10, 9, 3], de=o("corail", c="#f6a21f"), ech=[0.7, 1.6], graine="co2"),
    o("semis", n=16, zone=[-10, -10, 10, 4], de=o("algue"), ech=[0.8, 1.8], graine="al"), o("semis", n=9, zone=[-9, -9, 9, 4], de=o("rocher", c="#7a8fa3"), ech=[0.6, 2.4], graine="ro"),
    o("bulles", [0, 0, -1], n=26), o("bulles", [-4, 0, -5], n=16), o("poisson", [-1, 2.6, -3.5]), o("poisson", [2, 3.4, -6], c="#f08ab0", s=1.4), o("poisson", [0, 1.6, -1.5], c="#ffd23f", s=0.7),
    o("coffre", [2.6, 0, -1.6], rot=[0, -30, 0], s=1.3), o("colonne", [-3.6, 0, -4]), o("colonne", [-5.2, -1.2, -5.5], rot=[0, 0, 70]), o("arche", [4.5, 0, -7], c="#b9c8c2")]}

# 7. La Lune
D["lune"] = {"ciel": ["#03030c", "#0b1030"], "sol": {"c": "#b9c0cc"}, "lumiere": "espace", "etoiles": True, "objets": [
    o("planete", [14, 16, -40], s=3, c="#3f8ae0", c2="#8fd0f5"), o("fusee", [-3.4, 0, -3.2], s=1.3), o("ovni", [3.5, 4.2, -5], anim="flotte"),
    o("semis", n=10, zone=[-9, -9, 9, 5], de=o("sphere", r=1.1, s=[1, 0.12, 1], c="#9aa3b3"), ech=[0.5, 1.8], graine="cr"), o("semis", n=10, zone=[-9, -9, 9, 5], de=o("rocher", c="#9aa3b3"), ech=[0.4, 1.5], graine="lr"),
    o("colline", [0, 0, -22], c="#aab2c0", s=1.6), o("panneau", [2.4, 0, -0.8], txt="MOON|TOWN", c="#f4f4f6"), o("cristal", [-1.6, 0, 1.4], c="#b08aff", s=0.8)]}

# 8. La ville dans les nuages
D["nuages"] = {"ciel": ["#7fb6ff", "#ffd9ec"], "brume": ["#ffe6f2", 26, 90], "sol": False, "objets": [
    o("ile", [0, -1.2, 0], s=4.8), o("ile", [-13, 1.5, -12], s=2.6), o("ile", [13, 3.0, -15], s=2.8), o("ile", [0, 5, -30], s=4),
    o("maison", [-13, 2.2, -12], s=0.9, c="#ffd1e6", c2="#a55eea"), o("tour", [13, 3.8, -15], s=0.9, c="#fff6d0", c2="#f08ab0"), o("chateau", [0, 6.1, -30], s=1.2, c="#f4f4f6", c2="#7ad0ff"),
    o("pont", [-6.4, 0.3, -6.2], rot=[10, 45, 0], s=[1, 1, 1.9]), o("arcenciel", [0, -2, -40], s=5),
    o("semis", n=14, zone=[-26, -40, 26, -6], de=o("nuage", p=[0, -4, 0]), ech=[2, 5], graine="nu"), o("semis", n=8, zone=[-22, -30, 22, 8], de=o("nuage", p=[0, 9, 0]), ech=[1.5, 3], graine="nh"),
    o("arbre", [3.6, 0, -2.6], c="#f08ab0", s=0.9), o("arbre", [-4.2, 0, 1.6], c="#f6c21f", s=0.8), o("banc", [2.8, 0, 1.8], rot=[0, -30, 0]), o("fleurs", [-1.6, 0, 2.6], n=9)]}

# 9. Le pays des bonbons
D["bonbons"] = {"ciel": ["#ff9fd0", "#fff0f8"], "brume": ["#ffe0f0", 20, 70], "sol": {"c": "#ffd1e6", "motif": "pois", "c2": "#ffffff", "rep": 40}, "nuages": True, "objets": [
    o("semis", n=12, zone=[-10, -12, 10, 3], de=o("sucette"), ech=[1.0, 2.6], graine="su"), o("semis", n=7, zone=[-10, -12, 10, 3], de=o("sucette", c="#7ad0ff"), ech=[1.0, 2.4], graine="s2"),
    o("semis", n=10, zone=[-8, -9, 8, -1.5], de=o("bonbon"), ech=[0.8, 1.6], graine="bo"), o("semis", n=6, zone=[-8, -8, 8, 4], de=o("donut", c="#a55eea"), ech=[1.0, 2.0], graine="do"),
    o("gateau", [0, 0, -12], s=4.5), o("glace", [-6, 0, -6], s=2.2), o("glace", [6.5, 0, -7], s=2.6, c="#7ad0ff", c2="#f6c21f"),
    o("maison", [5, 0, -1.5], rot=[0, -30, 0], s=0.8, c="#c98d50", c2="#f08ab0"), o("eau", [-5, 0, 2.5], s=[5, 1, 9], c="#8a5a3c", op=0.95), o("arcenciel", [0, -1, -34], s=4)]}

# 10. La salle d'arcade
D["arcade"] = {"piece": {"l": 10, "p": 10, "h": 3.6, "mur": "#2a1f4a", "sol": "#1b1b2e", "solMotif": "damier", "sol2": "#3a2a6a", "plafond": "#16122a"}, "lumiere": "neon", "objets": [
    o("rangee", [-3.6, 0, -4.2], n=4, pas=[2.4, 0, 0], de=o("groupe", enfants=[o("boite", [0, 1.0, 0], s=[1.1, 2.0, 0.9], c="#20222a"), o("ecran", [0, 1.55, 0.47], s=0.42, c="#ff5ad8", txt="PLAY"), o("boite", [0, 0.95, 0.5], s=[0.9, 0.12, 0.3], c="#7ad0ff", emi=0.8)])),
    o("pancarte", [0, 3.0, -4.94], s=[5, 0.9, 1], txt="ARCADE", c="#2a1f4a", encre="#ff5ad8"), o("tore", [0, 3.0, -4.9], r=3.1, r2=0.05, c="#7ad0ff", emi=2, s=[1, 0.25, 1]),
    o("lumiere", [-3, 2.6, 0], c="#ff5ad8", lum=14, portee=10), o("lumiere", [3, 2.6, 1], c="#5ad0ff", lum=14, portee=10), o("lumiere", [0, 2.4, -3], c="#a55eea", lum=10, portee=9),
    o("portail", [4.2, 0, 2.4], rot=[0, -70, 0], c="#35e07a", c2="#c9ffd9"), o("canape", [-3.4, 0, 3.4], rot=[0, 90, 0], c="#a55eea"), o("tapis", [0, 0, 1.4], c="#ff5ad8", c2="#2a1f4a", motif="rayures", s=1.4)]}

def P(look, x, z, rot=0, **k): d = {"look": look, "x": x, "z": z, "rot": rot}; d.update(k); return d
def plan(lieu, pos, to, fov, mot, persos, **k): d = {"lieu": lieu, "cam": {"pos": pos, "to": to, "fov": fov}, "persos": persos, "sousTitre": mot}; d.update(k); return d
PLANS = [
    plan("classe", [3.6, 2.3, 4.2], [-0.6, 1.2, -2.0], 66, "class", [P("eli", 0, -0.75, 180, pose="assis", y=0.04, expr="nerveux"), P("maman", -1.6, -3.4, 30, pose="pointe", expr="colere", parle=True), P("fille", -2.6, -0.75, 180, pose="assis", y=0.04), P("garcon", 2.6, 1.25, 180, pose="assis", y=0.04, expr="rire"), P("rival", 2.6, -0.75, 180, pose="assis", y=0.04, expr="smirk")]),
    plan("couloir", [0.9, 1.5, 6.8], [-0.2, 1.3, -4], 62, "hallway", [P("eli", 0.3, -3.4, 0, pose="court", va=[0.3, 3.0], expr="peur"), P("rival", -1.0, -2.6, 20, pose="croise", expr="smirk"), P("fille", 1.2, -4.6, -20, pose="rit", expr="rire")], cam2=None),
    plan("cave", [3.2, 1.7, 4.0], [-0.6, 1.0, -1.4], 64, "basement", [P("eli", 0.2, 0.9, 20, pose="tremble", expr="peur", regard=[-0.7, 0]), P("papi", -2.6, -1.6, 30, pose="canne", tags=["304"], expr="mefiant")]),
    plan("rue", [1.6, 1.6, 6.2], [-0.3, 1.5, -4], 62, "street", [P("eli", 1.4, -2.5, 0, pose="marche", va=[1.4, 2.4], expr="sourire"), P("dame", -2.6, 0.4, 100, pose="croise"), P("garcon", -2.2, -2.6, 60, pose="salue", expr="joie")], foule={"n": 8, "zone": [-4, -12, 4, -3], "graine": "ru"}),
    plan("volcan", [2.6, 1.3, 4.2], [-0.2, 2.4, -6], 64, "volcano", [P("eli", 0.6, 1.2, 12, pose="sursaut", expr="cri", sueur=True), P("rival", -1.4, 0.6, -10, pose="danse", expr="rire")]),
    plan("fondMarin", [1.8, 1.5, 4.4], [-0.2, 1.6, -3], 62, "ocean", [P("eli", 0.4, 0.6, 15, pose="salue", expr="joie"), P("fille", -1.6, -0.4, -15, pose="pointe", expr="choc", regard=[0.8, 0.3])]),
    plan("lune", [2.4, 1.2, 4.6], [-0.4, 2.0, -3], 64, "moon", [P("eli", 0.6, 1.0, 12, pose="hausse", expr="choc"), P("noob", -1.6, 0.2, -20, pose="danse", expr="joie")]),
    plan("nuages", [2.8, 1.8, 5.4], [-0.6, 2.2, -8], 66, "sky", [P("eli", 0.5, 1.2, 10, pose="brasLeves", expr="joie"), P("mamie", -1.8, 0.0, -25, pose="canne", tags=["91"])]),
    plan("bonbons", [2.4, 1.4, 4.8], [-0.2, 2.2, -6], 64, "candy", [P("eli", 0.6, 1.0, 12, pose="danse", expr="rire"), P("fille", -1.4, 0.2, -15, pose="brasLeves", expr="cri", parle=True)]),
    plan("arcade", [2.6, 1.6, 4.0], [-0.4, 1.4, -2.4], 64, "arcade", [P("eli", 0.3, 0.6, 15, pose="reflechit", expr="mefiant"), P("rival", -2.2, -2.8, 10, pose="danse", expr="rire")]),
]
for p in PLANS: p["cam"].pop("cam2", None); p.pop("cam2", None)
sortie = Path(__file__).with_name("decors-demo.json")
sortie.write_text(json.dumps({"decors": D, "plans": PLANS}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(D), "décors,", len(PLANS), "plans ->", sortie)
