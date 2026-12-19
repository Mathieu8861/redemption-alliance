-- =====================================================================
-- 102 : l'admin voit chaque note de difficulté, pas seulement la moyenne (19/12/2026)
-- ---------------------------------------------------------------------
-- Demande de Mathieu : « ça met les gens qui ont voté avec la date et la classe stp » (tableau des vagues de l'admin).
-- ferme_admin_notes_vagues renvoie en plus « notes » : chaque note hors mode test (vague, issue, note, date, joueur,
-- classe, niveau, revanche ou vague refaite, commentaire ou non), les 4 000 plus récentes. Lecture seule, rien n'est écrit.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.ferme_admin_notes_vagues()
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE parv JSON; coms JSON; tout JSON;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    SELECT COALESCE(json_agg(x ORDER BY x.vague), '[]'::JSON) INTO parv FROM (
        SELECT n.vague, count(*) AS nb, round(avg(n.note)::NUMERIC, 1) AS moyenne,
               count(*) FILTER (WHERE n.issue = 'gagne') AS gagnees, count(*) FILTER (WHERE n.issue <> 'gagne') AS perdues,
               round(avg(n.note) FILTER (WHERE n.issue = 'gagne')::NUMERIC, 1) AS moy_gagnees,
               round(avg(n.note) FILTER (WHERE n.issue <> 'gagne')::NUMERIC, 1) AS moy_perdues,
               count(DISTINCT n.joueur_id) AS joueurs, max(n.cree_le) AS derniere
          FROM ferme_notes_vagues n WHERE COALESCE((n.infos->>'test')::BOOLEAN, false) = false GROUP BY n.vague
    ) x;
    SELECT COALESCE(json_agg(y ORDER BY y.cree_le DESC), '[]'::JSON) INTO coms FROM (
        SELECT n.vague, n.issue, n.note, n.commentaire, n.infos, n.cree_le, j.pseudo, j.nom_fermier
          FROM ferme_notes_vagues n LEFT JOIN ferme_joueurs j ON j.id = n.joueur_id
         WHERE n.commentaire IS NOT NULL ORDER BY n.cree_le DESC LIMIT 150
    ) y;
    SELECT COALESCE(json_agg(z ORDER BY z.cree_le DESC), '[]'::JSON) INTO tout FROM (
        SELECT n.vague, n.issue, n.note, n.cree_le, j.pseudo, n.infos->>'cl' AS cl, n.infos->>'niv' AS niv,
               n.infos->>'revanche' AS revanche, (n.infos->>'refaite') IS NOT NULL AS refaite, n.commentaire IS NOT NULL AS com
          FROM ferme_notes_vagues n LEFT JOIN ferme_joueurs j ON j.id = n.joueur_id
         WHERE COALESCE((n.infos->>'test')::BOOLEAN, false) = false ORDER BY n.cree_le DESC LIMIT 4000
    ) z;
    RETURN json_build_object('ok', true, 'vagues', parv, 'commentaires', coms, 'notes', tout);
END $$;
