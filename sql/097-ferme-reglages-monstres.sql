-- =====================================================================
-- 097 : les réglages des monstres modifiés depuis le bestiaire admin du jeu (05/12/2026)
-- ---------------------------------------------------------------------
-- Demande de Mathieu : « une interface admin du jeu où je peux cliquer sur un monstre, savoir ce qu'il fait, les dégâts,
-- les sorts en combien de temps, la vie, les cooldowns, et pouvoir les modifier moi-même et appuyer sur un bouton pour
-- apporter la modification ; commence par les monstres 1 à 50 » ; au formulaire : « Oui, passe le SQL », « ton mode test,
-- puis Publier », « les admins du site ».
--
-- Tout est AJOUTÉ, rien de ce qui existe n'est modifié.
-- 1. ferme_reglages : deux lignes, « monstres_essai » (lue par le mode test des admins) et « monstres_publie » (lue par
--    tous les joueurs). Valeur : { type du monstre : { réglage : nombre } }. Personne n'y touche directement (RLS sans
--    politique) : tout passe par les fonctions.
-- 2. ferme_reglages_journal : chaque écriture y est copiée, pour revenir à une version d'avant.
-- 3. ferme_reglages_monstres() : la lecture, pour le jeu (tout le monde).
--    ferme_admin_reglages() : les deux jeux de réglages et le journal, pour un admin du site (profiles.is_admin).
--    ferme_admin_reglages_ecrire(cle, valeur, note) : écrit l'essai ou la version publiée, pour un admin.
--    ferme_admin_reglages_version(id) : une version du journal, pour un admin (le retour en arrière).
-- Les instructions sont séparées par une ligne de marquage (la CLI n'en prend qu'une par appel).
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.ferme_reglages (
    cle     TEXT PRIMARY KEY CHECK (cle IN ('monstres_essai', 'monstres_publie')),
    valeur  JSONB NOT NULL DEFAULT '{}'::JSONB,
    maj     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    par     UUID
);
-- @@
ALTER TABLE public.ferme_reglages ENABLE ROW LEVEL SECURITY;
-- @@
CREATE TABLE IF NOT EXISTS public.ferme_reglages_journal (
    id      BIGSERIAL PRIMARY KEY,
    cle     TEXT NOT NULL,
    valeur  JSONB NOT NULL,
    note    TEXT,
    maj     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    par     UUID
);
-- @@
ALTER TABLE public.ferme_reglages_journal ENABLE ROW LEVEL SECURITY;
-- @@
INSERT INTO public.ferme_reglages (cle, valeur) VALUES ('monstres_essai', '{}'::JSONB), ('monstres_publie', '{}'::JSONB) ON CONFLICT (cle) DO NOTHING;
-- @@
CREATE OR REPLACE FUNCTION public.ferme_reglages_monstres()
RETURNS JSON LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT json_build_object('ok', true,
        'publie', (SELECT valeur FROM ferme_reglages WHERE cle = 'monstres_publie'),
        'essai', (SELECT valeur FROM ferme_reglages WHERE cle = 'monstres_essai'),
        'maj', (SELECT max(maj) FROM ferme_reglages));
$$;
-- @@
REVOKE ALL ON FUNCTION public.ferme_reglages_monstres() FROM PUBLIC;
-- @@
GRANT EXECUTE ON FUNCTION public.ferme_reglages_monstres() TO anon, authenticated;
-- @@
CREATE OR REPLACE FUNCTION public.ferme_admin_reglages()
RETURNS JSON LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE r JSON;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    SELECT json_build_object('ok', true,
        'publie', (SELECT valeur FROM ferme_reglages WHERE cle = 'monstres_publie'),
        'essai', (SELECT valeur FROM ferme_reglages WHERE cle = 'monstres_essai'),
        'journal', COALESCE((SELECT json_agg(x ORDER BY x.id DESC) FROM (
            SELECT j.id, j.cle, j.note, j.maj, COALESCE(p.username, '') AS qui,
                   (SELECT count(*) FROM jsonb_object_keys(j.valeur)) AS monstres
            FROM ferme_reglages_journal j LEFT JOIN profiles p ON p.id = j.par
            ORDER BY j.id DESC LIMIT 30) x), '[]'::JSON))
    INTO r;
    RETURN r;
END;
$$;
-- @@
REVOKE ALL ON FUNCTION public.ferme_admin_reglages() FROM PUBLIC;
-- @@
GRANT EXECUTE ON FUNCTION public.ferme_admin_reglages() TO authenticated;
-- @@
CREATE OR REPLACE FUNCTION public.ferme_admin_reglages_ecrire(p_cle TEXT, p_valeur JSONB, p_note TEXT DEFAULT NULL)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    IF p_cle NOT IN ('monstres_essai', 'monstres_publie') THEN RETURN json_build_object('ok', false, 'erreur', 'cle'); END IF;
    IF p_valeur IS NULL OR jsonb_typeof(p_valeur) <> 'object' THEN RETURN json_build_object('ok', false, 'erreur', 'valeur'); END IF;
    IF octet_length(p_valeur::TEXT) > 200000 THEN RETURN json_build_object('ok', false, 'erreur', 'taille'); END IF;
    UPDATE ferme_reglages SET valeur = p_valeur, maj = NOW(), par = auth.uid() WHERE cle = p_cle;
    INSERT INTO ferme_reglages_journal (cle, valeur, note, par) VALUES (p_cle, p_valeur, left(p_note, 300), auth.uid());
    RETURN json_build_object('ok', true, 'maj', NOW());
END;
$$;
-- @@
REVOKE ALL ON FUNCTION public.ferme_admin_reglages_ecrire(TEXT, JSONB, TEXT) FROM PUBLIC;
-- @@
GRANT EXECUTE ON FUNCTION public.ferme_admin_reglages_ecrire(TEXT, JSONB, TEXT) TO authenticated;
-- @@
CREATE OR REPLACE FUNCTION public.ferme_admin_reglages_version(p_id BIGINT)
RETURNS JSON LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v JSONB; c TEXT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    SELECT valeur, cle INTO v, c FROM ferme_reglages_journal WHERE id = p_id;
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'introuvable'); END IF;
    RETURN json_build_object('ok', true, 'cle', c, 'valeur', v);
END;
$$;
-- @@
REVOKE ALL ON FUNCTION public.ferme_admin_reglages_version(BIGINT) FROM PUBLIC;
-- @@
GRANT EXECUTE ON FUNCTION public.ferme_admin_reglages_version(BIGINT) TO authenticated;
