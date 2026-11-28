-- =====================================================================
-- 093 : la Ferme d'Incarnam, la mesure de fluidité du labo à plusieurs (28/11/2026)
-- ---------------------------------------------------------------------
-- Mathieu : « j'ai juste peur que lorsqu'on va arriver sur l'île à plusieurs, ça full lag à mort et que
-- personne ne prenne de plaisir », puis « Mesure + fluidité » au formulaire.
-- Pendant un labo lancé à plusieurs, le jeu de chaque joueur envoie chaque minute un petit résumé :
-- images par seconde, blocages, régularité des messages du groupe, monstres à l'écran, et la machine
-- (carte graphique, nombre de cœurs, taille de l'écran). Aucune donnée personnelle.
-- Personne ne lit ce tableau depuis le jeu : seulement l'admin, en SQL. Les mesures de plus de 30 jours
-- sont effacées au fil des envois.
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.ferme_mesures (
    id        BIGSERIAL PRIMARY KEY,
    joueur    UUID NOT NULL REFERENCES public.ferme_joueurs(id) ON DELETE CASCADE,
    cree_le   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    donnees   JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS ferme_mesures_joueur_le ON public.ferme_mesures (joueur, cree_le DESC);

ALTER TABLE public.ferme_mesures ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.ferme_mesure(p_jeton TEXT DEFAULT NULL, p_donnees JSONB DEFAULT NULL)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v UUID;
BEGIN
    v := ferme_qui(p_jeton);
    IF v IS NULL THEN RETURN json_build_object('ok', false, 'erreur', 'deconnecte'); END IF;
    IF p_donnees IS NULL OR jsonb_typeof(p_donnees) <> 'object' OR length(p_donnees::text) > 6000 THEN RETURN json_build_object('ok', false, 'erreur', 'donnees'); END IF;
    IF EXISTS (SELECT 1 FROM ferme_mesures WHERE joueur = v AND cree_le > NOW() - INTERVAL '20 seconds') THEN RETURN json_build_object('ok', false, 'erreur', 'trop_tot'); END IF;
    INSERT INTO ferme_mesures (joueur, donnees) VALUES (v, p_donnees);
    DELETE FROM ferme_mesures WHERE joueur = v AND cree_le < NOW() - INTERVAL '30 days';
    RETURN json_build_object('ok', true);
END $$;

REVOKE ALL ON FUNCTION public.ferme_mesure(TEXT, JSONB) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.ferme_mesure(TEXT, JSONB) TO anon, authenticated;
