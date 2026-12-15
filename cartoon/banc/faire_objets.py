#!/usr/bin/env python3
"""Des objets inventés (réels ou fictifs) et des accessoires, décrits uniquement par fiche : la preuve que le moteur
Roblox sait fabriquer n'importe quel objet demandé par l'histoire. Écrit banc/objets-demo.json = { modeles, plans }.

    python3 cartoon/banc/faire_objets.py
    node cartoon/plan.mjs cartoon/banc/objets-demo.json /tmp/objets      (une image par plan)
"""
import json
from pathlib import Path

def o(t, p=None, **k):
    d = {"t": t}
    if p is not None: d["p"] = p
    d.update(k); return d
def G(*enfants, **k): return dict({"t": "groupe", "enfants": list(enfants)}, **k)

M = {}
# Fictif : un robot
M["robot"] = G(
    o("boite", [0, 1.05, 0], s=[0.9, 0.9, 0.6], c="#aeb4bf", metal=True, r=0.08), o("boite", [0, 1.85, 0], s=[0.7, 0.55, 0.55], c="#c9ccd3", metal=True, r=0.1),
    o("sphere", [0.17, 1.9, 0.28], r=0.09, c="#35e07a", emi=2, miroir=True), o("boite", [0, 1.68, 0.28], s=[0.3, 0.05, 0.02], c="#20222a"),
    o("cylindre", [0, 2.28, 0], r=0.02, h=0.3, c="#5a6072"), o("sphere", [0, 2.46, 0], r=0.07, c="#e3342b", emi=2, anim="pulse"),
    o("capsule", [0.62, 1.05, 0], r=0.1, h=0.6, c="#5a6072", metal=True, miroir=True), o("sphere", [0.62, 0.62, 0], r=0.14, c="#e3342b", miroir=True),
    o("boite", [0.25, 0.3, 0], s=[0.3, 0.6, 0.5], c="#5a6072", r=0.1, miroir=True), o("disque", [0, 1.1, 0.31], r=0.2, h=0.03, rot=[90, 0, 0], c="#7ad0ff", emi=1.2))
# Fictif : un dragon
M["dragon"] = G(
    o("capsule", [0, 0.9, 0], r=0.5, h=1.0, rot=[0, 0, 90], c="#3fae5a"), o("capsule", [0.95, 1.5, 0], r=0.24, h=0.7, rot=[0, 0, -35], c="#3fae5a"),
    o("boite", [1.35, 2.0, 0], s=[0.7, 0.42, 0.46], c="#3fae5a", r=0.14), o("boite", [1.75, 1.92, 0], s=[0.3, 0.24, 0.36], c="#5cd65c", r=0.08),
    o("sphere", [1.42, 2.14, 0.2], r=0.07, c="#ffd23f", emi=1.5, miroir=False), o("sphere", [1.42, 2.14, -0.2], r=0.07, c="#ffd23f", emi=1.5),
    o("cone", [1.15, 2.36, 0.14], r=0.07, h=0.3, c="#f4f4f6"), o("cone", [1.15, 2.36, -0.14], r=0.07, h=0.3, c="#f4f4f6"),
    o("cone", [-1.3, 0.9, 0], r=0.3, h=1.3, rot=[0, 0, 90], c="#3fae5a"), o("pyramide", [0, 1.5, 0], r=0.16, h=0.3, c="#e3342b"), o("pyramide", [-0.45, 1.42, 0], r=0.14, h=0.26, c="#e3342b"), o("pyramide", [0.45, 1.46, 0], r=0.14, h=0.26, c="#e3342b"),
    o("sphere", [0.1, 1.5, 0.75], r=0.8, s=[1, 0.6, 0.08], rot=[25, 0, 0], c="#e3342b"), o("sphere", [0.1, 1.5, -0.75], r=0.8, s=[1, 0.6, 0.08], rot=[-25, 0, 0], c="#e3342b"),
    o("cylindre", [0.4, 0.25, 0.3], r=0.14, h=0.5, c="#2f8f4f"), o("cylindre", [0.4, 0.25, -0.3], r=0.14, h=0.5, c="#2f8f4f"), o("cylindre", [-0.4, 0.25, 0.3], r=0.14, h=0.5, c="#2f8f4f"), o("cylindre", [-0.4, 0.25, -0.3], r=0.14, h=0.5, c="#2f8f4f"),
    o("cone", [2.25, 1.9, 0], r=0.16, h=0.7, rot=[0, 0, -90], c="#ff7a1f", emi=2, anim="pulse"), o("lumiere", [2.3, 1.9, 0], c="#ff7a1f", lum=6, portee=6))
