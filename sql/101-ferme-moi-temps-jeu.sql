-- 101 : le temps de jeu du compte renvoye au jeu a la connexion (14/12/2026, « il faudrait que ce soit automatique », Mathieu) :
-- les cadeaux de Ror (27-arene.js) s'ouvrent tout seuls quand un compte a le niveau 50 et 10 h de jeu ; seul le serveur compte le temps.
-- Meme fonction qu'avant, un champ de plus (temps_jeu, en secondes). CREATE OR REPLACE garde les droits.
CREATE OR REPLACE FUNCTION public.ferme_moi(p_jeton text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
DECLARE v UUID; r RECORD;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN
        IF p_jeton IS NOT NULL AND p_jeton <> '' THEN RETURN json_build_object('ok', false, 'erreur', 'jeton'); END IF;
        IF auth.uid() IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
        RETURN json_build_object('ok', false, 'erreur', 'pas_testeur', 'pseudo', (SELECT username FROM profiles WHERE id = auth.uid()));
    END IF;
    SELECT j.id, j.invite, j.etat, j.version, j.temps_jeu, COALESCE(p.username, j.pseudo) AS pseudo INTO r
      FROM ferme_joueurs j LEFT JOIN profiles p ON p.id = j.user_id WHERE j.id = v;
    RETURN json_build_object('ok', true, 'id', r.id, 'invite', r.invite, 'pseudo', r.pseudo, 'etat', r.etat, 'version', r.version, 'temps_jeu', r.temps_jeu);
END $function$
