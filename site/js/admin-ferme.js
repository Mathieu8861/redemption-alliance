/* ============================================ */
/* Redemption - Admin : la Ferme d'Incarnam     */
/* Qui a acces, la progression et le temps de   */
/* jeu de chacun (19/10/2026, sql/072)          */
/* 07/11/2026 : deux vues, « Tableau de bord »  */
/* et « Cartes joueurs » (façon cartes membres, */
/* avec la photo de la ferme et le perso,       */
/* sql/085)                                     */
/* ============================================ */
(function () {
    'use strict';

    var ICO = 'ferme/assets/icones/';
    var CLASSES = { iop: 'Iop', cra: 'Cra', osa: 'Osamodas', roub: 'Roublard' }; /* (Roublard ajoute le 19/12/2026, sorti avec la 1.6.0) */
    var GARDIENS = { chat: ['Newton', 'newton'], chien: ['Masdog', 'masdog'] };
    var MODES = [
        ['tous', 'Tout le monde qui a le lien', 'Un compte Discord du site (validé ou non), ou un pseudo et un mot de passe créés dans le jeu.'],
        ['membres', 'Membres validés du site', 'Seuls les profils validés de Redemption, connectés avec Discord.'],
        ['testeurs', 'Testeurs seulement', 'Seuls les joueurs déjà inscrits ci-dessous.']
    ];
    var TRIS_CARTES = [['derniere_partie', 'Dernière partie'], ['niveau', 'Niveau'], ['vague', 'Vague'], ['kamas', 'Kamas'], ['temps_jeu', 'Temps de jeu']];
    var tri = { cle: 'derniere_partie', sens: -1 };
    var vue = 'dash', filtre = 'tous', triCartes = 'derniere_partie';
    try { vue = localStorage.getItem('ferme-admin-vue'); if (vue !== 'cartes' && vue !== 'vagues') vue = 'dash'; } catch (e) { vue = 'dash'; }
    var apercus = {}, apercusOk = true; /* (id -> { ferme, perso, le } ; apercusOk : la base a bien sql/085) */

    var EN_LIGNE = 180; /* (en ligne : une sauvegarde il y a moins de 3 min ; le jeu envoie toutes les 15 s quand il se passe quelque chose, 07/11/2026) */
    function esc(t) { return window.REN.escapeHtml(t == null ? '' : String(t)); }
    function duree(s) {
        s = Math.max(0, Math.round(s || 0));
        if (s < 60) return s ? s + ' s' : '0';
        var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
        return h ? h + ' h ' + (m < 10 ? '0' : '') + m : m + ' min';
    }
    function depuis(d) { return d ? (Date.now() - new Date(d).getTime()) / 1000 : Infinity; }
    function enLigne(j) { return depuis(j.derniere_partie) < EN_LIGNE; }
    function ilYa(d, court) {
        if (!d) return 'jamais';
        var s = depuis(d);
        if (s < EN_LIGNE) return 'en ligne';
        if (s < 3600) return 'il y a ' + Math.max(1, Math.round(s / 60)) + ' min';
        if (s < 86400) return 'il y a ' + Math.round(s / 3600) + ' h';
        if (s < 86400 * 30) return 'il y a ' + Math.round(s / 86400) + ' j';
        return (court ? '' : 'le ') + new Date(d).toLocaleDateString('fr-FR');
    }
    function nombre(n) { return n == null ? '-' : Number(n).toLocaleString('fr-FR'); }
    function kamas(n) { return n == null ? '-' : (window.REN.formatKamas ? window.REN.formatKamas(n) : nombre(n)); }
    function nomClasse(j) { return j.classe ? (CLASSES[j.classe] || j.classe) : 'Pas de perso'; }
    function icoClasse(j) { return ICO + (CLASSES[j.classe] ? (j.sexe === 'f' ? 'feminin-' : '') + j.classe : 'grange') + '.png'; }
    function photoPerso(j) { var a = j.id && apercus[j.id]; return a && a.perso ? a.perso : ''; }
    function photoFerme(j) { var a = j.id && apercus[j.id]; return a && a.ferme ? a.ferme : ''; }
    function avatar(j, taille) { /* le portrait du perso pris en jeu, sinon l'icone de sa classe */
        var p = photoPerso(j);
        return '<span class="fb-ava" style="width:' + taille + 'px;height:' + taille + 'px;">' + (p ? '<img src="' + esc(p) + '" alt="" class="fb-ava__perso">' : '<img src="' + icoClasse(j) + '" alt="">') + '</span>';
    }

    function valeurTri(j, cle) {
        if (cle === 'nom' || cle === 'classe') return (j[cle] || '').toLowerCase();
        if (cle === 'derniere_partie' || cle === 'cree_le') return j[cle] ? new Date(j[cle]).getTime() : 0;
        return j[cle] == null ? -1 : Number(j[cle]);
    }
    function trier(liste, cle, sens) { return liste.slice().sort(function (a, b) { var x = valeurTri(a, cle), y = valeurTri(b, cle); return x < y ? -sens : x > y ? sens : 0; }); }

    var CSS = ''
        + '.fb{--fb-or:#ffb238;--fb-vert:#2ecc71;--fb-violet:rgba(140,110,255,.3);}'
        + '.fb-tete{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:space-between;margin-bottom:14px;}'
        + '.fb-vues{display:inline-flex;background:var(--color-bg-input);border:1px solid var(--color-border);border-radius:50px;padding:4px;gap:4px;}'
        + '.fb-vues button{border:0;background:transparent;color:var(--color-text-secondary);font:600 .85rem var(--font-body);padding:8px 16px;border-radius:50px;cursor:pointer;transition:background .15s,color .15s;}'
        + '.fb-vues button:hover{color:var(--color-text-primary);}'
        + '.fb-vues button.on{background:linear-gradient(135deg,#e07c0a,#ffb238);color:#1a1b1e;box-shadow:0 4px 14px rgba(224,124,10,.3);}'
        + '.fb-barre{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:6px;}'
        + '.fb-maj{font-size:.78rem;color:var(--color-text-muted);display:inline-flex;align-items:center;gap:6px;}'
        + '.fb-pouls{width:8px;height:8px;border-radius:50%;background:var(--fb-vert);box-shadow:0 0 0 0 rgba(46,204,113,.6);animation:fbPouls 1.8s infinite;display:inline-block;flex-shrink:0;}'
        + '@keyframes fbPouls{0%{box-shadow:0 0 0 0 rgba(46,204,113,.55);}70%{box-shadow:0 0 0 8px rgba(46,204,113,0);}100%{box-shadow:0 0 0 0 rgba(46,204,113,0);}}'
        + '.fb-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:18px 0;}'
        + '.fb-kpi{position:relative;overflow:hidden;background:linear-gradient(135deg,rgba(84,52,189,.30),rgba(34,24,66,.6) 55%,rgba(15,13,28,.78));border:1px solid var(--fb-violet);border-radius:14px;padding:14px 16px;display:flex;gap:12px;align-items:center;}'
        + '.fb-kpi::after{content:"";position:absolute;top:-40px;right:-40px;width:120px;height:120px;background:radial-gradient(circle,rgba(224,124,10,.16),transparent 70%);pointer-events:none;}'
        + '.fb-kpi img{width:40px;height:40px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 3px 6px rgba(0,0,0,.4));}'
        + '.fb-kpi__l{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--color-text-secondary);}'
        + '.fb-kpi__v{font-family:var(--font-title);font-size:1.75rem;font-weight:700;line-height:1.1;color:var(--color-text-primary);}'
        + '.fb-kpi__s{font-size:.75rem;color:var(--color-text-muted);margin-top:2px;}'
        + '.fb-kpi--on{border-color:rgba(46,204,113,.45);background:linear-gradient(135deg,rgba(46,204,113,.18),rgba(20,40,32,.6) 55%,rgba(15,13,28,.78));}'
        + '.fb-kpi--on .fb-kpi__v{color:var(--fb-vert);}'
        + '.fb-g2{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:14px;margin-bottom:14px;}'
        + '@media (max-width:900px){.fb-g2{grid-template-columns:1fr;}}'
        + '.fb-bloc{background:var(--color-bg-secondary);border:1px solid var(--color-border);border-radius:14px;padding:16px;min-width:0;}'
        + '.fb-bloc h3{font-family:var(--font-title);font-size:1.05rem;font-weight:700;letter-spacing:.03em;margin:0 0 12px;display:flex;align-items:center;gap:8px;color:var(--color-text-primary);}'
        + '.fb-bloc h3 small{font:500 .75rem var(--font-body);color:var(--color-text-muted);margin-left:auto;}'
        + '.fb-vide{color:var(--color-text-muted);font-size:.85rem;padding:10px 0;}'
        + '.fb-ligne{display:flex;align-items:center;gap:12px;padding:8px 6px;border-radius:10px;}'
        + '.fb-ligne+.fb-ligne{border-top:1px dashed rgba(255,255,255,.06);}'
        + '.fb-ligne:hover{background:var(--color-bg-tertiary);}'
        + '.fb-ligne__nom{font-weight:700;color:var(--color-text-primary);}'
        + '.fb-ligne__sous{font-size:.78rem;color:var(--color-text-muted);}'
        + '.fb-ligne__droite{margin-left:auto;text-align:right;font-size:.8rem;color:var(--color-text-secondary);white-space:nowrap;}'
        + '.fb-ava{position:relative;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle at 50% 35%,#3a3560,#1d1a30);border:1px solid var(--fb-violet);overflow:hidden;flex-shrink:0;}'
        + '.fb-ava img{width:78%;height:78%;object-fit:contain;}'
        + '.fb-ava img.fb-ava__perso{width:100%;height:118%;object-fit:cover;object-position:50% 8%;margin-top:18%;}'
        + '.fb-pastille{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--fb-vert);box-shadow:0 0 0 3px rgba(46,204,113,.22);vertical-align:1px;margin-right:6px;}'
        + '.fb-classe{display:flex;align-items:center;gap:10px;margin-bottom:12px;}'
        + '.fb-classe img{width:34px;height:34px;object-fit:contain;}'
        + '.fb-classe__nom{width:84px;font-weight:700;font-size:.9rem;}'
        + '.fb-classe__barre{flex:1;height:12px;border-radius:8px;background:var(--color-bg-input);overflow:hidden;}'
        + '.fb-classe__barre i{display:block;height:100%;border-radius:8px;}'
        + '.fb-classe__n{min-width:70px;white-space:nowrap;text-align:right;font-family:var(--font-title);font-weight:700;font-size:1.05rem;}'
        + '.fb-classe__n small{font:500 .72rem var(--font-body);color:var(--color-text-muted);margin-left:4px;}'
        + '.fb-podiums{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:14px;}'
        + '.fb-podium .fb-ligne{padding:6px 4px;}'
        + '.fb-rang{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font:700 .8rem var(--font-title);flex-shrink:0;}'
        + '.fb-rang--1{background:linear-gradient(135deg,#ffd700,#e0a10a);color:#2a1d00;}'
        + '.fb-rang--2{background:linear-gradient(135deg,#e6e6e6,#a9a9a9);color:#222;}'
        + '.fb-rang--3{background:linear-gradient(135deg,#e39a5a,#a8642c);color:#2a1300;}'
        + '.fb-podium .fb-ligne__droite{font-family:var(--font-title);font-weight:700;font-size:1rem;color:var(--fb-or);}'
        + '#ferme-joueurs{width:100%;border-collapse:collapse;}'
        + '.fb-table{width:100%;border-collapse:collapse;}.fb-table th,.fb-table td{padding:7px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid var(--color-border);}.fb-table th{color:var(--color-text-muted);font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;user-select:none;}.fb-table th:hover{color:var(--color-text-primary);}.fb-table tbody tr:hover{background:var(--color-bg-tertiary);}'
        + '#ferme-joueurs th,#ferme-joueurs td{padding:8px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid var(--color-border);white-space:nowrap;}'
        + '#ferme-joueurs th{color:var(--color-text-muted);font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;cursor:pointer;user-select:none;}'
        + '#ferme-joueurs th:hover{color:var(--color-text-primary);}'
        + '#ferme-joueurs tbody tr:hover{background:var(--color-bg-tertiary);}'
        + '.fb-cellnom{display:flex;align-items:center;gap:10px;}'
        + '.fb-niv{display:inline-block;min-width:34px;text-align:center;padding:2px 8px;border-radius:50px;background:rgba(224,124,10,.14);border:1px solid rgba(224,124,10,.35);color:var(--fb-or);font:700 .85rem var(--font-title);}'
        + '.fb-filtres{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px;}'
        + '.fb-puce{border:1px solid var(--color-border);background:var(--color-bg-tertiary);color:var(--color-text-secondary);font:600 .8rem var(--font-body);padding:6px 14px;border-radius:50px;cursor:pointer;}'
        + '.fb-puce.on{border-color:rgba(224,124,10,.6);color:var(--fb-or);background:rgba(224,124,10,.1);}'
        + '.fb-filtres select{margin-left:auto;max-width:220px;}'
        + '.fb-cartes{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px;}'
        + '.fb-carte{position:relative;display:flex;flex-direction:column;background:linear-gradient(135deg,rgba(84,52,189,.34),rgba(34,24,66,.62) 48%,rgba(15,13,28,.78));border:1px solid var(--fb-violet);border-radius:16px;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.07);transition:border-color .2s,box-shadow .2s,transform .2s;}'
        + '.fb-carte:hover{border-color:rgba(224,124,10,.45);box-shadow:0 8px 28px rgba(0,0,0,.35),0 0 22px rgba(224,124,10,.12);transform:translateY(-3px);}'
        + '.fb-carte.on{border-color:rgba(46,204,113,.55);box-shadow:0 0 0 1px rgba(46,204,113,.2),0 0 26px rgba(46,204,113,.12);}'
        + '.fb-photo{position:relative;aspect-ratio:16/9;background:#1d1a30 center/cover no-repeat;}'
        + '.fb-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,28,0) 45%,rgba(15,13,28,.85));pointer-events:none;}'
        + '.fb-photo.vide{display:flex;align-items:center;justify-content:center;}'
        + '.fb-photo.vide::before{content:"";position:absolute;inset:0;background:inherit;filter:blur(2px) saturate(.8) brightness(.55);}'
        + '.fb-photo__aide{position:relative;z-index:1;font-size:.75rem;color:rgba(255,255,255,.75);background:rgba(15,13,28,.55);padding:4px 10px;border-radius:50px;margin-bottom:34px;}'
        + '.fb-statut{position:absolute;z-index:2;top:10px;left:10px;font:700 .72rem var(--font-body);padding:4px 10px;border-radius:50px;background:rgba(15,13,28,.72);color:var(--color-text-secondary);backdrop-filter:blur(4px);display:inline-flex;align-items:center;gap:6px;}'
        + '.fb-statut.on{color:#bff5d4;background:rgba(20,80,48,.78);}'
        + '.fb-badge{position:absolute;z-index:2;top:10px;right:10px;font:700 .95rem var(--font-title);padding:3px 12px;border-radius:50px;background:linear-gradient(135deg,#e07c0a,#ffb238);color:#1a1b1e;box-shadow:0 4px 12px rgba(0,0,0,.35);}'
        + '.fb-perso{position:absolute;z-index:3;left:12px;bottom:-30px;width:86px;height:86px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#4a4380,#1d1a30);border:3px solid #2a2350;box-shadow:0 6px 16px rgba(0,0,0,.45);overflow:hidden;display:flex;align-items:center;justify-content:center;}'
        + '.fb-carte.on .fb-perso{border-color:rgba(46,204,113,.7);}'
        + '.fb-perso img{width:74%;height:74%;object-fit:contain;}'
        + '.fb-perso img.fb-ava__perso{width:100%;height:122%;object-fit:cover;object-position:50% 6%;margin-top:22%;}'
        + '.fb-corps{padding:40px 16px 16px;display:flex;flex-direction:column;gap:12px;flex:1;}'
        + '.fb-nom{font-family:var(--font-title);font-size:1.35rem;font-weight:700;letter-spacing:.02em;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 6px rgba(0,0,0,.6);}'
        + '.fb-sous{font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--fb-or);display:flex;align-items:center;gap:6px;flex-wrap:wrap;}'
        + '.fb-sous span{color:var(--color-text-muted);font-weight:500;text-transform:none;letter-spacing:0;}'
        + '.fb-ident{position:absolute;left:110px;right:12px;bottom:6px;z-index:3;}'
        + '.fb-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;}'
        + '.fb-stat{text-align:center;background:var(--color-bg-tertiary);border:1px solid var(--color-border);border-radius:10px;padding:8px 4px 7px;}'
        + '.fb-stat b{display:block;font-family:var(--font-title);font-size:1.25rem;line-height:1;color:var(--color-text-primary);}'
        + '.fb-stat small{display:block;font-size:.62rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--color-text-secondary);margin-bottom:4px;}'
        + '.fb-infos{display:flex;flex-direction:column;}'
        + '.fb-info{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:.82rem;padding:5px 2px;border-bottom:1px dashed rgba(255,255,255,.07);}'
        + '.fb-info:last-child{border-bottom:0;}'
        + '.fb-info span{color:var(--color-text-secondary);display:inline-flex;align-items:center;gap:6px;}'
        + '.fb-info span img{width:18px;height:18px;object-fit:contain;}'
        + '.fb-info b{font-family:var(--font-title);font-weight:700;color:var(--color-text-primary);}'
        + '.fb-info b.or{color:var(--color-warning);}'
        + '.fb-note{font-size:.8rem;color:var(--color-text-muted);margin:-4px 0 14px;}'
        /* le volet deplie d'une vague (19/12/2026, « ameliore la lisibilite ici stp », Mathieu) */
        + '.fb-qui-grille{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;}'
        + '.fb-qui-bloc{background:rgba(0,0,0,.18);border-radius:12px;padding:10px 12px;}'
        + '.fb-qui-titre{font-weight:800;font-size:.85rem;margin-bottom:8px;}'
        + '.fb-puces{display:flex;flex-wrap:wrap;gap:6px;}'
        + '.fb-puce{display:inline-flex;align-items:center;gap:6px;padding:3px 8px 3px 4px;border-radius:999px;background:rgba(255,255,255,.06);font-size:.8rem;white-space:nowrap;}'
        + '.fb-cl{display:inline-block;padding:1px 7px;border-radius:999px;font-size:.68rem;font-weight:800;color:#fff;}'
        + '.fb-def{color:#e74c3c;font-size:.74rem;font-weight:700;}'
        + '.fb-votes{width:100%;border-collapse:collapse;font-size:.8rem;}'
        + '.fb-votes th{text-align:left;font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;opacity:.65;padding:3px 6px;position:sticky;top:0;background:#241d31;}'
        + '.fb-votes td{padding:4px 6px;border-top:1px solid rgba(255,255,255,.06);white-space:nowrap;}';

    function kpi(ico, titre, valeur, sous, classe) {
        return '<div class="fb-kpi' + (classe ? ' ' + classe : '') + '"><img src="' + ICO + ico + '" alt="">'
            + '<div><div class="fb-kpi__l">' + titre + '</div><div class="fb-kpi__v">' + valeur + '</div>' + (sous ? '<div class="fb-kpi__s">' + sous + '</div>' : '') + '</div></div>';
    }

    function vueDash(joueurs, ctx) {
        var html = '';
        /* en ligne + classes */
        html += '<div class="fb-g2"><section class="fb-bloc"><h3><span class="fb-pouls"></span>En ligne maintenant<small>une sauvegarde depuis moins de 3 min</small></h3>';
        if (!ctx.enJeuL.length) html += '<div class="fb-vide">Personne ne joue en ce moment. Dernier passage : ' + (ctx.dernier ? '<strong>' + esc(ctx.dernier.nom) + '</strong>, ' + ilYa(ctx.dernier.derniere_partie) : 'aucun') + '.</div>';
        ctx.enJeuL.forEach(function (j) {
            html += '<div class="fb-ligne">' + avatar(j, 44) + '<div><div class="fb-ligne__nom">' + esc(j.nom) + '</div><div class="fb-ligne__sous">' + esc(nomClasse(j)) + (j.niveau != null ? ' niveau ' + j.niveau : '') + (j.vague != null ? ', vague ' + j.vague : '') + '</div></div>'
                + '<div class="fb-ligne__droite">' + kamas(j.kamas) + ' kamas<br><span class="text-muted">' + duree(j.temps_jeu) + ' de jeu</span></div></div>';
        });
        var tousP = vaguesData ? persosVagues(vaguesData) : null; /* (20/12/2026, « ça prend que en compte le premier perso créé ? et non les autres après ? », Mathieu : tous les persos, parties rangées comprises, lus par ferme_admin_vagues ; en attendant, la partie en cours de chacun) */
        html += '</section><section class="fb-bloc"><h3>Classes jouées<small>' + (tousP ? 'tous les persos (' + tousP.length + '), parties rangées comprises' : 'la partie en cours de chacun, chargement des autres persos…') + '</small></h3>';
        var cl = ['iop', 'cra', 'osa', 'roub'], couleurs = { iop: 'linear-gradient(90deg,#e84444,#ff8a3d)', cra: 'linear-gradient(90deg,#27ae60,#9be15d)', osa: 'linear-gradient(90deg,#8e44ad,#c08cf0)', roub: 'linear-gradient(90deg,#2f6fc4,#6fb6ff)' };
        var enCours = cl.map(function (c) { return joueurs.filter(function (j) { return j.classe === c; }).length; }), nbs = tousP ? cl.map(function (c) { return tousP.filter(function (p) { return p.classe === c; }).length; }) : enCours, max = Math.max.apply(null, nbs.concat([1])), tot = nbs.reduce(function (a, b) { return a + b; }, 0) || 1;
        cl.forEach(function (c, k) {
            html += '<div class="fb-classe"><img src="' + ICO + c + '.png" alt=""><div class="fb-classe__nom">' + CLASSES[c] + '</div><div class="fb-classe__barre"><i style="width:' + Math.round(100 * nbs[k] / max) + '%;background:' + couleurs[c] + ';"></i></div>'
                + '<div class="fb-classe__n"' + (tousP ? ' title="' + enCours[k] + ' en partie en cours"' : '') + '>' + nbs[k] + '<small>' + Math.round(100 * nbs[k] / tot) + ' %' + (tousP ? ' · ' + enCours[k] + ' en cours' : '') + '</small></div></div>';
        });
        var sansPerso = joueurs.filter(function (j) { return !CLASSES[j.classe]; }).length;
        if (sansPerso) html += '<div class="fb-vide" style="padding:0;">' + sansPerso + ' inscrit' + (sansPerso > 1 ? 's' : '') + ' sans perso pour le moment.</div>';
        html += '</section></div>';

        /* les podiums */
        var podiums = [['niveau', 'Plus haut niveau', function (j) { return 'niv. ' + j.niveau; }], ['vague', 'Plus loin dans les vagues', function (j) { return 'vague ' + j.vague; }],
            ['kamas', 'Les plus riches', function (j) { return kamas(j.kamas); }], ['temps_jeu', 'Les plus assidus', function (j) { return duree(j.temps_jeu); }]];
        html += '<div class="fb-podiums">';
        podiums.forEach(function (p) {
            var top = trier(joueurs.filter(function (j) { return j[p[0]] != null && Number(j[p[0]]) > 0; }), p[0], -1).slice(0, 3);
            html += '<section class="fb-bloc fb-podium"><h3>' + p[1] + '</h3>';
            if (!top.length) html += '<div class="fb-vide">Personne encore.</div>';
            top.forEach(function (j, k) { html += '<div class="fb-ligne"><span class="fb-rang fb-rang--' + (k + 1) + '">' + (k + 1) + '</span>' + avatar(j, 32) + '<div class="fb-ligne__nom">' + esc(j.nom) + '</div><div class="fb-ligne__droite">' + p[2](j) + '</div></div>'; });
            html += '</section>';
        });
        html += '</div>';

        /* le tableau complet */
        var cols = [['nom', 'Joueur'], ['classe', 'Classe'], ['niveau', 'Niveau'], ['vague', 'Vague'], ['boss', 'Boss battus'], ['parties', 'Persos'], ['kamas', 'Kamas'],
            ['temps_jeu', 'Temps de jeu'], ['sessions', 'Sessions'], ['derniere_partie', 'Dernière partie'], ['cree_le', 'Inscrit le']];
        html += '<section class="fb-bloc"><h3>Tous les joueurs<small>clique sur un titre pour trier</small></h3><div style="overflow-x:auto;"><table id="ferme-joueurs"><thead><tr>';
        cols.forEach(function (c) { html += '<th data-tri="' + c[0] + '">' + c[1] + (tri.cle === c[0] ? (tri.sens > 0 ? ' ▲' : ' ▼') : '') + '</th>'; });
        html += '</tr></thead><tbody>';
        if (!joueurs.length) html += '<tr><td colspan="' + cols.length + '" class="text-muted">Personne n\'a encore joué.</td></tr>';
        trier(joueurs, tri.cle, tri.sens).forEach(function (j) {
            var type = j.invite ? 'compte de jeu' : 'Discord';
            html += '<tr><td><div class="fb-cellnom">' + avatar(j, 34) + '<div>' + (enLigne(j) ? '<span class="fb-pastille" title="En ligne"></span>' : '') + '<strong>' + esc(j.nom) + '</strong><br><span class="text-muted" style="font-size:.75rem;">' + type
                + (j.nom_fermier && j.nom_fermier !== j.nom ? ', perso : ' + esc(j.nom_fermier) : '') + '</span></div></div></td>';
            html += '<td>' + (j.classe ? '<span style="display:inline-flex;align-items:center;gap:6px;"><img src="' + ICO + (CLASSES[j.classe] ? j.classe : 'grange') + '.png" alt="" style="width:22px;height:22px;object-fit:contain;">' + esc(nomClasse(j)) + '</span>' : '<span class="text-muted">-</span>') + '</td>';
            html += '<td>' + (j.niveau != null ? '<span class="fb-niv">' + j.niveau + '</span>' : '<span class="text-muted">-</span>') + '</td>';
            html += '<td>' + nombre(j.vague) + '</td><td>' + nombre(j.boss) + '</td><td>' + nombre(j.parties) + '</td>';
            html += '<td style="color:var(--color-warning);font-weight:600;">' + kamas(j.kamas) + '</td><td>' + duree(j.temps_jeu) + '</td><td>' + nombre(j.sessions) + '</td>';
            html += '<td>' + (enLigne(j) ? '<strong style="color:var(--color-success);">en ligne</strong>' : ilYa(j.derniere_partie, true)) + '</td>';
            html += '<td>' + (j.cree_le ? new Date(j.cree_le).toLocaleDateString('fr-FR') : '') + '</td></tr>';
        });
        html += '</tbody></table></div></section>';
        return html;
    }

    function carteJoueur(j) {
        var on = enLigne(j), f = photoFerme(j), p = photoPerso(j), g = GARDIENS[j.gardien];
        var fond = f ? f : ICO + 'fond-heros-' + (CLASSES[j.classe] ? j.classe : 'iop') + '.jpg';
        var html = '<article class="fb-carte' + (on ? ' on' : '') + '">';
        html += '<div class="fb-photo' + (f ? '' : ' vide') + '" style="background-image:url(\'' + esc(fond) + '\');">';
        if (!f) html += '<span class="fb-photo__aide">' + (apercusOk && j.id ? 'Photo de la ferme à sa prochaine partie' : 'Photos de la ferme bientôt') + '</span>';
        html += '<span class="fb-statut' + (on ? ' on' : '') + '">' + (on ? '<span class="fb-pouls"></span>En ligne' : ilYa(j.derniere_partie)) + '</span>';
        if (j.niveau != null) html += '<span class="fb-badge">Niv. ' + j.niveau + '</span>';
        html += '<div class="fb-perso">' + (p ? '<img src="' + esc(p) + '" alt="" class="fb-ava__perso">' : '<img src="' + icoClasse(j) + '" alt="">') + '</div>';
        html += '<div class="fb-ident"><div class="fb-nom">' + esc(j.nom) + '</div><div class="fb-sous">' + esc(nomClasse(j)) + (j.nom_fermier && j.nom_fermier !== j.nom ? ' <span>perso : ' + esc(j.nom_fermier) + '</span>' : '') + '</div></div>';
        html += '</div><div class="fb-corps">';
        html += '<div class="fb-stats"><div class="fb-stat"><small>Niveau</small><b>' + nombre(j.niveau) + '</b></div><div class="fb-stat"><small>Vague</small><b>' + nombre(j.vague) + '</b></div><div class="fb-stat"><small>Boss</small><b>' + nombre(j.boss) + '</b></div></div>';
        html += '<div class="fb-infos">';
        html += '<div class="fb-info"><span><img src="' + ICO + 'kama.png" alt="">Kamas</span><b class="or">' + kamas(j.kamas) + '</b></div>';
        html += '<div class="fb-info"><span>Temps de jeu</span><b>' + duree(j.temps_jeu) + '</b></div>';
        html += '<div class="fb-info"><span>Sessions</span><b>' + nombre(j.sessions) + '</b></div>';
        if (j.qg != null) html += '<div class="fb-info"><span><img src="' + ICO + 'grange.png" alt="">Grange</span><b>niveau ' + (j.qg + 1) + (j.qg >= 5 ? ' (château)' : '') + '</b></div>';
        if (j.tofus != null) html += '<div class="fb-info"><span><img src="' + ICO + 'tofu.png" alt="">Tofus</span><b>' + j.tofus + '</b></div>';
        if (j.id !== undefined) html += '<div class="fb-info"><span>' + (g ? '<img src="' + ICO + g[1] + '.png" alt="">' : '') + 'Gardien</span><b>' + (g ? g[0] : '<span class="text-muted">aucun</span>') + '</b></div>';
        html += '<div class="fb-info"><span>Persos</span><b>' + nombre(j.parties) + '</b></div>';
        html += '<div class="fb-info"><span>Compte</span><b>' + (j.invite ? 'compte de jeu' : 'Discord') + '</b></div>';
        html += '<div class="fb-info"><span>Inscrit le</span><b>' + (j.cree_le ? new Date(j.cree_le).toLocaleDateString('fr-FR') : '-') + '</b></div>';
        html += '</div></div></article>';
        return html;
    }

    function vueCartes(joueurs) {
        var html = '<div class="fb-filtres">';
        [['tous', 'Tous'], ['enligne', 'En ligne'], ['actifs', 'Actifs sur 7 jours']].forEach(function (f) { html += '<button class="fb-puce' + (filtre === f[0] ? ' on' : '') + '" data-filtre="' + f[0] + '">' + f[1] + '</button>'; });
        html += '<select class="form-input" id="fb-tri-cartes">';
        TRIS_CARTES.forEach(function (t) { html += '<option value="' + t[0] + '"' + (triCartes === t[0] ? ' selected' : '') + '>Trier : ' + t[1] + '</option>'; });
        html += '</select></div>';
        if (!apercusOk) html += '<p class="fb-note">Les photos des fermes et des persos arrivent une fois la base mise à jour (sql/085) ; en attendant, chaque carte montre le décor de sa classe.</p>';
        var liste = joueurs.filter(function (j) { return filtre === 'enligne' ? enLigne(j) : filtre === 'actifs' ? depuis(j.derniere_partie) < 7 * 86400 : true; });
        liste = trier(liste, triCartes, -1);
        if (!liste.length) return html + '<div class="fb-bloc fb-vide">' + (filtre === 'enligne' ? 'Personne ne joue en ce moment.' : 'Personne ici.') + '</div>';
        html += '<div class="fb-cartes">';
        liste.forEach(function (j) { html += carteJoueur(j); });
        return html + '</div>';
    }

    /* LES MOTS DE PASSE OUBLIES (04/12/2026, sql/096 : « ils doivent attendre qu'un admin reset leur mot de passe », Mathieu). Un compte de jeu (sans Discord) dont
       le joueur ne connait plus ni le mot de passe ni la reponse secrete fait une demande depuis l'ecran de connexion du jeu. « Reinitialiser » cree un mot de passe
       provisoire, affiche ici une seule fois (garde tant que la page reste ouverte) : a transmettre au joueur, qui devra le changer a sa connexion. */
    var demandes = [], mdpDonnes = {};
    function ilYaD(d) { var t = ilYa(d); return t === 'en ligne' ? 'à l’instant' : t; }
    function vueDemandes() {
        var att = demandes.filter(function (d) { return !d.traite_le; }), faites = demandes.filter(function (d) { return d.traite_le; }).slice(0, 5), donnes = Object.keys(mdpDonnes);
        if (!att.length && !donnes.length && !faites.length) return '';
        var h = '<div style="margin:14px 0;padding:14px 16px;border-radius:14px;border:2px solid ' + (att.length ? '#e0a52a' : 'rgba(255,255,255,.14)') + ';background:rgba(224,165,42,' + (att.length ? '.09' : '.03') + ');">'
            + '<div style="font-weight:800;margin-bottom:4px;">Mots de passe oubliés' + (att.length ? ' : ' + att.length + ' demande' + (att.length > 1 ? 's' : '') + ' en attente' : ' : aucune demande en attente') + '</div>'
            + '<div class="text-muted" style="font-size:.82rem;margin-bottom:10px;">Des joueurs en compte de jeu (sans Discord) qui ne connaissent plus ni leur mot de passe ni leur réponse secrète. « Réinitialiser » crée un mot de passe provisoire à transmettre au joueur : il devra le changer à sa prochaine connexion.</div>';
        att.forEach(function (d) {
            h += '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.1);">'
                + '<div style="flex:1;min-width:220px;"><b>' + esc(d.pseudo) + '</b> <span class="text-muted" style="font-size:.82rem;">' + (d.nom_fermier ? esc(d.nom_fermier) + ', ' + esc(CLASSES[d.classe] || d.classe || '?') + ' niveau ' + esc(d.niveau) : 'pas encore de perso') + ' · demandé ' + ilYaD(d.cree_le) + (d.derniere_partie ? ' · a joué ' + ilYa(d.derniere_partie) : '') + '</span>'
                + (d.message ? '<div style="font-size:.86rem;margin-top:2px;">Pour le joindre : <b>' + esc(d.message) + '</b></div>' : '<div class="text-muted" style="font-size:.82rem;margin-top:2px;">Il n\'a pas dit comment le joindre.</div>') + '</div>'
                + '<button class="btn btn--primary btn--small" data-dm-reset="' + esc(d.id) + '" data-dm-pseudo="' + esc(d.pseudo) + '">Réinitialiser</button><button class="btn btn--secondary btn--small" data-dm-fermer="' + esc(d.id) + '" data-dm-pseudo="' + esc(d.pseudo) + '">Classer sans rien faire</button></div>';
        });
        donnes.forEach(function (k) {
            var m = mdpDonnes[k];
            h += '<div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(63,174,90,.14);border:2px solid #3fae5a;">Mot de passe provisoire de <b>' + esc(m.pseudo) + '</b> : <code style="font-size:1.05rem;user-select:all;padding:2px 8px;border-radius:6px;background:rgba(0,0,0,.35);">' + esc(m.mdp) + '</code> '
                + '<button class="btn btn--secondary btn--small" data-dm-copier="' + esc(m.mdp) + '">Copier</button><div class="text-muted" style="font-size:.8rem;margin-top:4px;">Note-le et envoie-le au joueur maintenant : il ne sera plus affiché une fois la page rechargée. Son ancien mot de passe ne marche plus.</div></div>';
        });
        if (faites.length) h += '<div class="text-muted" style="font-size:.8rem;margin-top:10px;">Dernières demandes traitées : ' + faites.map(function (d) { return esc(d.pseudo) + ' (' + esc(d.suite || 'traitée') + ', ' + ilYaD(d.traite_le) + ')'; }).join(' · ') + '</div>';
        return h + '</div>';
    }

    /* LES NOTES DE DIFFICULTE DES VAGUES (13/12/2026, sql/100 : « la personne ne peut pas passer sans avoir note, de 1 a 10 la difficulte, 5 etant une
       difficulte raisonnable et correcte, avec la possibilite de laisser un commentaire », Mathieu). Le jeu les demande dans le bilan des vagues gagnees ou
       perdues a partir de la 11 (js/29zzt-note-vague.js). La moyenne par vague (sans le mode test) et les derniers commentaires. */
    var notesVagues = { vagues: [], commentaires: [] }, nvComsOuvert = false, nvOuvert = false;
    try { nvOuvert = localStorage.getItem('admin-nv-ouvert') === '1'; } catch (e) {}
    document.addEventListener('toggle', function (e) {
        if (!e.target) return;
        if (e.target.id === 'fb-nv-coms') nvComsOuvert = e.target.open;
        if (e.target.id === 'fb-nv') { nvOuvert = e.target.open; try { localStorage.setItem('admin-nv-ouvert', nvOuvert ? '1' : '0'); } catch (er) {} }
    }, true);
    function nvCouleur(m) { if (m == null) return '#7a8088'; return m < 3.5 ? '#3fae5c' : m < 4.5 ? '#8bbf3a' : m <= 6 ? '#d9a62a' : m <= 7.5 ? '#e07b2c' : '#e0533a'; }
    /* L'HISTORIQUE DES REGLAGES PUBLIES (19/12/2026, « tiens un historique cote back office des modifications qui ont bien ete push », Mathieu) : chaque
       publication du bestiaire admin du jeu (« Enregistrer pour tous »), avec ce qui a change par rapport a la precedente (sql/103). Une publication part chez
       les joueurs sans mise a jour du jeu : ils relisent les reglages au lancement et toutes les 5 min, et les posent au combat suivant. */
    var histoReglages = [], hrOuvert = false;
    try { hrOuvert = localStorage.getItem('admin-hr-ouvert') === '1'; } catch (e) {}
    document.addEventListener('toggle', function (e) { if (e.target && e.target.id === 'fb-hr') { hrOuvert = e.target.open; try { localStorage.setItem('admin-hr-ouvert', hrOuvert ? '1' : '0'); } catch (er) {} } }, true);
    var HR_NOMS = { vitesse: 'Vitesse', portee: 'Portée', degX: 'Dégâts ×', pvX: 'Vie ×', batX: 'Coups sur les bâtiments ×', bondit: 'Bond', cadence: 'Cadence', soigne: 'Soin', assomme: 'Assomme', charge: 'Charge', chargePrepa: 'Charge : temps pour esquiver', boue: 'Boue', seisme: 'Séisme', ralentit: 'Ralentit', ralentitX: 'Ralentit ×' };
    function hrNom(r) { if (HR_NOMS[r]) return HR_NOMS[r]; var p = r.split('.'), deb = p[0] === 'ile' ? 'Île : ' : p[0] === 'normal' ? '' : ''; if (p[0] === 'ile' || p[0] === 'normal') p.shift(); if (p[0] === 'sortsX') return deb + 'Dégâts du sort ' + p.slice(1).join(' ') + ' ×'; return deb + p.map(function (x) { return HR_NOMS[x] || x; }).join(' › '); }
    function hrVal(v) { if (v == null) return '<span class="text-muted">celle du jeu</span>'; if (typeof v === 'number') return '<b>' + String(Math.round(v * 10000) / 10000).replace('.', ',') + '</b>'; return '<code style="font-size:.75rem;">' + esc(JSON.stringify(v)) + '</code>'; }
    function vueHistoReglages() {
        var H = histoReglages || []; if (!H.length) return '';
        var noteNom = function (h) { var m = /:\s*(.+)$/.exec(h.note || ''); return m ? m[1] : ''; };
        var jour = function (d) { return new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); }, heure = function (d) { return new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
        var h = '<details id="fb-hr"' + (hrOuvert ? ' open' : '') + ' style="margin:14px 0;padding:12px 16px;border-radius:14px;border:2px solid rgba(90,170,255,.45);background:rgba(90,170,255,.05);">'
            + '<summary style="cursor:pointer;font-weight:800;">Historique des réglages des monstres publiés : ' + H.length + ' publication' + (H.length > 1 ? 's' : '') + ' <span class="text-muted" style="font-weight:400;font-size:.82rem;">· la dernière ' + jour(H[0].maj) + ' à ' + heure(H[0].maj) + '</span></summary>'
            + '<div class="text-muted" style="font-size:.82rem;margin:6px 0 8px;">Chaque « Enregistrer pour tous » du bestiaire admin du jeu. C\'est en ligne tout de suite, sans mise à jour du jeu : les joueurs relisent les réglages au lancement puis toutes les 5 min, et ils s\'appliquent à leur combat suivant (jamais pendant un combat).</div><div style="max-height:420px;overflow:auto;">';
        var dernierJour = '';
        H.forEach(function (x) {
            var j = jour(x.maj); if (j !== dernierJour) { dernierJour = j; h += '<div style="margin:10px 0 4px;font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.7;">' + esc(j) + '</div>'; }
            var C = x.changements || [], seul = noteNom(x), parM = {};
            C.forEach(function (c) { (parM[c.m] = parM[c.m] || []).push(c); });
            var ms = Object.keys(parM);
            h += '<div style="display:flex;gap:12px;padding:7px 10px;border-radius:10px;background:rgba(0,0,0,.18);margin-bottom:5px;font-size:.84rem;"><span class="text-muted" style="min-width:42px;">' + heure(x.maj) + '</span><div style="flex:1;">'
                + (ms.length ? ms.map(function (m) { var nom = m === '_vagues' ? 'Vagues' : (ms.length === 1 && seul ? seul : m);
                    return '<div><b>' + esc(nom) + '</b> : ' + parM[m].map(function (c) { return esc(m === '_vagues' ? 'vague ' + c.r : hrNom(c.r)) + ' ' + hrVal(c.av) + ' → ' + hrVal(c.ap); }).join(' · ') + '</div>'; }).join('')
                    : '<span class="text-muted">' + (x.premiere ? 'première publication' : 'rien de changé (même réglage republié)') + (seul ? ' : ' + esc(seul) : '') + '</span>')
                + '</div><span class="text-muted" style="font-size:.78rem;white-space:nowrap;">' + esc(x.qui || '?') + ' <span style="color:#2ecc71;">✓ en ligne</span></span></div>';
        });
        return h + '</div></details>';
    }
    function vueNotesVagues() {
        var V = notesVagues.vagues || [], C = notesVagues.commentaires || [], total = V.reduce(function (t, v) { return t + (+v.nb || 0); }, 0);
        /* Repliable (15/12/2026 : « que le tableau ne prenne pas toute la page », Mathieu) : ferme par defaut, choix garde sur ce navigateur, tableau a hauteur limitee. */
        var dures = V.filter(function (v) { return v.moyenne != null && +v.moyenne > 6; }).sort(function (a, b) { return b.moyenne - a.moyenne; }).slice(0, 3);
        var resume = V.length ? ' <span class="text-muted" style="font-weight:400;font-size:.82rem;">· ' + V.length + ' vague' + (V.length > 1 ? 's' : '') + (C.length ? ' · ' + C.length + ' commentaire' + (C.length > 1 ? 's' : '') : '')
            + (dures.length ? ' · les plus dures : ' + dures.map(function (v) { return esc(v.vague) + ' (<b style="color:' + nvCouleur(+v.moyenne) + ';">' + String(+v.moyenne).replace('.', ',') + '</b>)'; }).join(', ') : '') + '</span>' : '';
        var h = '<details id="fb-nv" class="fb-nv"' + (nvOuvert ? ' open' : '') + ' style="margin:14px 0;padding:12px 16px;border-radius:14px;border:2px solid rgba(255,196,90,.5);background:rgba(255,196,90,.05);">'
            + '<summary style="cursor:pointer;font-weight:800;">Notes de difficulté des vagues : ' + total + ' note' + (total > 1 ? 's' : '') + resume + '</summary>'
            + '<div class="text-muted" style="font-size:.82rem;margin:6px 0 8px;">Demandées à la fin de chaque vague gagnée ou perdue, à partir de la 11. 1 : trop facile, 5 : correcte, 10 : impossible. Sans le mode test.</div>';
        if (!V.length) return h + '<div class="text-muted" style="font-size:.85rem;">Aucune note pour l\'instant.</div></details>';
        h += '<div style="overflow:auto;max-height:340px;"><table style="width:100%;border-collapse:collapse;font-size:.85rem;"><thead style="position:sticky;top:0;background:#2a2238;"><tr style="text-align:left;opacity:.75;">'
            + '<th style="padding:4px 8px;">Vague</th><th style="padding:4px 8px;">Moyenne</th><th style="padding:4px 8px;">Notes</th><th style="padding:4px 8px;">Joueurs</th><th style="padding:4px 8px;">Gagnées</th><th style="padding:4px 8px;">Perdues</th></tr></thead><tbody>';
        V.slice().sort(function (a, b) { return b.vague - a.vague; }).forEach(function (v) {
            var m = v.moyenne == null ? null : +v.moyenne;
            h += '<tr style="border-top:1px solid rgba(255,255,255,.08);"><td style="padding:4px 8px;font-weight:700;">' + esc(v.vague) + '</td>'
                + '<td style="padding:4px 8px;"><b style="color:' + nvCouleur(m) + ';">' + (m == null ? '-' : String(m).replace('.', ',')) + '</b> / 10</td>'
                + '<td style="padding:4px 8px;">' + esc(v.nb) + '</td><td style="padding:4px 8px;">' + esc(v.joueurs) + '</td>'
                + '<td style="padding:4px 8px;">' + esc(v.gagnees) + (v.moy_gagnees != null ? ' <span class="text-muted">(' + String(v.moy_gagnees).replace('.', ',') + ')</span>' : '') + '</td>'
                + '<td style="padding:4px 8px;">' + esc(v.perdues) + (v.moy_perdues != null ? ' <span class="text-muted">(' + String(v.moy_perdues).replace('.', ',') + ')</span>' : '') + '</td></tr>';
        });
        h += '</tbody></table></div>';
        if (C.length) {
            h += '<details id="fb-nv-coms"' + (nvComsOuvert ? ' open' : '') + ' style="margin-top:10px;"><summary style="cursor:pointer;font-weight:700;">Commentaires (' + C.length + ')</summary>';
            C.forEach(function (c) {
                var i = c.infos || {}, qui = c.pseudo ? esc(c.pseudo) : 'Joueur sans compte';
                var d = c.cree_le ? new Date(c.cree_le).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
                h += '<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.18);">'
                    + '<div style="font-size:.8rem;"><b>Vague ' + esc(c.vague) + '</b> · ' + (c.issue === 'gagne' ? 'gagnée' : 'perdue') + ' · <b style="color:' + nvCouleur(c.note) + ';">' + esc(c.note) + ' / 10</b> · ' + qui
                    + ' <span class="text-muted">(' + esc(CLASSES[i.cl] || i.cl || '?') + ' niveau ' + esc(i.niv || '?') + (i.test ? ', mode test' : '') + ', ' + esc(d) + ')</span></div>'
                    + '<div style="margin-top:3px;font-size:.88rem;">' + esc(c.commentaire) + '</div></div>';
            });
            h += '</details>';
        }
        return h + '</details>';
    }

    /* LES SIGNALEMENTS DE BUGS (09/12/2026, sql/098 : « un petit bouton visible sur l'ecran », « les gens ecrivent et ca nous est remonte direct », Mathieu).
       Le bouton « Signaler un bug » du jeu envoie un message, son genre, une capture de l'ecran (facultative) et ce que le jeu sait (lieu, appareil, version,
       dernieres erreurs). « Regle » ou « Classer » le range ; les captures se chargent a la demande (lourdes). */
    var signalements = [], sigCaptures = {}, sigDetails = {};
    var SIG_GENRES = { bug: ['Bug', '#e0533a'], affichage: ['Affichage', '#3f8fd8'], lenteur: ['Lenteur ou plantage', '#9b59d0'], autre: ['Autre', '#7a8088'] };
    function vueSignalements() {
        var att = signalements.filter(function (s) { return !s.traite_le; }), faits = signalements.filter(function (s) { return s.traite_le; }).slice(0, 6);
        var h = '<div class="fb-sig" style="margin:14px 0;padding:14px 16px;border-radius:14px;border:2px solid ' + (att.length ? '#e0533a' : 'rgba(255,255,255,.14)') + ';background:rgba(224,83,58,' + (att.length ? '.08' : '.03') + ');">'
            + '<div style="font-weight:800;margin-bottom:4px;">Bugs signalés' + (att.length ? ' : ' + att.length + ' en attente' : ' : rien en attente') + '</div>'
            + '<div class="text-muted" style="font-size:.82rem;margin-bottom:6px;">Envoyés par le bouton « Signaler un bug » du jeu. « C\'est un bug » : le joueur reçoit 50 pépites dans le jeu, une seule fois. « Pas un bug » : rangé, sans cadeau.</div>';
        att.forEach(function (s) {
            var g = SIG_GENRES[s.genre] || [s.genre || 'Signalement', '#7a8088'], i = s.infos || {};
            var qui = s.pseudo ? '<b>' + esc(s.pseudo) + '</b>' + (s.nom_fermier ? ' <span class="text-muted" style="font-size:.82rem;">' + esc(s.nom_fermier) + ', ' + esc(CLASSES[s.classe] || s.classe || '?') + ' niveau ' + esc(s.niveau) + (s.invite ? ', compte de jeu' : ', Discord') + '</span>' : '') : '<b>Joueur sans compte</b>';
            var ou = [i.lieuTexte || i.lieu, i.appareil, i.ecran, i.qualite ? 'qualité ' + i.qualite : '', i.version ? 'version ' + i.version : ''].filter(Boolean).map(esc).join(' · ');
            var err = (i.erreurs || []).length ? '<details data-sig-details="' + esc(s.id) + '"' + (sigDetails[s.id] ? ' open' : '') + ' style="margin-top:4px;font-size:.78rem;"><summary style="cursor:pointer;color:#ff8a7a;">' + i.erreurs.length + ' erreur' + (i.erreurs.length > 1 ? 's' : '') + ' du jeu juste avant</summary><pre style="white-space:pre-wrap;margin:4px 0 0;padding:8px;border-radius:8px;background:rgba(0,0,0,.35);font-size:.74rem;">' + i.erreurs.map(esc).join('\n') + '</pre></details>' : '';
            var cap = sigCaptures[s.id] ? '<a href="#" data-sig-grand="' + esc(s.id) + '" title="Ouvrir en grand"><img src="' + sigCaptures[s.id] + '" alt="Capture de l\'écran du joueur" style="display:block;max-width:420px;width:100%;margin-top:8px;border-radius:10px;box-shadow:0 0 0 2px rgba(255,255,255,.15);"></a>' : '';
            h += '<div style="padding:10px 0;border-top:1px solid rgba(255,255,255,.1);">'
                + '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;"><span style="padding:2px 9px;border-radius:99px;font-size:.74rem;font-weight:800;color:#fff;background:' + g[1] + ';">' + esc(g[0]) + '</span>' + qui
                + ' <span class="text-muted" style="font-size:.8rem;">· ' + ilYaD(s.cree_le) + (i.test ? ' · mode test' : '') + (i.groupe ? ' · en groupe' : '') + '</span></div>'
                + '<div style="margin-top:6px;font-size:.92rem;white-space:pre-wrap;line-height:1.4;">' + esc(s.message) + '</div>'
                + '<div class="text-muted" style="margin-top:4px;font-size:.78rem;">' + ou + '</div>' + err + cap
                + '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">'
                + (s.a_capture && !sigCaptures[s.id] ? '<button class="btn btn--secondary btn--small" data-sig-capture="' + esc(s.id) + '">Voir la capture</button>' : '')
                + '<button class="btn btn--primary btn--small" data-sig-fermer="' + esc(s.id) + '" data-sig-suite="confirmé">C\'est un bug' + (s.pseudo ? ' : lui offrir 50 pépites' : '') + '</button>'
                + '<button class="btn btn--secondary btn--small" data-sig-fermer="' + esc(s.id) + '" data-sig-suite="pas un bug">Pas un bug</button></div></div>';
        });
        if (faits.length) h += '<div class="text-muted" style="font-size:.8rem;margin-top:10px;">Derniers traités : ' + faits.map(function (s) { return esc(s.pseudo || 'sans compte') + ' (' + esc(s.suite || 'traité') + ', ' + ilYaD(s.traite_le) + ', <a href="#" data-sig-rouvrir="' + esc(s.id) + '" style="color:inherit;">remettre en attente</a>)'; }).join(' · ') + '</div>';
        return h + '</div>';
    }

    /* LA FICHE D'UN JOUEUR (15/12/2026, « j'aimerais avoir des infos sur les joueurs si je le cherche », Mathieu) : on tape un bout de pseudo ou de nom de perso ;
       pour chacun (3 au plus) sa carte, puis ce que la page sait de lui : ses vagues (sql/087 : ses defaites par vague, son journal des 50 dernieres vagues),
       ses persos ranges, ses notes de difficulte, ses bugs signales et ses demandes de mot de passe. Rien de plus n'est lu en base. */
    var recherche = '', rJoueurs = [], rCont = null, rData = null;
    var sansAccent = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    function vueRecherche() {
        var q = sansAccent(recherche.trim()); if (q.length < 2) return '';
        var L = rJoueurs.filter(function (j) { return sansAccent(j.nom).indexOf(q) >= 0 || sansAccent(j.nom_fermier).indexOf(q) >= 0; });
        if (!L.length) return '<div class="fb-bloc fb-vide" style="margin-top:10px;">Aucun joueur ne correspond à « ' + esc(recherche.trim()) + ' ».</div>';
        if (!vaguesData && !vaguesErr && rCont) chargerVagues(rCont, rData);
        var h = L.length > 3 ? '<p class="text-muted" style="font-size:.82rem;margin:8px 0 0;">' + L.length + ' joueurs trouvés, les 3 premiers ci-dessous : précise la recherche. Les autres : ' + L.slice(3).map(function (j) { return esc(j.nom); }).join(', ') + '.</p>' : '';
        L.slice(0, 3).forEach(function (j) { h += ficheJoueur(j); });
        return h;
    }
    function ficheJoueur(j) {
        var li = function (t, v) { return '<div class="fb-info"><span>' + t + '</span><b>' + v + '</b></div>'; }, bloc = function (titre, corps) { return '<section class="fb-bloc" style="margin:0;"><h3>' + titre + '</h3>' + corps + '</section>'; };
        var h = '<div style="display:grid;grid-template-columns:minmax(260px,320px) 1fr;gap:12px;margin-top:12px;align-items:start;">' + carteJoueur(j) + '<div style="display:grid;gap:12px;">';
        var V = vaguesData ? vaguesData.filter(function (x) { return x.nom === j.nom; })[0] : null;
        if (!V) h += bloc('Ses vagues', '<div class="fb-vide">' + (vaguesErr ? 'Le tableau des vagues ne répond pas : ' + esc(vaguesErr) : vaguesData ? 'Rien sur ses vagues.' : 'Chargement de ses vagues…') + '</div>');
        else {
            var persos = [{ nom: 'Partie en cours', classe: V.classe, vague: V.vague, defaites: V.defaites || {}, journal: V.journal || [] }].concat((V.parties || []).map(function (p) { return { nom: 'Partie rangée', classe: p.classe, vague: p.vague, defaites: p.defaites || {}, journal: p.journal || [] }; }));
            persos.forEach(function (p) {
                var D = Object.keys(p.defaites).filter(function (k) { return /^\d+$/.test(k) && Number(p.defaites[k]) > 0; }), tot = D.reduce(function (t, k) { return t + Number(p.defaites[k]); }, 0);
                var pires = D.sort(function (a, b) { return p.defaites[b] - p.defaites[a]; }).slice(0, 5);
                var J = (p.journal || []).filter(function (e) { return e && e.n; }).slice(-8).reverse();
                var corps = '<div class="fb-infos">' + li('Classe', esc(CLASSES[p.classe] || p.classe || '?')) + li('Vague atteinte', nombre(p.vague)) + li('Défaites en vague', nombre(tot))
                    + (pires.length ? li('Ses vagues les plus dures', pires.map(function (k) { return k + ' (' + p.defaites[k] + ')'; }).join(', ')) : '') + '</div>';
                if (J.length) corps += '<div style="overflow-x:auto;margin-top:8px;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="text-align:left;opacity:.75;"><th style="padding:3px 6px;">Vague</th><th style="padding:3px 6px;">Issue</th><th style="padding:3px 6px;">Durée</th><th style="padding:3px 6px;">Vie en fin</th><th style="padding:3px 6px;">Fait le plus mal</th><th style="padding:3px 6px;">Quand</th></tr></thead><tbody>'
                    + J.map(function (e) {
                        var iss = e.issue === 'gagne' ? '<b style="color:#2ecc71;">gagnée</b>' : e.issue === 'fuite' ? '<b style="color:#f39c12;">fuie</b>' : '<b style="color:#e74c3c;">perdue</b>', m = (e.parMonstre || [])[0];
                        return '<tr style="border-top:1px solid rgba(255,255,255,.08);"><td style="padding:3px 6px;font-weight:700;">' + esc(e.n) + (e.boss ? ' <span class="text-muted">(' + esc(e.boss) + ')</span>' : '') + (e.test ? ' <span class="text-muted">(test)</span>' : '') + '</td><td style="padding:3px 6px;">' + iss + '</td>'
                            + '<td style="padding:3px 6px;">' + (e.duree ? Math.floor(e.duree / 60) + ' min ' + String(e.duree % 60).padStart(2, '0') : '-') + '</td><td style="padding:3px 6px;">' + (e.pvMax ? Math.round(100 * Math.max(0, e.pvFin || 0) / e.pvMax) + ' %' : '-') + '</td>'
                            + '<td style="padding:3px 6px;">' + (m ? esc(m[0]) + ' <span class="text-muted">(' + nombre(m[1]) + ')</span>' : '-') + '</td><td style="padding:3px 6px;" class="text-muted">' + (e.t ? ilYa(new Date(e.t).toISOString()) : '') + '</td></tr>';
                    }).join('') + '</tbody></table></div>';
                h += bloc(p.nom + '<small>' + (J.length ? 'ses ' + J.length + ' dernières vagues' : 'pas encore de journal') + '</small>', corps);
            });
        }
        var N = (notesVagues.commentaires || []).filter(function (c) { return c.pseudo === j.nom; }), G = signalements.filter(function (x) { return x.pseudo === j.nom; }), M = demandes.filter(function (d) { return d.pseudo === j.nom; });
        if (N.length) h += bloc('Ses commentaires sur les vagues', N.map(function (c) { return '<div class="fb-info"><span>Vague ' + esc(c.vague) + ', ' + (c.issue === 'gagne' ? 'gagnée' : 'perdue') + ', ' + esc(c.note) + ' / 10</span><b style="font-weight:400;">' + esc(c.commentaire) + '</b></div>'; }).join(''));
        if (G.length) h += bloc('Ses bugs signalés<small>' + G.length + '</small>', G.slice(0, 5).map(function (x) { return '<div class="fb-info"><span>' + ilYaD(x.cree_le) + (x.traite_le ? ' · ' + esc(x.suite || 'traité') : ' · en attente') + '</span><b style="font-weight:400;">' + esc(String(x.message || '').slice(0, 160)) + '</b></div>'; }).join(''));
        if (M.length) h += bloc('Ses demandes de mot de passe', M.map(function (d) { return '<div class="fb-info"><span>' + ilYaD(d.cree_le) + '</span><b>' + (d.traite_le ? esc(d.suite || 'traitée') : 'en attente') + '</b></div>'; }).join(''));
        return h + '</div></div>';
    }
    function majRecherche() { var e = document.getElementById('fb-cherche-res'); if (e) e.innerHTML = vueRecherche(); }

    function rendre(container, data) {
        if (!document.getElementById('fb-css')) { var st = document.createElement('style'); st.id = 'fb-css'; st.textContent = CSS; document.head.appendChild(st); }
        var joueurs = (data.joueurs || []).slice();
        var actifs7 = joueurs.filter(function (j) { return depuis(j.derniere_partie) < 7 * 86400; }).length;
        var actifs24 = joueurs.filter(function (j) { return depuis(j.derniere_partie) < 86400; }).length;
        var enJeuL = trier(joueurs.filter(enLigne), 'niveau', -1);
        var total = joueurs.reduce(function (n, j) { return n + (j.temps_jeu || 0); }, 0);
        var sessions = joueurs.reduce(function (n, j) { return n + (j.sessions || 0); }, 0);
        var discord = joueurs.filter(function (j) { return !j.invite; }).length;
        var joue = joueurs.filter(function (j) { return (j.temps_jeu || 0) > 0; }).length || 1;
        var dernier = trier(joueurs.filter(function (j) { return j.derniere_partie; }), 'derniere_partie', -1)[0];

        var html = '<div class="fb"><div class="fb-tete"><div><div class="admin-panel__title" style="margin-bottom:4px;">Ferme d\'Incarnam : les joueurs</div>'
            + '<div class="admin-panel__desc" style="margin:0;">Qui joue, où en est chacun et combien de temps il a joué (compté depuis le 19/10/2026).</div></div>'
            + '<div class="fb-vues"><button data-vue="dash"' + (vue === 'dash' ? ' class="on"' : '') + '>Tableau de bord</button><button data-vue="cartes"' + (vue === 'cartes' ? ' class="on"' : '') + '>Cartes joueurs</button><button data-vue="vagues"' + (vue === 'vagues' ? ' class="on"' : '') + '>Vagues</button></div></div>';

        /* qui peut jouer */
        html += '<div class="fb-barre"><label for="ferme-acces" style="font-weight:700;">Qui peut jouer</label><select id="ferme-acces" class="form-input" style="max-width:300px;">';
        MODES.forEach(function (m) { html += '<option value="' + m[0] + '"' + (data.acces === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; });
        html += '</select><button class="btn btn--primary btn--small" id="ferme-acces-ok">Enregistrer</button><button class="btn btn--secondary btn--small" id="ferme-rafraichir">Rafraîchir</button>'
            + '<span class="fb-maj"><span class="fb-pouls"></span>à jour à ' + new Date().toLocaleTimeString('fr-FR') + ', tout seul toutes les 30 s</span></div>';
        var mode = MODES.filter(function (m) { return m[0] === data.acces; })[0];
        html += '<p class="text-muted" id="ferme-acces-aide" style="margin:2px 0 0;font-size:.82rem;">' + (mode ? mode[2] : '') + '</p>';
        rJoueurs = joueurs; rCont = container; rData = data;
        html += '<div class="fb-barre" style="margin-top:12px;"><label for="fb-cherche" style="font-weight:700;">Chercher un joueur</label><input id="fb-cherche" class="form-input" type="search" autocomplete="off" placeholder="Pseudo ou nom du perso" style="max-width:300px;" value="' + esc(recherche) + '"></div>'
            + '<div id="fb-cherche-res">' + vueRecherche() + '</div>';
        html += vueDemandes();
        html += vueSignalements();
        html += vueNotesVagues();
        html += vueHistoReglages();

        /* les chiffres */
        html += '<div class="fb-kpis">';
        html += kpi('grange.png', 'Joueurs inscrits', joueurs.length, discord + ' par Discord, ' + (joueurs.length - discord) + ' en compte de jeu');
        html += kpi(enJeuL[0] ? (CLASSES[enJeuL[0].classe] ? enJeuL[0].classe : 'grange') + '.png' : 'cloche.png', 'En ligne maintenant', enJeuL.length,
            enJeuL.length ? enJeuL.map(function (j) { return esc(j.nom); }).join(', ') : 'personne pour le moment', enJeuL.length ? 'fb-kpi--on' : '');
        html += kpi('tofu.png', 'Actifs', actifs7 + ' <span style="font-size:.95rem;color:var(--color-text-muted);">sur 7 j</span>', actifs24 + ' sur les dernières 24 h');
        html += kpi('coffre.png', 'Temps de jeu total', duree(total), 'en moyenne ' + duree(total / joue) + ' par joueur');
        html += kpi('kama.png', 'Sessions', nombre(sessions), 'kamas cumulés : ' + kamas(joueurs.reduce(function (n, j) { return n + (j.kamas || 0); }, 0)));
        html += '</div>';

        html += vue === 'vagues' ? vueVagues() : vue === 'cartes' ? vueCartes(joueurs) : vueDash(joueurs, { enJeuL: enJeuL, dernier: dernier });
        html += '</div>';
        container.innerHTML = html;
        brancher(container, data);
        if (vue !== 'cartes' && !vaguesData && !vaguesErr) chargerVagues(container, data); /* (le tableau des vagues et les classes jouees, tous les persos) */
    }

    /* LE TABLEAU DES VAGUES (18/11/2026, « un board côté admin avec toutes les vagues, le % de win rate, le nombre de try, le nombre de fois gagné / perdu,
       pour savoir quelles ont été les vagues les plus simples et les plus dures, en fonction des classes », Mathieu). Les données : sql/087,
       ferme_admin_vagues() (chaque perso, ses parties rangées comprises : sa classe, la vague où il en est, ses défaites par vague depuis le début, et son
       journal des 50 dernières vagues depuis le 17/11/2026). Une vague passée compte une victoire (les revanches de boss sont à part), un essai = les
       défaites + la victoire. Le journal ajoute les victoires et défaites récentes, la durée et le monstre qui fait le plus mal. */
    var PALIERS_NOMS = ['Amakna', 'Chafers', 'Bworks', 'Craqueleurs', 'Dragoeufs', 'Wabbits', 'Koalaks', 'Dragon Cochon', 'Île de Moon', 'Forêt des Abraknydes'];
    var vaguesData = null, vaguesErr = null, vaguesCharge = false, vf = { classe: 'toutes', palier: 'tous', tri: 'vague', sens: 1 }, vfOuvertes = {}; /* (vfOuvertes : les vagues depliees, avec leurs persos, 15/12/2026 : « y'a moyen de savoir qui sont ceux qui l'ont passe ? », Mathieu) */
    try { var vfs = JSON.parse(localStorage.getItem('ferme-admin-vf') || 'null'); if (vfs) vf = Object.assign(vf, vfs); } catch (e) { /* rien */ }
    async function chargerVagues(container, data) {
        if (vaguesCharge) return; vaguesCharge = true;
        var r = await window.REN.supabase.rpc('ferme_admin_vagues');
        vaguesCharge = false;
        if (r.error || !r.data || !r.data.ok) { vaguesErr = r.error ? r.error.message : (r.data && r.data.erreur) || '?'; vaguesData = null; }
        else { vaguesErr = null; vaguesData = r.data.joueurs || []; }
        if (container.isConnected && vue !== 'cartes') rendre(container, data); else if (recherche.trim().length >= 2) majRecherche();
    }
    function persosVagues(joueurs) { /* chaque perso (la partie active et les parties rangees) : { nom, classe, vague, defaites, journal } */
        var L = [];
        joueurs.forEach(function (j) {
            L.push({ nom: j.nom, base: j.nom, classe: j.classe, vague: Number(j.vague) || 1, defaites: j.defaites || {}, journal: j.journal || [] });
            (j.parties || []).forEach(function (p) { L.push({ nom: j.nom + ' (' + (CLASSES[p.classe] || p.classe || '?') + ')', base: j.nom, classe: p.classe, vague: Number(p.vague) || 1, defaites: p.defaites || {}, journal: p.journal || [] }); });
        });
        return L;
    }
    function statsVagues(persos) {
        var S = {}, get = function (n) { return S[n] || (S[n] = { n: n, arrives: 0, passes: 0, essais: 0, victoires: 0, defaites: 0, bloques: 0, jV: 0, jD: 0, jDuree: 0, jNbV: 0, mal: {}, qui: [] }); };
        persos.forEach(function (p) {
            var num = Math.min(101, p.vague);
            for (var n = 1; n <= Math.min(100, num); n++) {
                var s = get(n), d = Number(p.defaites[n]) || 0; s.arrives++; s.defaites += d; s.essais += d; s.qui.push({ nom: p.nom, base: p.base, classe: p.classe, passe: n < num, d: d });
                if (n < num) { s.passes++; s.victoires++; s.essais++; } else if (d > 0) s.bloques++;
            }
            p.journal.forEach(function (e) {
                if (!e || !e.n || e.test || e.boss) return; var s = get(e.n);
                if (e.issue === 'gagne') { s.jV++; s.jDuree += e.duree || 0; s.jNbV++; } else s.jD++;
                (e.parMonstre || []).forEach(function (m) { s.mal[m[0]] = (s.mal[m[0]] || 0) + (m[1] || 0); });
            });
        });
        return Object.keys(S).map(function (k) { var s = S[k]; s.taux = s.essais ? s.victoires / s.essais : null; return s; });
    }
    /* LES MODIFS D'UNE VAGUE ET SES NOTES (20/12/2026, « je mets a jour des vagues ou des monstres, et j'arrive pas forcement a savoir si les notes qui ont ete
       donnees sont avant ou apres la maj », Mathieu) : les publications du bestiaire admin qui touchent la vague (« vague N », ou un monstre qui y frappe, d'apres
       le journal des joueurs : le nom dans la note de la publication), pour couper ses notes en avant / apres la derniere modif. */
    function modsVague(s) { var noms = s.mal || {};
        return (histoReglages || []).filter(function (x) { var m = /:\s*(.+)$/.exec(x.note || ''), nom = m ? m[1].trim() : '', v = /^vague (\d+)$/.exec(nom);
            if (v) return +v[1] === s.n; if (nom && noms[nom] != null) return true; return (x.changements || []).some(function (c) { return c.m === '_vagues' && +c.r === s.n; }); }); }
    function resumeMod(x) { var m = /:\s*(.+)$/.exec(x.note || ''), nom = m ? m[1].trim() : '?', C = (x.changements || []).slice(0, 3);
        return nom + (C.length ? ' : ' + C.map(function (c) { return /^vague /.test(nom) ? 'composition' : hrNom(c.r) + ' ' + (c.av == null ? 'jeu' : String(c.av).replace('.', ',')) + ' → ' + (c.ap == null ? 'jeu' : typeof c.ap === 'number' ? String(c.ap).replace('.', ',') : '…'); }).filter(function (t, i, L) { return L.indexOf(t) === i; }).join(', ') : ''); }
    var dateCourte = function (d) { return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(' ', ' à '); };
    var moyTxt = function (L) { if (!L.length) return '-'; var m = L.reduce(function (t, v) { return t + (+v.note || 0); }, 0) / L.length; return '<b style="color:' + nvCouleur(m) + ';">' + String(Math.round(m * 10) / 10).replace('.', ',') + '</b>'; };
    function vueVagues() {
        var html = '';
        if (vaguesErr) return html + '<div class="fb-carte" style="margin-top:14px;"><b>Le tableau des vagues n\'est pas encore branché.</b><p class="text-muted" style="margin:6px 0 0;">Il faut passer le fichier <code>sql/087-ferme-admin-vagues.sql</code> dans l\'éditeur SQL de Supabase (une seule fois). Réponse de la base : ' + esc(vaguesErr) + '</p></div>';
        if (!vaguesData) return html + '<p class="text-muted" style="margin-top:14px;">Chargement des vagues…</p>';
        var persos = persosVagues(vaguesData).filter(function (p) { return vf.classe === 'toutes' || p.classe === vf.classe; });
        var stats = statsVagues(persos).filter(function (s) { return vf.palier === 'tous' || Math.ceil(s.n / 10) === Number(vf.palier); });
        html += '<div class="fb-barre" style="margin-top:14px;"><span style="font-weight:700;">Classe</span><div class="fb-vues">'
            + [['toutes', 'Toutes']].concat(Object.keys(CLASSES).map(function (c) { return [c, CLASSES[c]]; })).map(function (c) { return '<button data-vf-classe="' + c[0] + '"' + (vf.classe === c[0] ? ' class="on"' : '') + '>' + c[1] + '</button>'; }).join('')
            + '</div><label for="vf-palier" style="font-weight:700;">Palier</label><select id="vf-palier" class="form-input" style="max-width:240px;"><option value="tous">Tous les paliers</option>'
            + PALIERS_NOMS.map(function (nm, k) { return '<option value="' + (k + 1) + '"' + (String(vf.palier) === String(k + 1) ? ' selected' : '') + '>' + (k * 10 + 1) + ' à ' + (k * 10 + 10) + ' : ' + nm + '</option>'; }).join('') + '</select>'
            + '<span class="text-muted" style="font-size:.8rem;">' + persos.length + ' perso' + (persos.length > 1 ? 's' : '') + ' compté' + (persos.length > 1 ? 's' : '') + ' (les parties rangées comprises)</span></div>';
        var fiables = stats.filter(function (s) { return s.essais >= 3; });
        var dures = fiables.slice().sort(function (a, b) { return a.taux - b.taux || b.defaites - a.defaites; }).slice(0, 5);
        var simples = fiables.filter(function (s) { return s.passes >= 2; }).sort(function (a, b) { return b.taux - a.taux || b.n - a.n; }).slice(0, 5); /* (a egalite, les vagues les plus loin d'abord : les premieres vagues a 100 % ne disent rien) */
        var pc = function (x) { return x == null ? '-' : Math.round(100 * x) + ' %'; };
        var top = function (titre, L, coul) { return '<div class="fb-carte"><div style="font-weight:800;margin-bottom:6px;">' + titre + '</div>' + (L.length ? L.map(function (s) { return '<div class="fb-ligne"><span style="font-weight:800;min-width:74px;">Vague ' + s.n + '</span><span style="color:' + coul + ';font-weight:800;min-width:48px;">' + pc(s.taux) + '</span><span class="text-muted" style="font-size:.8rem;">' + s.essais + ' essais, ' + s.defaites + ' défaites</span></div>'; }).join('') : '<p class="text-muted">Pas assez d\'essais.</p>') + '</div>'; };
        html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:12px;">' + top('Les plus dures (taux de réussite le plus bas)', dures, '#e74c3c') + top('Les plus simples', simples, '#2ecc71') + '</div>';
        var cols = [['vague', 'Vague'], ['arrives', 'Arrivés'], ['passes', 'Passée'], ['essais', 'Essais'], ['victoires', 'Victoires'], ['defaites', 'Défaites'], ['taux', 'Réussite'], ['note', 'Note (1 à 10)'], ['bloques', 'Bloqués ici'], ['journal', 'Récentes (V / D)'], ['mal', 'Fait le plus mal (récent)']];
        var nvPar = {}; (notesVagues.vagues || []).forEach(function (v) { nvPar[+v.vague] = v; }); /* (la note de difficulte moyenne de chaque vague, sql/100, toutes classes : 19/12/2026, « il me faudrait la note de difficulte ici aussi », Mathieu) */
        var noteDe = function (s) { var v = nvPar[s.n]; return v && v.moyenne != null ? +v.moyenne : null; };
        var val = function (s, k) { return k === 'note' ? (noteDe(s) == null ? -1 : noteDe(s)) : k === 'vague' ? s.n : k === 'journal' ? s.jV + s.jD : k === 'mal' ? 0 : k === 'taux' ? (s.taux == null ? -1 : s.taux) : s[k]; };
        stats.sort(function (a, b) { var x = val(a, vf.tri), y = val(b, vf.tri); return (x < y ? -1 : x > y ? 1 : a.n - b.n) * vf.sens; });
        html += '<div class="fb-table-wrap" style="margin-top:12px;overflow-x:auto;"><table class="fb-table"><thead><tr>' + cols.map(function (c) { return '<th data-vf-tri="' + c[0] + '" style="cursor:pointer;white-space:nowrap;">' + c[1] + (vf.tri === c[0] ? (vf.sens > 0 ? ' ▲' : ' ▼') : '') + '</th>'; }).join('') + '</tr></thead><tbody>';
        stats.forEach(function (s) {
            var t = s.taux, coul = t == null ? 'var(--color-text-muted)' : t < 0.35 ? '#e74c3c' : t < 0.6 ? '#f39c12' : '#2ecc71', mal = Object.keys(s.mal).sort(function (a, b) { return s.mal[b] - s.mal[a]; })[0];
            var tm = s.jNbV ? Math.round(s.jDuree / s.jNbV) : 0;
            var ouv = !!vfOuvertes[s.n];
            html += '<tr data-vf-ligne="' + s.n + '" style="cursor:pointer;" title="Voir les persos de cette vague"><td style="font-weight:800;white-space:nowrap;"><span class="text-muted" style="font-size:.7rem;">' + (ouv ? '▾' : '▸') + '</span> ' + s.n + (s.n % 10 === 0 ? ' <span class="text-muted" style="font-size:.75rem;">boss</span>' : '') + '</td><td>' + s.arrives + '</td><td>' + s.passes + '</td><td>' + s.essais + '</td><td>' + s.victoires + '</td><td>' + s.defaites + '</td>'
                + '<td style="min-width:120px;"><div style="display:flex;align-items:center;gap:6px;"><div style="flex:1;height:8px;border-radius:4px;background:var(--color-bg-input);overflow:hidden;"><div style="height:100%;width:' + (t == null ? 0 : Math.round(100 * t)) + '%;background:' + coul + ';"></div></div><b style="color:' + coul + ';min-width:38px;text-align:right;">' + pc(t) + '</b></div></td>'
                + '<td style="white-space:nowrap;">' + (function () { var m = noteDe(s), v = nvPar[s.n]; if (m == null) return ''; var t = '<b style="color:' + nvCouleur(m) + ';">' + String(Math.round(m * 10) / 10).replace('.', ',') + '</b> <span class="text-muted" style="font-size:.75rem;">(' + v.nb + ' note' + (+v.nb > 1 ? 's' : '') + ')</span>';
                var md = modsVague(s)[0]; if (md) { var ap = (notesVagues.notes || []).filter(function (x) { return +x.vague === s.n && new Date(x.cree_le) > new Date(md.maj); }); t += '<div style="font-size:.72rem;color:#7fb8ff;" title="Notes données après la dernière modif de cette vague ou de ses monstres (' + esc(dateCourte(md.maj)) + ')">↻ ' + dateCourte(md.maj).split(' à ')[0] + ' : ' + (ap.length ? moyTxt(ap) + ' (' + ap.length + ')' : 'pas encore noté') + '</div>'; } return t; })() + '</td>' + '<td>' + (s.bloques || '') + '</td><td style="white-space:nowrap;">' + (s.jV + s.jD ? s.jV + ' / ' + s.jD + (tm ? ' <span class="text-muted" style="font-size:.75rem;">(' + Math.floor(tm / 60) + ' min ' + (tm % 60) + ' s)</span>' : '') : '') + '</td><td>' + (mal ? esc(mal) : '') + '</td></tr>';
            if (ouv) {
                var CL_N = { iop: 'Iop', cra: 'Cra', osa: 'Osamodas', roub: 'Roublard', enu: 'Enutrof' }, CL_C = { iop: '#d9443c', cra: '#27a85a', osa: '#8e44ad', roub: '#3d7fd0', enu: '#c9921f' };
                var pilCl = function (c) { return '<span class="fb-cl" style="background:' + (CL_C[c] || '#666') + ';">' + esc(CL_N[c] || c || '?') + '</span>'; };
                var puce = function (q) { return '<span class="fb-puce">' + pilCl(q.classe) + '<b>' + esc(q.base || q.nom) + '</b>' + (q.d ? '<span class="fb-def">' + q.d + ' déf.</span>' : '') + '</span>'; };
                var pas = s.qui.filter(function (q) { return q.passe; }).sort(function (a, b) { return a.d - b.d || String(a.base).localeCompare(String(b.base)); }), blo = s.qui.filter(function (q) { return !q.passe; }).sort(function (a, b) { return b.d - a.d; });
                var votes = (notesVagues.notes || []).filter(function (v) { return +v.vague === s.n && (vf.classe === 'toutes' || v.cl === vf.classe); });
                var issueTx = function (v) { return v.issue === 'gagne' ? '<span style="color:#2ecc71;">gagnée</span>' : v.issue === 'fuite' ? '<span style="color:#f39c12;">abandonnée</span>' : '<span style="color:#e74c3c;">perdue</span>'; };
                var dateTx = function (d) { return d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(' ', ' à ') : ''; };
                var moyV = votes.length ? votes.reduce(function (t, v) { return t + (+v.note || 0); }, 0) / votes.length : null, mods = modsVague(s), der = mods[0];
                var avAp = der ? (function () { var t0 = new Date(der.maj), ap = votes.filter(function (v) { return new Date(v.cree_le) > t0; }), av = votes.filter(function (v) { return new Date(v.cree_le) <= t0; });
                    return '<div style="font-size:.8rem;margin:-4px 0 8px;padding:6px 8px;border-radius:8px;background:rgba(90,170,255,.08);">Dernière modif le <b>' + esc(dateCourte(der.maj)) + '</b> (' + esc(resumeMod(der)) + ')<br><span style="color:#7fb8ff;">Après : ' + ap.length + ' note' + (ap.length > 1 ? 's' : '') + ', moyenne ' + moyTxt(ap) + '</span> · avant : ' + av.length + ', moyenne ' + moyTxt(av) + '</div>'; })() : '';
                var lignesVotes = votes.map(function (v) { return { t: new Date(v.cree_le), v: v }; }).concat(mods.map(function (x) { return { t: new Date(x.maj), m: x }; })).sort(function (a, b) { return b.t - a.t; });
                while (lignesVotes.length && lignesVotes[lignesVotes.length - 1].m) lignesVotes.pop(); /* (les modifs plus anciennes que la premiere note ne disent rien) */
                html += '<tr class="fb-qui"><td colspan="' + cols.length + '" style="background:rgba(255,255,255,.03);padding:12px 14px;"><div class="fb-qui-grille">'
                    + '<div class="fb-qui-bloc"><div class="fb-qui-titre" style="color:#2ecc71;">Passée par ' + pas.length + '</div><div class="fb-puces">' + (pas.length ? pas.map(puce).join('') : '<span class="text-muted">personne</span>') + '</div>'
                    + (blo.length ? '<div class="fb-qui-titre" style="color:#f39c12;margin-top:12px;">Encore dessus : ' + blo.length + '</div><div class="fb-puces">' + blo.map(puce).join('') + '</div>' : '') + '</div>'
                    + '<div class="fb-qui-bloc"><div class="fb-qui-titre">Notes des joueurs : ' + votes.length + (moyV != null ? ', moyenne <b style="color:' + nvCouleur(moyV) + ';">' + String(Math.round(moyV * 10) / 10).replace('.', ',') + '</b> / 10' : '') + '</div>' + avAp
                    + (votes.length ? '<div style="max-height:260px;overflow:auto;"><table class="fb-votes"><thead><tr><th>Joueur</th><th>Classe</th><th>Note</th><th>Issue</th><th>Date</th></tr></thead><tbody>'
                        + lignesVotes.map(function (L) { if (L.m) return '<tr><td colspan="5" style="color:#7fb8ff;font-size:.75rem;border-top:1px dashed rgba(127,184,255,.5);">↻ modif du ' + esc(dateCourte(L.m.maj)) + ' : ' + esc(resumeMod(L.m)) + '</td></tr>'; var v = L.v; return '<tr><td><b>' + esc(v.pseudo || 'Sans compte') + '</b>' + (v.com ? ' <span title="a laissé un commentaire" style="opacity:.7;">💬</span>' : '') + '</td><td>' + pilCl(v.cl) + (v.niv ? ' <span class="text-muted">niv. ' + esc(v.niv) + '</span>' : '') + '</td>'
                            + '<td><b style="color:' + nvCouleur(+v.note) + ';">' + esc(v.note) + '</b></td><td>' + issueTx(v) + (v.revanche ? ' <span class="text-muted">(revanche)</span>' : v.refaite ? ' <span class="text-muted">(refaite)</span>' : '') + '</td><td class="text-muted">' + dateTx(v.cree_le) + '</td></tr>'; }).join('')
                        + '</tbody></table></div>' : '<span class="text-muted" style="font-size:.82rem;">' + (s.n <= 10 ? 'Pas de note sur les vagues 1 à 10.' : 'Aucune note pour l\'instant.') + '</span>') + '</div>'
                    + '</div></td></tr>';
            }
        });
        html += '</tbody></table></div><p class="text-muted" style="font-size:.78rem;margin-top:8px;">Réussite = victoires / essais. Une vague passée compte une victoire (les revanches de boss ne comptent pas), un essai = ses défaites + la victoire. « Récentes » vient du journal des 50 dernières vagues de chaque perso, tenu depuis le 17/11/2026 (durée moyenne d\'une victoire entre parenthèses). « Note » : la moyenne des notes de difficulté données par les joueurs à la fin de la vague (1 trop facile, 5 correcte, 10 impossible), toutes classes, à partir de la 11. Touche une ligne pour voir qui l\'a passée et qui est encore dessus, avec leurs défaites sur cette vague.</p>';
        return html;
    }

    function brancher(container, data) {
        var ch = document.getElementById('fb-cherche'); if (ch) ch.addEventListener('input', function () { recherche = ch.value; majRecherche(); });
        container.querySelectorAll('.fb-vues button').forEach(function (b) {
            b.addEventListener('click', function () {
                vue = b.getAttribute('data-vue'); try { localStorage.setItem('ferme-admin-vue', vue); } catch (e) { /* rien */ }
                rendre(container, data);
            });
        });
        container.querySelectorAll('th[data-tri]').forEach(function (th) {
            th.addEventListener('click', function () {
                var c = th.getAttribute('data-tri');
                tri = { cle: c, sens: tri.cle === c ? -tri.sens : (c === 'nom' || c === 'classe' ? 1 : -1) };
                rendre(container, data);
            });
        });
        var memoVf = function () { try { localStorage.setItem('ferme-admin-vf', JSON.stringify(vf)); } catch (e) { /* rien */ } };
        container.querySelectorAll('[data-vf-classe]').forEach(function (b) { b.addEventListener('click', function () { vf.classe = b.getAttribute('data-vf-classe'); memoVf(); rendre(container, data); }); });
        container.querySelectorAll('[data-vf-tri]').forEach(function (th) { th.addEventListener('click', function () { var c = th.getAttribute('data-vf-tri'); vf.sens = vf.tri === c ? -vf.sens : (c === 'vague' || c === 'taux' ? 1 : -1); vf.tri = c; memoVf(); rendre(container, data); }); });
        container.querySelectorAll('[data-vf-ligne]').forEach(function (tr) { tr.addEventListener('click', function () { var n = tr.getAttribute('data-vf-ligne'); if (vfOuvertes[n]) delete vfOuvertes[n]; else vfOuvertes[n] = true; rendre(container, data); }); });
        var vp = document.getElementById('vf-palier'); if (vp) vp.addEventListener('change', function () { vf.palier = vp.value; memoVf(); rendre(container, data); });
        container.querySelectorAll('[data-filtre]').forEach(function (b) { b.addEventListener('click', function () { filtre = b.getAttribute('data-filtre'); rendre(container, data); }); });
        var tc = document.getElementById('fb-tri-cartes');
        if (tc) tc.addEventListener('change', function () { triCartes = tc.value; rendre(container, data); });
        var sel = document.getElementById('ferme-acces');
        sel.addEventListener('change', function () {
            var m = MODES.filter(function (x) { return x[0] === sel.value; })[0];
            document.getElementById('ferme-acces-aide').textContent = m ? m[2] : '';
        });
        document.getElementById('ferme-acces-ok').addEventListener('click', async function () {
            var b = this; b.disabled = true;
            var r = await window.REN.supabase.rpc('ferme_admin_acces', { p_mode: sel.value });
            b.disabled = false;
            if (r.error || !r.data || !r.data.ok) { alert('Le changement n\'est pas passé : ' + (r.error ? r.error.message : (r.data && r.data.erreur) || '?')); return; }
            data.acces = r.data.acces; b.textContent = 'Enregistré ✓'; setTimeout(function () { b.textContent = 'Enregistrer'; }, 1500);
        });
        document.getElementById('ferme-rafraichir').addEventListener('click', function () { vaguesData = null; vaguesErr = null; window.tabFerme(container); });
        container.querySelectorAll('[data-dm-reset]').forEach(function (b) { b.addEventListener('click', async function () {
            var ps = b.getAttribute('data-dm-pseudo');
            if (!confirm('Réinitialiser le mot de passe de ' + ps + ' ?\n\nSon mot de passe actuel ne marchera plus. Tu recevras un mot de passe provisoire à lui transmettre.')) return;
            b.disabled = true; var r = await window.REN.supabase.rpc('ferme_admin_reset_mdp', { p_demande: b.getAttribute('data-dm-reset') });
            if (r.error || !r.data || !r.data.ok) { b.disabled = false; alert('La réinitialisation n\'est pas passée : ' + (r.error ? r.error.message : (r.data && r.data.erreur) || '?')); return; }
            mdpDonnes[b.getAttribute('data-dm-reset')] = { pseudo: r.data.pseudo, mdp: r.data.mdp }; lire(container);
        }); });
        container.querySelectorAll('[data-dm-fermer]').forEach(function (b) { b.addEventListener('click', async function () {
            if (!confirm('Classer la demande de ' + b.getAttribute('data-dm-pseudo') + ' sans toucher à son compte ?')) return;
            b.disabled = true; var r = await window.REN.supabase.rpc('ferme_admin_demande_fermer', { p_demande: b.getAttribute('data-dm-fermer') });
            if (r.error || !r.data || !r.data.ok) { b.disabled = false; alert('Ça n\'est pas passé : ' + (r.error ? r.error.message : (r.data && r.data.erreur) || '?')); return; }
            lire(container);
        }); });
        container.querySelectorAll('[data-sig-capture]').forEach(function (b) { b.addEventListener('click', async function () {
            var id = b.getAttribute('data-sig-capture'); b.disabled = true; b.textContent = 'Chargement…';
            var r = await window.REN.supabase.rpc('ferme_admin_signalement_capture', { p_id: id });
            if (r.error || !r.data || !r.data.ok) { b.disabled = false; b.textContent = 'Voir la capture'; alert('La capture n\'a pas pu être lue : ' + (r.error ? r.error.message : (r.data && r.data.erreur) || '?')); return; }
            sigCaptures[id] = r.data.capture; rendre(container, data);
        }); });
        container.querySelectorAll('[data-sig-grand]').forEach(function (a) { a.addEventListener('click', function (e) {
            e.preventDefault(); var src = sigCaptures[a.getAttribute('data-sig-grand')]; if (!src) return;
            var w = window.open('', '_blank'); if (w) { w.document.title = 'Capture du joueur'; var im = w.document.createElement('img'); im.src = src; im.style.maxWidth = '100%'; w.document.body.style.margin = '0'; w.document.body.style.background = '#111'; w.document.body.appendChild(im); }
        }); });
        container.querySelectorAll('[data-sig-details]').forEach(function (d) { d.addEventListener('toggle', function () { sigDetails[d.getAttribute('data-sig-details')] = d.open; }); });
        container.querySelectorAll('[data-sig-fermer]').forEach(function (b) { b.addEventListener('click', async function () {
            b.disabled = true; var r = await window.REN.supabase.rpc('ferme_admin_signalement_fermer', { p_id: b.getAttribute('data-sig-fermer'), p_suite: b.getAttribute('data-sig-suite') });
            if (r.error || !r.data || !r.data.ok) { b.disabled = false; alert('Ça n\'est pas passé : ' + (r.error ? r.error.message : (r.data && r.data.erreur) || '?')); return; }
            lire(container);
        }); });
        container.querySelectorAll('[data-sig-rouvrir]').forEach(function (a) { a.addEventListener('click', async function (e) {
            e.preventDefault(); var r = await window.REN.supabase.rpc('ferme_admin_signalement_fermer', { p_id: a.getAttribute('data-sig-rouvrir'), p_suite: null });
            if (r.error || !r.data || !r.data.ok) { alert('Ça n\'est pas passé : ' + (r.error ? r.error.message : (r.data && r.data.erreur) || '?')); return; }
            lire(container);
        }); });
        container.querySelectorAll('[data-dm-copier]').forEach(function (b) { b.addEventListener('click', function () {
            try { navigator.clipboard.writeText(b.getAttribute('data-dm-copier')); b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier'; }, 1500); } catch (e) { /* le texte reste selectionnable */ }
        }); });
    }

    /* les photos (sql/085) : chargees a part, seulement celles qui ont change depuis la derniere fois */
    async function chargerApercus(joueurs) {
        if (!joueurs.length || joueurs[0].id === undefined) { apercusOk = false; return false; }
        var manque = joueurs.filter(function (j) {
            if (!j.id || !j.apercu_le) return false;
            var a = apercus[j.id]; return !a || new Date(a.le).getTime() !== new Date(j.apercu_le).getTime();
        }).map(function (j) { return j.id; });
        if (!manque.length) return false;
        var r = await window.REN.supabase.rpc('ferme_admin_apercus', { p_ids: manque });
        if (r.error || !r.data || !r.data.ok) { apercusOk = false; return false; }
        (r.data.apercus || []).forEach(function (a) { apercus[a.id] = a; });
        return true;
    }

    async function lire(container) {
        var r = await window.REN.supabase.rpc('ferme_admin_joueurs');
        if (r.error || !r.data || !r.data.ok) return r;
        apercusOk = true;
        try { var sg = await window.REN.supabase.rpc('ferme_admin_signalements'); signalements = (sg.data && sg.data.ok && sg.data.signalements) || []; } catch (e) { signalements = []; } /* (les bugs signales, sql/098) */
        try { var hr = await window.REN.supabase.rpc('ferme_admin_reglages_historique', { p_nb: 300 }); histoReglages = (hr.data && hr.data.ok && hr.data.historique) || []; } catch (e) { histoReglages = []; } /* (l'historique des reglages publies, sql/103) */
        try { var nv = await window.REN.supabase.rpc('ferme_admin_notes_vagues'); notesVagues = (nv.data && nv.data.ok && nv.data) || { vagues: [], commentaires: [] }; } catch (e) { notesVagues = { vagues: [], commentaires: [] }; } /* (les notes des vagues, sql/100) */
        try { var dm = await window.REN.supabase.rpc('ferme_admin_demandes'); demandes = (dm.data && dm.data.ok && dm.data.demandes) || []; } catch (e) { demandes = []; } /* (les mots de passe oublies, sql/096) */
        if ((r.data.joueurs || []).length && r.data.joueurs[0].id === undefined) apercusOk = false; /* (la base n'a pas encore sql/085) */
        rendre(container, r.data);
        if (await chargerApercus(r.data.joueurs || []) && container.isConnected) rendre(container, r.data);
        return r;
    }

    window.tabFerme = async function (container) {
        var r = await lire(container);
        if (r.error || !r.data || !r.data.ok) {
            container.innerHTML = '<div class="admin-panel__title">Ferme d\'Incarnam : les joueurs</div><p class="text-muted">Impossible de lire les joueurs : '
                + esc(r.error ? r.error.message : (r.data && r.data.erreur) || '?') + '</p>';
            return;
        }
        /* (07/11/2026) : le board se met a jour tout seul toutes les 30 s tant que l'onglet est affiche */
        clearInterval(window.__fermeAuto);
        window.__fermeAuto = setInterval(function () {
            if (!container.isConnected || !container.querySelector('.fb')) { clearInterval(window.__fermeAuto); return; }
            if (document.hidden || container.offsetParent === null) return;
            var a = document.activeElement; if (a && container.contains(a) && (a.tagName === 'SELECT' || a.id === 'fb-cherche')) return; /* (pas pendant un choix dans une liste, ni pendant une recherche) */
            lire(container);
        }, 30000);
    };
})();