# Réel : une guitare
M["guitare"] = G(
    o("disque", [0, 0.35, 0], r=0.36, h=0.12, rot=[90, 0, 0], c="#c0562a"), o("disque", [0, 0.78, 0], r=0.27, h=0.12, rot=[90, 0, 0], c="#c0562a"),
    o("disque", [0, 0.56, 0.065], r=0.1, h=0.02, rot=[90, 0, 0], c="#20222a"), o("boite", [0, 1.35, 0.02], s=[0.1, 0.9, 0.05], c="#6b4a2e", r=0.01),
    o("boite", [0, 1.88, 0.02], s=[0.16, 0.22, 0.05], c="#20222a", r=0.02), o("boite", [0, 0.25, 0.07], s=[0.2, 0.04, 0.03], c="#20222a"),
    o("rangee", [-0.03, 1.0, 0.075], n=4, pas=[0.02, 0, 0], de=o("boite", s=[0.006, 1.7, 0.006], c="#f4f4f6")))
# Réel : un hamburger géant
M["hamburger"] = G(
    o("disque", [0, 0.12, 0], r=0.8, h=0.24, c="#e3ae6e"), o("disque", [0, 0.33, 0], r=0.86, h=0.06, c="#5cd65c"), o("disque", [0, 0.5, 0], r=0.8, h=0.24, c="#6b3a22"),
    o("boite", [0, 0.66, 0], s=[1.5, 0.06, 1.5], rot=[0, 20, 0], c="#f6c21f", r=0.02), o("disque", [0, 0.74, 0], r=0.78, h=0.08, c="#e3342b"),
    o("demisphere", [0, 0.78, 0], r=0.82, s=[1, 0.7, 1], c="#e3ae6e"), o("semis", [0, 1.28, 0], n=10, zone=[-0.4, -0.4, 0.4, 0.4], de=o("sphere", r=0.035, c="#fff6d0"), ech=[1, 1], graine="se"))
# Réel : une tirelire cochon
M["tirelire"] = G(
    o("sphere", [0, 0.75, 0], r=0.7, s=[1.25, 1, 1], c="#f08ab0"), o("cylindre", [0.92, 0.78, 0], r=0.2, h=0.24, rot=[0, 0, 90], c="#f6a9c0"),
    o("sphere", [1.05, 0.83, 0.07], r=0.04, c="#20222a"), o("sphere", [1.05, 0.83, -0.07], r=0.04, c="#20222a"), o("sphere", [0.72, 1.05, 0.32], r=0.07, c="#20222a"), o("sphere", [0.72, 1.05, -0.32], r=0.07, c="#20222a"),
    o("pyramide", [0.45, 1.42, 0.3], r=0.16, h=0.3, c="#f08ab0"), o("pyramide", [0.45, 1.42, -0.3], r=0.16, h=0.3, c="#f08ab0"),
    o("cylindre", [0.45, 0.16, 0.35], r=0.13, h=0.34, c="#f08ab0"), o("cylindre", [0.45, 0.16, -0.35], r=0.13, h=0.34, c="#f08ab0"), o("cylindre", [-0.45, 0.16, 0.35], r=0.13, h=0.34, c="#f08ab0"), o("cylindre", [-0.45, 0.16, -0.35], r=0.13, h=0.34, c="#f08ab0"),
    o("boite", [0, 1.46, 0], s=[0.36, 0.04, 0.08], c="#20222a"), o("disque", [0, 1.75, 0], r=0.17, h=0.03, rot=[0, 0, 90], c="#f6c21f", metal=True, anim="flotte"), o("tore", [-0.95, 0.85, 0], r=0.1, r2=0.03, rot=[0, 90, 0], c="#f08ab0"))
