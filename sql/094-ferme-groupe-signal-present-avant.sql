-- =====================================================================
-- 094 : la Ferme d'Incarnam, le signal « présent » compte avant le ménage (28/11/2026)
-- ---------------------------------------------------------------------
-- Correctif de 092 : le ménage passait avant la mise à jour de celui qui signale. Un joueur qui revient
-- (ou dont le jeu vient d'être rechargé avec le nouveau code, alors que l'ancien ne signalait rien)
-- pouvait se faire sortir du groupe par son propre signal. Maintenant, « présent » met d'abord sa ligne
-- à jour, puis le ménage passe pour les autres. « parti » ne change pas.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.ferme_groupe_signal(p_jeton TEXT DEFAULT NULL, p_etat TEXT DEFAULT 'present')
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    IF p_etat = 'parti' THEN
        PERFORM ferme_groupe_nettoyer();
        UPDATE ferme_groupe_membres SET parti_le = NOW() WHERE joueur = v;
    ELSE
        UPDATE ferme_groupe_membres SET parti_le = NULL, vu_le = NOW() WHERE joueur = v;
        PERFORM ferme_groupe_nettoyer();
    END IF;
    RETURN json_build_object('ok', true, 'groupe', EXISTS (SELECT 1 FROM ferme_groupe_membres WHERE joueur = v));
END $$;
