-- =====================================================================
-- 100 : la note de difficulté de chaque vague (13/12/2026)
-- ---------------------------------------------------------------------
-- Demande de Mathieu : « donner la possibilité au joueur après avoir fini une vague de la noter, dans l'historique
-- de fin de combat, la personne ne peut pas passer sans avoir noté, de 1 à 10 la difficulté, 5 étant une difficulté
-- raisonnable et correcte, avec la possibilité de laisser un commentaire, comme pour les tests des vagues 101 ».
--
-- 1. ferme_notes_vagues : une ligne par vague notée (le numéro, gagnée ou perdue, la note de 1 à 10, le commentaire
--    facultatif, et ce que le jeu joint : classe, niveau, durée, vie restante, revanche, mode test).
-- 2. ferme_noter_vague : le joueur connecté (jeton de jeu ou session du site) envoie sa note. 60 par heure et par joueur.
-- 3. ferme_admin_notes_vagues : pour l'admin du site, la moyenne par vague et les derniers commentaires.
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.ferme_notes_vagues (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    joueur_id    UUID REFERENCES public.ferme_joueurs(id) ON DELETE SET NULL,
    vague        INT NOT NULL,
    issue        TEXT,
    note         INT NOT NULL CHECK (note BETWEEN 1 AND 10),
    commentaire  TEXT,
    infos        JSONB,
    cree_le      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ferme_notes_vagues ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS ferme_notes_vagues_vague ON public.ferme_notes_vagues (vague, cree_le DESC);
CREATE INDEX IF NOT EXISTS ferme_notes_vagues_cree ON public.ferme_notes_vagues (cree_le DESC);

-- le joueur envoie sa note
CREATE OR REPLACE FUNCTION public.ferme_noter_vague(p_jeton TEXT, p_vague INT, p_issue TEXT, p_note INT, p_commentaire TEXT, p_infos JSONB)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID; c TEXT := NULLIF(left(trim(COALESCE(p_commentaire, '')), 600), ''); i JSONB := p_infos;
BEGIN
    IF p_note IS NULL OR p_note < 1 OR p_note > 10 OR p_vague IS NULL OR p_vague < 1 OR p_vague > 1000 THEN
        RETURN json_build_object('ok', false, 'erreur', 'note');
    END IF;
    v := ferme_qui(p_jeton);
    IF v IS NOT NULL AND (SELECT count(*) FROM ferme_notes_vagues WHERE joueur_id = v AND cree_le > NOW() - INTERVAL '1 hour') >= 60 THEN
        RETURN json_build_object('ok', false, 'erreur', 'trop');
    END IF;
    IF v IS NULL AND (SELECT count(*) FROM ferme_notes_vagues WHERE joueur_id IS NULL AND cree_le > NOW() - INTERVAL '1 hour') >= 60 THEN
        RETURN json_build_object('ok', false, 'erreur', 'trop');
    END IF;
    IF i IS NOT NULL AND length(i::TEXT) > 4000 THEN i := NULL; END IF;
    INSERT INTO ferme_notes_vagues (joueur_id, vague, issue, note, commentaire, infos) VALUES (v, p_vague, left(p_issue, 20), p_note, c, i);
    RETURN json_build_object('ok', true);
END $$;

-- l'admin : par vague, le nombre de notes, la moyenne (sans le mode test), gagnées et perdues ; et les 150 derniers commentaires
CREATE OR REPLACE FUNCTION public.ferme_admin_notes_vagues()
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE parv JSON; coms JSON;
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
    RETURN json_build_object('ok', true, 'vagues', parv, 'commentaires', coms);
END $$;

REVOKE ALL ON FUNCTION public.ferme_noter_vague(TEXT, INT, TEXT, INT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ferme_noter_vague(TEXT, INT, TEXT, INT, TEXT, JSONB) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.ferme_admin_notes_vagues() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ferme_admin_notes_vagues() TO authenticated;
