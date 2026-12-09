-- =====================================================================
-- 099 : le compte des bugs signalés en attente, pour la pastille de l'admin dans le jeu (09/12/2026)
-- ---------------------------------------------------------------------
-- « mets-le que en admin dans le jeu, mais rajoute-moi un endroit où je peux voir ça, avec un raccourci sur le launcher
-- et une notification quand il y a un message » (Mathieu). Le jeu de l'admin demande toutes les 2 minutes combien de
-- signalements attendent, et le dernier arrivé (pour l'annoncer) : une réponse légère, sans la liste ni les captures.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.ferme_admin_signalements_nb()
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE n INTEGER; d RECORD;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    SELECT count(*) INTO n FROM ferme_signalements WHERE traite_le IS NULL;
    SELECT s.cree_le, j.pseudo, left(s.message, 90) AS message INTO d
      FROM ferme_signalements s LEFT JOIN ferme_joueurs j ON j.id = s.joueur_id WHERE s.traite_le IS NULL ORDER BY s.cree_le DESC LIMIT 1;
    RETURN json_build_object('ok', true, 'attente', n, 'dernier_le', d.cree_le, 'dernier_pseudo', d.pseudo, 'dernier_message', d.message);
END $$;

REVOKE ALL ON FUNCTION public.ferme_admin_signalements_nb() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.ferme_admin_signalements_nb() TO authenticated;
