-- =====================================================================
-- 103 : l'historique des réglages publiés du bestiaire admin (19/12/2026)
-- ---------------------------------------------------------------------
-- Demande de Mathieu : « tiens un historique côté back office des modifications qui ont bien été push ».
-- ferme_admin_reglages_historique(p_nb) : les p_nb dernières publications pour tous (monstres_publie), chacune avec ce qui a changé
-- par rapport à la précédente : le monstre (ou _vagues), le réglage, avant, après. Lecture seule, pour un admin du site.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.ferme_admin_reglages_historique(p_nb INT DEFAULT 80)
RETURNS JSON LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE r JSON;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    WITH j AS (
        SELECT id, note, maj, par, valeur, LAG(valeur) OVER (ORDER BY id) AS avant
          FROM ferme_reglages_journal WHERE cle = 'monstres_publie'
    ), dern AS (
        SELECT * FROM j ORDER BY id DESC LIMIT LEAST(GREATEST(COALESCE(p_nb, 80), 1), 300)
    ), ch AS (
        SELECT d.id, m.k AS monstre, f.k AS reglage, f.av AS avant, f.ap AS apres
          FROM dern d
          CROSS JOIN LATERAL (
              SELECT k FROM jsonb_object_keys(CASE WHEN jsonb_typeof(d.valeur) = 'object' THEN d.valeur ELSE '{}'::JSONB END) k
              UNION SELECT k FROM jsonb_object_keys(CASE WHEN jsonb_typeof(d.avant) = 'object' THEN d.avant ELSE '{}'::JSONB END) k
          ) m
          CROSS JOIN LATERAL (
              SELECT ks.k, (CASE WHEN jsonb_typeof(d.avant -> m.k) = 'object' THEN d.avant -> m.k ELSE '{}'::JSONB END) -> ks.k AS av,
                           (CASE WHEN jsonb_typeof(d.valeur -> m.k) = 'object' THEN d.valeur -> m.k ELSE '{}'::JSONB END) -> ks.k AS ap
                FROM (SELECT jsonb_object_keys(CASE WHEN jsonb_typeof(d.valeur -> m.k) = 'object' THEN d.valeur -> m.k ELSE '{}'::JSONB END) k
                      UNION SELECT jsonb_object_keys(CASE WHEN jsonb_typeof(d.avant -> m.k) = 'object' THEN d.avant -> m.k ELSE '{}'::JSONB END) k) ks
          ) f
         WHERE (d.avant -> m.k) IS DISTINCT FROM (d.valeur -> m.k) AND f.av IS DISTINCT FROM f.ap
    )
    SELECT json_build_object('ok', true, 'historique', COALESCE(json_agg(x ORDER BY x.id DESC), '[]'::JSON)) INTO r FROM (
        SELECT d.id, d.note, d.maj, COALESCE(p.username, '') AS qui, (d.avant IS NULL) AS premiere,
               COALESCE((SELECT json_agg(json_build_object('m', c.monstre, 'r', c.reglage, 'av', c.avant, 'ap', c.apres) ORDER BY c.monstre, c.reglage) FROM ch c WHERE c.id = d.id), '[]'::JSON) AS changements
          FROM dern d LEFT JOIN profiles p ON p.id = d.par
    ) x;
    RETURN r;
END $$;

REVOKE ALL ON FUNCTION public.ferme_admin_reglages_historique(INT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ferme_admin_reglages_historique(INT) TO authenticated;