# Fictif : une machine à remonter le temps
M["machineTemps"] = G(
    o("disque", [0, 0.1, 0], r=1.3, h=0.2, c="#5a6072", metal=True), o("disque", [0, 0.22, 0], r=1.0, h=0.05, c="#7ad0ff", emi=1.5),
    o("tore", [0, 1.6, 0], r=1.3, r2=0.07, c="#a55eea", emi=2, anim="tourne"), o("tore", [0, 1.6, 0], r=1.3, r2=0.07, rot=[0, 90, 0], c="#7ad0ff", emi=2, anim="tourne"), o("tore", [0, 1.6, 0], r=1.3, r2=0.07, rot=[90, 0, 0], c="#35e07a", emi=2),
    o("boite", [0.9, 0.7, 0.9], s=[0.5, 1.0, 0.4], c="#20222a", r=0.05), o("ecran", [0.9, 1.05, 1.12], s=0.2, c="#35e07a", txt="1999"), o("cristal", [0, 0.2, 0], c="#ffffff", s=0.6), o("lumiere", [0, 1.6, 0], c="#a55eea", lum=14, portee=10))
# Fictif : un arbre à billets
M["arbreBillets"] = G(
    o("cylindre", [0, 1.0, 0], r=0.22, r2=0.16, h=2.0, c="#8a5a2e"), o("sphere", [0, 2.7, 0], r=1.2, c="#35c06a"),
    o("semis", [0, 2.7, 0], n=14, zone=[-1.1, -1.1, 1.1, 1.1], de=o("boite", s=[0.34, 0.18, 0.02], c="#bff3c9", p=[0, 0.2, 0]), ech=[1, 1.3], graine="bi"),
    o("semis", [0, 0, 0], n=9, zone=[-1.4, -1.4, 1.4, 1.4], de=o("disque", r=0.13, h=0.03, c="#f6c21f", metal=True, p=[0, 0.02, 0]), ech=[1, 1], graine="pi"))
# Réel : un téléphone géant
M["telephoneGeant"] = G(o("boite", [0, 1.3, 0], s=[1.3, 2.6, 0.16], c="#20222a", r=0.14), o("boite", [0, 1.3, 0.085], s=[1.14, 2.36, 0.02], c="#3f8ae0", emi=0.9, r=0.08),
    o("pancarte", [0, 1.9, 0.1], s=[1.0, 0.36, 1], txt="+1 YEAR", c="#3f8ae0", encre="#ffffff"), o("coeur", [0, 1.1, 0.13], s=0.22, c="#ff5a7a", emi=0.6, anim="pulse"), o("disque", [0, 0.2, 0.09], r=0.09, h=0.02, rot=[90, 0, 0], c="#f4f4f6"))

