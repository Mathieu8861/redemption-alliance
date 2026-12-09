-- =====================================================================
-- 098 : « Signaler un bug » depuis le jeu (09/12/2026)
-- ---------------------------------------------------------------------
-- Demande de Mathieu : « rajouter un endroit visible sur l'écran PC et mobile où on peut signaler un bug, les gens
-- écrivent et ça nous est remonté direct », « un petit bouton visible sur l'écran ».
--
-- 1. ferme_signalements : un message par signalement, son genre (bug, affichage, lenteur, autre), ce que le jeu joint
--    tout seul (version, lieu, appareil, dernières erreurs) et une capture de l'écran (facultative, JPEG en data URL).
-- 2. ferme_signaler : le joueur connecté (jeton de jeu ou session du site) envoie son message. 6 par heure et par joueur,
--    120 par heure en tout ; sans compte reconnu, 15 par heure en tout.
-- 3. L'admin du site : ferme_admin_signalements (la liste, sans les captures), ferme_admin_signalement_capture (une
--    capture, à la demande), ferme_admin_signalement_fermer (réglé ou classé).
-- 4. Discord : chaque signalement part aussi dans un salon par un webhook, SI son adresse est rangée dans le coffre de
--    la base (vault, nom « ferme_discord_bugs »). Sans elle, rien ne part : le reste marche pareil.
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.ferme_signalements (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    joueur_id   UUID REFERENCES public.ferme_joueurs(id) ON DELETE SET NULL,
    message     TEXT NOT NULL,
    genre       TEXT,
    infos       JSONB,
    capture     TEXT,
    cree_le     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    traite_le   TIMESTAMPTZ,
    traite_par  UUID,
    suite       TEXT
);

ALTER TABLE public.ferme_signalements ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS ferme_signalements_cree ON public.ferme_signalements (cree_le DESC);

-- le joueur envoie son signalement
CREATE OR REPLACE FUNCTION public.ferme_signaler(p_jeton TEXT, p_message TEXT, p_genre TEXT, p_infos JSONB, p_capture TEXT)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID; m TEXT := left(trim(COALESCE(p_message, '')), 2000); c TEXT := p_capture; i JSONB := p_infos;
BEGIN
    IF length(m) < 5 THEN RETURN json_build_object('ok', false, 'erreur', 'court'); END IF;
    v := ferme_qui(p_jeton);
    IF v IS NOT NULL AND (SELECT count(*) FROM ferme_signalements WHERE joueur_id = v AND cree_le > NOW() - INTERVAL '1 hour') >= 6 THEN
        RETURN json_build_object('ok', false, 'erreur', 'trop');
    END IF;
    IF v IS NULL AND (SELECT count(*) FROM ferme_signalements WHERE joueur_id IS NULL AND cree_le > NOW() - INTERVAL '1 hour') >= 15 THEN
        RETURN json_build_object('ok', false, 'erreur', 'trop');
    END IF;
    IF (SELECT count(*) FROM ferme_signalements WHERE cree_le > NOW() - INTERVAL '1 hour') >= 120 THEN
        RETURN json_build_object('ok', false, 'erreur', 'trop');
    END IF;
    IF c IS NOT NULL AND (length(c) > 700000 OR c !~ '^data:image/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$') THEN c := NULL; END IF;
    IF i IS NOT NULL AND length(i::TEXT) > 8000 THEN i := NULL; END IF;
    INSERT INTO ferme_signalements (joueur_id, message, genre, infos, capture) VALUES (v, m, left(p_genre, 30), i, c);
    RETURN json_build_object('ok', true);
END $$;

-- l'admin : les signalements en attente (100 au plus) et les 30 derniers traités, sans les captures (lourdes)
CREATE OR REPLACE FUNCTION public.ferme_admin_signalements()
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE r JSON;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    SELECT COALESCE(json_agg(x ORDER BY (x.traite_le IS NOT NULL), COALESCE(x.traite_le, x.cree_le) DESC), '[]'::JSON) INTO r FROM (
        (SELECT s.id, j.pseudo, j.nom_fermier, j.classe, j.niveau, j.invite, s.message, s.genre, s.infos, (s.capture IS NOT NULL) AS a_capture, s.cree_le, s.traite_le, s.suite
           FROM ferme_signalements s LEFT JOIN ferme_joueurs j ON j.id = s.joueur_id WHERE s.traite_le IS NULL ORDER BY s.cree_le DESC LIMIT 100)
        UNION ALL
        (SELECT s.id, j.pseudo, j.nom_fermier, j.classe, j.niveau, j.invite, s.message, s.genre, s.infos, (s.capture IS NOT NULL) AS a_capture, s.cree_le, s.traite_le, s.suite
           FROM ferme_signalements s LEFT JOIN ferme_joueurs j ON j.id = s.joueur_id WHERE s.traite_le IS NOT NULL ORDER BY s.traite_le DESC LIMIT 30)
    ) x;
    RETURN json_build_object('ok', true, 'signalements', r);
