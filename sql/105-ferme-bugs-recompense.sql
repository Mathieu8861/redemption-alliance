-- =====================================================================
-- 105 : 50 pépites pour un bug confirmé (31/12/2026)
-- ---------------------------------------------------------------------
-- « il faudrait que l'on offre 50 pépites aux gens qui relèvent un bug ; j'appuie sur un bouton pour bien confirmer que
-- c'est un bug ou non, et après validation les pépites partent à l'utilisateur » (Mathieu).
--
-- L'admin confirme par ferme_admin_signalement_fermer (sql/098), avec la suite « confirmé » (ou « pas un bug »).
-- ferme_bugs_confirmes : le joueur connecté demande SES signalements confirmés (90 derniers jours, 20 au plus).
-- Le jeu donne les pépites une seule fois par signalement (clé « bug:<id> » dans S_.ogr.recus). Lecture seule.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.ferme_bugs_confirmes(p_jeton TEXT)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID; r JSON;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'session'); END IF;
    SELECT COALESCE(json_agg(json_build_object('id', x.id, 'message', x.message) ORDER BY x.traite_le), '[]'::JSON) INTO r FROM (
        SELECT id, left(message, 140) AS message, traite_le FROM ferme_signalements
         WHERE joueur_id = v AND suite = 'confirmé' AND traite_le > NOW() - INTERVAL '90 days'
         ORDER BY traite_le DESC LIMIT 20
    ) x;
    RETURN json_build_object('ok', true, 'bugs', r);
END $$;

REVOKE ALL ON FUNCTION public.ferme_bugs_confirmes(TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.ferme_bugs_confirmes(TEXT) TO anon, authenticated;
