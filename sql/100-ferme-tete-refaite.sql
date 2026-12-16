-- =====================================================================
-- 100 : la Ferme d'Incarnam, la tête du perso refait chez les amis et le groupe (16/12/2026)
-- ---------------------------------------------------------------------
-- ✅ PASSÉ le 16/12/2026 avec l'accord de Mathieu (« Oui, passe-le »), vérifié : 3 colonnes, 2 fonctions ouvertes à anon.
--
-- Pourquoi : « à la sortie tout devra être comme sur ma partie admin » (Mathieu, 16/12/2026).
-- La petite tête des amis et du groupe (contacts) est dessinée par le jeu de celui qui regarde
-- (091, ferme_tenues). Le perso refait ne se dessine pas comme ça : il faudrait charger son modèle
-- (3 à 4 Mo par perso). À la place, chaque joueur dépose ici la photo de sa propre tête refaite
-- (96 x 96, PNG ou WebP, déjà prise par son jeu), avec la clé de sa tenue du moment ; ses amis la
-- relisent avec sa tenue et ne l'affichent que si la clé correspond (une tenue changée depuis
-- garde l'icône de la classe jusqu'à la photo suivante).
--
-- Ce que ça change :
--   1. deux colonnes dans ferme_joueurs (la photo de la tête et la clé de sa tenue) ;
--   2. ferme_apercu_tete : le jeu y dépose la photo (même identification que ferme_apercu,
--      image vérifiée : PNG ou WebP en base64, 20 Ko au plus (environ 5 Ko en pratique : 30 amis relus toutes les 3 min restent légers), une fois par minute au plus) ;
--   3. ferme_tenues : renvoie en plus la tête et sa clé.
-- Rien n'est effacé ni réécrit dans les fermes des joueurs.
-- =====================================================================

ALTER TABLE public.ferme_joueurs ADD COLUMN IF NOT EXISTS apercu_tete TEXT;
ALTER TABLE public.ferme_joueurs ADD COLUMN IF NOT EXISTS apercu_tete_cle TEXT;
ALTER TABLE public.ferme_joueurs ADD COLUMN IF NOT EXISTS apercu_tete_le TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION public.ferme_apercu_tete(p_jeton TEXT, p_tete TEXT, p_cle TEXT)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    IF p_tete IS NULL OR length(p_tete) > 20000 OR p_tete !~ '^data:image/(webp|png);base64,[A-Za-z0-9+/]+=*$'
       OR p_cle IS NULL OR length(p_cle) > 200 THEN
        RETURN json_build_object('ok', false, 'erreur', 'image');
    END IF;
    UPDATE ferme_joueurs SET apercu_tete = p_tete, apercu_tete_cle = p_cle, apercu_tete_le = NOW()
     WHERE id = v AND (apercu_tete_le IS NULL OR apercu_tete_le < NOW() - INTERVAL '1 minute');
    RETURN json_build_object('ok', true, 'pris', FOUND);
END $$;

CREATE OR REPLACE FUNCTION public.ferme_tenues(p_jeton TEXT DEFAULT NULL, p_ids UUID[] DEFAULT '{}')
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    RETURN json_build_object('ok', true, 'tenues', COALESCE((SELECT json_agg(json_build_object('id', j.id,
            'classe', COALESCE(j.etat -> 'perso' ->> 'classe', j.classe), 'sexe', j.etat -> 'perso' ->> 'sexe', 'look', j.etat -> 'perso' ->> 'look',
            'coiffe', j.etat -> 'equip' ->> 'coiffe', 'cape', j.etat -> 'equip' ->> 'cape', 'arme', j.etat -> 'equip' ->> 'arme',
            'tete', j.apercu_tete, 'tete_cle', j.apercu_tete_cle))
        FROM ferme_joueurs j
        WHERE j.id = ANY ((COALESCE(p_ids, '{}'::uuid[]))[1:30]) AND j.id <> v
          AND (EXISTS (SELECT 1 FROM ferme_amis a WHERE a.etat = 'amis' AND ((a.demandeur = v AND a.cible = j.id) OR (a.demandeur = j.id AND a.cible = v)))
            OR EXISTS (SELECT 1 FROM ferme_groupe_membres m1 JOIN ferme_groupe_membres m2 ON m2.groupe = m1.groupe WHERE m1.joueur = v AND m2.joueur = j.id))), '[]'::json));
END $$;

REVOKE ALL ON FUNCTION public.ferme_apercu_tete(TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ferme_apercu_tete(TEXT, TEXT, TEXT) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.ferme_tenues(TEXT, UUID[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ferme_tenues(TEXT, UUID[]) TO anon, authenticated;