END $$;

-- l'admin : la capture d'un signalement
CREATE OR REPLACE FUNCTION public.ferme_admin_signalement_capture(p_id UUID)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE c TEXT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    SELECT capture INTO c FROM ferme_signalements WHERE id = p_id;
    RETURN json_build_object('ok', c IS NOT NULL, 'capture', c);
END $$;

-- l'admin : un signalement réglé, ou classé sans suite (p_suite : 'réglé' ou 'classé' ; NULL le remet en attente)
CREATE OR REPLACE FUNCTION public.ferme_admin_signalement_fermer(p_id UUID, p_suite TEXT)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin) THEN RETURN json_build_object('ok', false, 'erreur', 'admin'); END IF;
    IF p_suite IS NULL THEN
        UPDATE ferme_signalements SET traite_le = NULL, traite_par = NULL, suite = NULL WHERE id = p_id;
    ELSE
        UPDATE ferme_signalements SET traite_le = NOW(), traite_par = auth.uid(), suite = left(p_suite, 30) WHERE id = p_id;
    END IF;
    RETURN json_build_object('ok', FOUND);
END $$;

-- Discord : le signalement part dans le salon du webhook rangé dans le coffre (rien sans lui). Jamais de mention
-- (allowed_mentions vide : un joueur qui écrit @everyone ne prévient personne). Une erreur ici n'empêche jamais
-- l'enregistrement du signalement.
CREATE OR REPLACE FUNCTION public.ferme_signalement_discord()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE u TEXT; j RECORD; t TEXT; lieu TEXT;
BEGIN
    BEGIN
        SELECT decrypted_secret INTO u FROM vault.decrypted_secrets WHERE name = 'ferme_discord_bugs' LIMIT 1;
        IF u IS NULL OR u = '' THEN RETURN NEW; END IF;
        SELECT pseudo, nom_fermier, classe, niveau INTO j FROM ferme_joueurs WHERE id = NEW.joueur_id;
        lieu := COALESCE(NEW.infos->>'lieuTexte', NEW.infos->>'lieu', '?');
        t := '**' || COALESCE(initcap(NEW.genre), 'Signalement') || '** de **' || COALESCE(j.pseudo, 'un joueur sans compte') || '**'
             || CASE WHEN j.nom_fermier IS NOT NULL THEN ' (' || j.nom_fermier || ', ' || COALESCE(j.classe, '?') || ' niveau ' || COALESCE(j.niveau::TEXT, '?') || ')' ELSE '' END
             || E'\n' || 'Où : ' || lieu || ' · ' || COALESCE(NEW.infos->>'appareil', '?')
             || CASE WHEN NEW.capture IS NOT NULL THEN ' · capture jointe' ELSE '' END
             || E'\n>>> ' || left(NEW.message, 1500);
        PERFORM net.http_post(url := u, body := jsonb_build_object('content', left(t, 1990), 'allowed_mentions', jsonb_build_object('parse', '[]'::JSONB)),
                              headers := '{"Content-Type": "application/json"}'::JSONB);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS ferme_signalement_discord ON public.ferme_signalements;

CREATE TRIGGER ferme_signalement_discord AFTER INSERT ON public.ferme_signalements FOR EACH ROW EXECUTE FUNCTION public.ferme_signalement_discord();

REVOKE ALL ON FUNCTION public.ferme_signaler(TEXT, TEXT, TEXT, JSONB, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.ferme_signaler(TEXT, TEXT, TEXT, JSONB, TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.ferme_admin_signalements() FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.ferme_admin_signalement_capture(UUID) FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.ferme_admin_signalement_fermer(UUID, TEXT) FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.ferme_signalement_discord() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.ferme_admin_signalements() TO authenticated;

GRANT EXECUTE ON FUNCTION public.ferme_admin_signalement_capture(UUID) TO authenticated;

GRANT EXECUTE ON FUNCTION public.ferme_admin_signalement_fermer(UUID, TEXT) TO authenticated;
