-- =====================================================================
-- 104 : la Ferme d'Incarnam, les messages entre amis (30/12/2026)
-- ---------------------------------------------------------------------
-- Demande de Mathieu : « fait en sorte qu'on puisse envoyer un message à un ami, qui s'affiche en bas à gauche ».
--
-- 1. Une table ferme_messages : qui écrit, à qui, le texte (200 caractères au plus), quand, lu ou non.
-- 2. ferme_message_envoyer(p_jeton, p_id, p_texte) : seulement à un ami accepté (ferme_amis, sql/088) ; 15 messages par minute et
--    400 par jour au plus. Les messages de plus de 30 jours sont effacés au passage.
-- 3. ferme_messages(p_jeton, p_depuis, p_lu) : les messages reçus et envoyés après p_depuis (50 au plus, les derniers), avec les amis
--    d'aujourd'hui seulement ; p_lu : ceux que je viens de lire, jusqu'à ce numéro.
--
-- Sécurité : comme les autres tables de la ferme, RLS activée et AUCUNE policy : tout passe par les fonctions, avec le jeton du joueur.
-- Un joueur ne lit que ses propres messages. Rien ne touche ferme_joueurs.
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.ferme_messages (
    id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    de       UUID NOT NULL REFERENCES public.ferme_joueurs(id) ON DELETE CASCADE,
    a        UUID NOT NULL REFERENCES public.ferme_joueurs(id) ON DELETE CASCADE,
    texte    TEXT NOT NULL CHECK (length(texte) BETWEEN 1 AND 200),
    cree_le  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    lu       BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT ferme_messages_pas_soi CHECK (de <> a)
);

CREATE INDEX IF NOT EXISTS ferme_messages_a ON public.ferme_messages (a, id DESC);

CREATE INDEX IF NOT EXISTS ferme_messages_de ON public.ferme_messages (de, id DESC);

ALTER TABLE public.ferme_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ferme_messages FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.ferme_message_envoyer(p_jeton TEXT, p_id UUID, p_texte TEXT)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID; q TEXT; m ferme_messages%ROWTYPE;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    q := btrim(regexp_replace(COALESCE(p_texte, ''), '[[:cntrl:][:space:]]+', ' ', 'g'));
    IF q = '' THEN RETURN json_build_object('ok', false, 'erreur', 'vide'); END IF;
    IF length(q) > 200 THEN RETURN json_build_object('ok', false, 'erreur', 'trop_long'); END IF;
    IF NOT EXISTS (SELECT 1 FROM ferme_amis WHERE etat = 'amis' AND ((demandeur = v AND cible = p_id) OR (demandeur = p_id AND cible = v))) THEN
        RETURN json_build_object('ok', false, 'erreur', 'plus_ami'); END IF;
    IF (SELECT count(*) FROM ferme_messages WHERE de = v AND cree_le > NOW() - INTERVAL '1 minute') >= 15
       OR (SELECT count(*) FROM ferme_messages WHERE de = v AND cree_le > NOW() - INTERVAL '1 day') >= 400 THEN
        RETURN json_build_object('ok', false, 'erreur', 'trop_messages'); END IF;
    INSERT INTO ferme_messages (de, a, texte) VALUES (v, p_id, q) RETURNING * INTO m;
    DELETE FROM ferme_messages WHERE cree_le < NOW() - INTERVAL '30 days';
    RETURN json_build_object('ok', true, 'message', json_build_object('id', m.id, 'ami', p_id, 'pseudo', ferme_nom(p_id), 'moi', true, 'texte', m.texte, 'le', m.cree_le, 'lu', true));
END $$;

CREATE OR REPLACE FUNCTION public.ferme_messages(p_jeton TEXT DEFAULT NULL, p_depuis BIGINT DEFAULT 0, p_lu BIGINT DEFAULT 0)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    IF COALESCE(p_lu, 0) > 0 THEN UPDATE ferme_messages SET lu = true WHERE a = v AND NOT lu AND id <= p_lu; END IF;
    RETURN json_build_object('ok', true, 'messages', COALESCE((
        SELECT json_agg(json_build_object('id', t.id, 'ami', t.ami, 'pseudo', ferme_nom(t.ami), 'moi', t.moi, 'texte', t.texte, 'le', t.cree_le, 'lu', t.lu) ORDER BY t.id)
          FROM (SELECT m.id, CASE WHEN m.de = v THEN m.a ELSE m.de END AS ami, m.de = v AS moi, m.texte, m.cree_le, (m.lu OR m.de = v) AS lu
                  FROM ferme_messages m
                 WHERE m.id > COALESCE(p_depuis, 0) AND (m.de = v OR m.a = v)
                   AND EXISTS (SELECT 1 FROM ferme_amis f WHERE f.etat = 'amis' AND ((f.demandeur = m.de AND f.cible = m.a) OR (f.demandeur = m.a AND f.cible = m.de)))
                 ORDER BY m.id DESC LIMIT 50) t), '[]'::json));
END $$;

REVOKE ALL ON FUNCTION public.ferme_message_envoyer(TEXT, UUID, TEXT) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.ferme_messages(TEXT, BIGINT, BIGINT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.ferme_message_envoyer(TEXT, UUID, TEXT) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.ferme_messages(TEXT, BIGINT, BIGINT) TO anon, authenticated;
