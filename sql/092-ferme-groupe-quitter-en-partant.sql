-- =====================================================================
-- 092 : la Ferme d'Incarnam, quitter le groupe en fermant le jeu (28/11/2026)
-- ---------------------------------------------------------------------
-- Demande de Mathieu : « si quelqu'un ferme le jeu, il est censé quitter le groupe aussi, je parle
-- vraiment de quitter, genre éteindre son PC, fermer la page, pas juste un refresh ou un changement
-- d'onglet puis revenir ».
--
-- Le navigateur ne sait pas dire si la page se ferme ou se recharge : dans les deux cas, le jeu signale
-- « parti » en partant (parti_le). Une page rechargée revient tout de suite et signale « présent »
-- (parti_le effacé) ; une page fermée ne revient pas : au bout de 2 minutes, le joueur sort du groupe.
-- Un PC éteint d'un coup ou une batterie vide ne signalent rien : tant que le jeu est ouvert, même
-- dans un onglet caché ou en combat, il signale « présent » chaque minute (vu_le) ; sans signe pendant
-- 10 minutes, le joueur sort du groupe.
-- Le ménage se fait à chaque lecture du groupe et à chaque signal (ferme_groupe_nettoyer), avec la sortie
-- habituelle (ferme_groupe_sortir, 089 : le chef passe la main, un groupe vide disparaît).
-- =====================================================================

ALTER TABLE public.ferme_groupe_membres ADD COLUMN IF NOT EXISTS parti_le TIMESTAMPTZ;

ALTER TABLE public.ferme_groupe_membres ADD COLUMN IF NOT EXISTS vu_le TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE OR REPLACE FUNCTION public.ferme_groupe_nettoyer()
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE r RECORD;
BEGIN
    FOR r IN SELECT joueur FROM ferme_groupe_membres
        WHERE (parti_le IS NOT NULL AND parti_le < NOW() - INTERVAL '2 minutes') OR vu_le < NOW() - INTERVAL '10 minutes' LOOP
        PERFORM ferme_groupe_sortir(r.joueur);
    END LOOP;
END $$;

REVOKE ALL ON FUNCTION public.ferme_groupe_nettoyer() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.ferme_groupe_signal(p_jeton TEXT DEFAULT NULL, p_etat TEXT DEFAULT 'present')
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    PERFORM ferme_groupe_nettoyer();
    IF p_etat = 'parti' THEN UPDATE ferme_groupe_membres SET parti_le = NOW() WHERE joueur = v;
    ELSE UPDATE ferme_groupe_membres SET parti_le = NULL, vu_le = NOW() WHERE joueur = v; END IF;
    RETURN json_build_object('ok', true, 'groupe', EXISTS (SELECT 1 FROM ferme_groupe_membres WHERE joueur = v));
END $$;

REVOKE ALL ON FUNCTION public.ferme_groupe_signal(TEXT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.ferme_groupe_signal(TEXT, TEXT) TO anon, authenticated;
