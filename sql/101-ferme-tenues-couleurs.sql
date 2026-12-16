-- =====================================================================
-- 101 : la Ferme d'Incarnam, les couleurs du perso des amis et du groupe (16/12/2026)
-- ---------------------------------------------------------------------
-- ✅ PASSÉ le 16/12/2026 avec l'accord de Mathieu (« Oui, passe-le »), vérifié : ferme_tenues renvoie couleurs, tete et tete_cle, ouverte à anon.
--
-- Pourquoi : à la sortie de la 1.6.0, un coéquipier du labo à plusieurs est un perso refait
-- (29zzw, FABRIQUES_REFAITS). Ses coiffe, cape et arme viennent déjà de ferme_tenues (091) ;
-- ses couleurs choisies à la création (perso.couleurs, 29zzx-couleurs-perso.js) n'y étaient pas :
-- sans elles, on le voit avec les couleurs d'origine de sa classe.
--
-- Ce que ça change : ferme_tenues renvoie en plus 'couleurs' (l'objet perso.couleurs de sa
-- sauvegarde, rien s'il n'en a pas ou s'il est anormalement gros). Rien d'autre n'est lisible,
-- rien n'est modifié.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.ferme_tenues(p_jeton TEXT DEFAULT NULL, p_ids UUID[] DEFAULT '{}')
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    RETURN json_build_object('ok', true, 'tenues', COALESCE((SELECT json_agg(json_build_object('id', j.id,
            'classe', COALESCE(j.etat -> 'perso' ->> 'classe', j.classe), 'sexe', j.etat -> 'perso' ->> 'sexe', 'look', j.etat -> 'perso' ->> 'look',
            'coiffe', j.etat -> 'equip' ->> 'coiffe', 'cape', j.etat -> 'equip' ->> 'cape', 'arme', j.etat -> 'equip' ->> 'arme',
            'tete', j.apercu_tete, 'tete_cle', j.apercu_tete_cle,
            'couleurs', CASE WHEN jsonb_typeof(j.etat -> 'perso' -> 'couleurs') = 'object' AND length((j.etat -> 'perso' -> 'couleurs')::TEXT) < 2000 THEN j.etat -> 'perso' -> 'couleurs' END))
        FROM ferme_joueurs j
        WHERE j.id = ANY ((COALESCE(p_ids, '{}'::uuid[]))[1:30]) AND j.id <> v
          AND (EXISTS (SELECT 1 FROM ferme_amis a WHERE a.etat = 'amis' AND ((a.demandeur = v AND a.cible = j.id) OR (a.demandeur = j.id AND a.cible = v)))
            OR EXISTS (SELECT 1 FROM ferme_groupe_membres m1 JOIN ferme_groupe_membres m2 ON m2.groupe = m1.groupe WHERE m1.joueur = v AND m2.joueur = j.id))), '[]'::json));
END $$;

REVOKE ALL ON FUNCTION public.ferme_tenues(TEXT, UUID[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ferme_tenues(TEXT, UUID[]) TO anon, authenticated;