def P(look, x, z, rot=0, **k): d = {"look": look, "x": x, "z": z, "rot": rot}; d.update(k); return d
def plan(lieu, pos, to, fov, mot, persos, **k): d = {"lieu": lieu, "cam": {"pos": pos, "to": to, "fov": fov}, "persos": persos, "sousTitre": mot}; d.update(k); return d
champ = lambda objets: {"ciel": ["#6fb1ee", "#e3f1ff"], "sol": {"c": "#6fcf58"}, "nuages": True, "objets": objets + [o("semis", n=6, zone=[-12, -16, 12, -8], de=o("arbre"), ech=[0.8, 1.4], graine="ar"), o("cloture", [-6, 0, -6], n=36)]}
PLANS = [
    plan(champ([o("robot", [-2.0, 0, -0.8], rot=[0, 25, 0], s=1.15), o("dragon", [2.3, 0, -1.6], rot=[0, 180, 0], s=1.25)]), [0.4, 1.7, 5.2], [0, 1.5, -1.5], 60, "robot",
         [P("eli", 0.0, 1.4, 10, pose="sursaut", expr="choc")]),
    plan(champ([o("hamburger", [-2.0, 0, -0.6], s=1.5), o("tirelire", [2.0, 0, -0.8], rot=[0, 200, 0], s=1.3)]), [0.3, 1.6, 5.0], [0, 1.2, -1], 60, "piggy",
         [P("eli", 0.0, 1.1, 5, pose="brasLeves", expr="joie")]),
    plan({"ciel": ["#0b1030", "#3a2a6a"], "sol": {"c": "#2a2f4a", "motif": "dalles", "c2": "#3a4266", "rep": 30}, "lumiere": "nuit", "etoiles": True, "objets": [o("machineTemps", [0, 0, -1.6], s=1.25)]}, [1.6, 1.5, 4.6], [0, 1.6, -1.6], 58, "time",
         [P("eli", -1.5, 0.6, 30, pose="reflechit", expr="mefiant"), P("noob", 1.6, 0.4, -30, pose="danse", expr="rire")]),
    plan(champ([o("arbreBillets", [-2.0, 0, -1.2], s=1.2), o("telephoneGeant", [2.0, 0, -1.0], rot=[0, -20, 0], s=1.1)]), [0.2, 1.7, 5.2], [0, 1.6, -1.4], 60, "money",
         [P("eli", 0.1, 1.0, 0, pose="danse", expr="rire")]),
    # les accessoires prêts
    plan("jardin", [1.5, 1.75, 3.4], [1.4, 1.6, 0], 58, "crown",
         [P("eli", 0.2, 0, 15, accessoires=["couronne", "cape", {"t": "collier"}], objet="epee", pose="tient", expr="smirk"),
          P("dame", 1.4, -0.3, 0, accessoires=["lunettesSoleil", "sac", "collier", "chapeauPaille"], objet="telephone", pose="tient", expr="sourire"),
          P("rival", 2.6, 0, -15, accessoires=["casquette", "sacADos", "casqueAudio"], objet="ballon", pose="tient", expr="joie")]),
    plan("jardin", [1.5, 1.75, 3.4], [1.4, 1.6, 0], 58, "wings",
         [P("fille", 1.4, 0.5, 0, accessoires=["ailes", "aureole", {"t": "baguette"}], pose="tient", expr="joie"),
          P("papa", -0.1, -0.5, 15, accessoires=["chapeau", "cravate", "moustache", "montre"], objet="valise", pose="tient", expr="neutre"),
          P("garcon", 2.9, -0.5, -15, accessoires=["casqueChantier", "ceinture", "masque"], objet="lampeTorche", pose="tient", expr="neutre")]),
    # des accessoires INVENTÉS (objets sur mesure accrochés au corps) et des objets inventés tenus en main
    plan("jardin", [1.5, 1.75, 3.4], [1.4, 1.6, 0], 58, "custom",
         [P("eli", 0.2, 0, 15, objet={"t": "guitare", "p": [0.1, -0.3, 0.16], "rot": [0, 0, -40], "s": 0.75}, pose="porte", expr="rire",
            accessoires=[{"t": "robot", "sur": "dos", "s": 0.28, "p": [0, -0.2, -0.3]}, {"t": "etoile", "sur": "tete", "p": [0, 0.62, 0], "s": 0.16, "emi": 1.5, "anim": "tourne"}]),
          P("mamie", 1.4, -0.3, 0, accessoires=["echarpe", "collier", {"t": "coeur", "sur": "torse", "p": [-0.18, 0.18, 0.03], "s": 0.07}, "oreillesChat"], objet="livre", pose="tient", expr="sourire"),
          P("noob", 2.6, 0, -15, accessoires=["cornes", "noeud", "nezRouge", {"t": "tirelire", "sur": "mainG", "s": 0.22, "p": [0, 0.05, 0.12]}], objet="trophee", pose="tient", expr="joie")]),
]
sortie = Path(__file__).with_name("objets-demo.json")
sortie.write_text(json.dumps({"modeles": M, "plans": PLANS}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(M), "objets inventés,", len(PLANS), "plans ->", sortie)
