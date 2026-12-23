"""Builds the French pages (site/fr/) from the English ones.
Run after changing any English text:  python build_fr.py
It stops with an error if an English sentence below is no longer on the page, so nothing goes out half translated."""
import io, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = "https://dallaireseb-spec.github.io/local-business-websites/"

COMMON = [
    ('<html lang="en-CA">', '<html lang="fr-CA">'),
    ('href="favicon.svg"', 'href="../favicon.svg"'),
    ('href="icon-180.png"', 'href="../icon-180.png"'),
    ('href="manifest.webmanifest"', 'href="../manifest.webmanifest"'),
    ('href="styles.css?', 'href="../styles.css?'),
    ('src="links.js?', 'src="../links.js?'),
    ('src="track.js?', 'src="../track.js?'),
    ('src="snow.js?', 'src="../snow.js?'),
    ('src="prefs.js?', 'src="../prefs.js?'),
    ('lang="fr" hreflang="fr-CA" aria-label="Version française">FR<', 'lang="en" hreflang="en-CA" aria-label="English version">EN<'),
    ('>Work</a>', '>Projets</a>'),
    ('>Approach</a>', '>Approche</a>'),
    ('Book<span class="bar-more"> a shoot</span></a>', 'Réserver<span class="bar-more"> un tournage</span></a>'),
    ("That's a wrap.", "C'est dans la boîte."),
    ('Shot &amp; cut by', 'Tourné et monté par'),
    ('Script · Shoot · Edit</dd>', 'Scénario · Tournage · Montage</dd>'),
    ('<dt>Languages</dt>', '<dt>Langues</dt>'),
    ('<dt>Year</dt>', '<dt>Année</dt>'),
    ("Tell me about the job, the crew and when you're on site. I'll get back to you within a day or two with how I'd shoot it and what the edit would look like. Ottawa and the surrounding area, in English or French.",
     "Parlez-moi du chantier, de l'équipe et de vos dates. Je vous reviens d'ici un jour ou deux avec ma vision du tournage et du montage. Ottawa et les environs, en français ou en anglais."),
]

INDEX = [
    ('Jack Sonkodi · Film &amp; edit for the trades · Ottawa', 'Jack Sonkodi · Vidéo pour les métiers de la construction · Ottawa'),
    ('Jack Sonkodi shoots and edits video for roofers, framers, concrete and landscaping crews around Ottawa. You build spaces. We build stories.',
     "Jack Sonkodi tourne et monte des vidéos pour les couvreurs, charpentiers, bétonneurs et paysagistes de la région d'Ottawa. Vous bâtissez des espaces. On bâtit des histoires."),
    ('Scripting, shooting and editing for roofers, framers, concrete and landscaping crews around Ottawa.',
     "Scénario, tournage et montage pour les couvreurs, charpentiers, bétonneurs et paysagistes de la région d'Ottawa."),
    (f'og:url" content="{BASE}"', f'og:url" content="{BASE}fr/"'),
    (f'canonical" href="{BASE}"', f'canonical" href="{BASE}fr/"'),
    ('href="fr/"', 'href="../"'),
    ('src="main.js?', 'src="../main.js?'),
    ('  <script src="gift.js?v=20261222a"></script>\n', ''),
    ('You build spaces.<br>We build stories.', 'Vous bâtissez des espaces.<br>On bâtit des histoires.'),
    ('aria-label="All reels"', 'aria-label="Toutes les vidéos"'),
    ("The trades are full of great stories. Most businesses just aren't telling them.",
     "Les métiers regorgent de belles histoires. La plupart des entreprises ne les racontent pas."),
    ('Selected work', 'Projets choisis'),
    ('Three projects, start to finish. The rest are in the <a href="#top">reel at the top ↑</a>',
     'Trois projets, du début à la fin. Les autres sont <a href="#top">en haut de la page ↑</a>'),
    ('Roofing · 2026', 'Toiture · 2026'), ('Ads · 2026', 'Publicité · 2026'), ('Landscaping · 2026', 'Paysagement · 2026'),
    ('The brief', 'Le mandat'), ('What I made', "Ce que j'ai fait"), ('Watch on Instagram', 'Voir sur Instagram'),
    ('Toitures Cossette wanted their clients to see how far the crew goes for them, whatever the weather and whatever the job.',
     "Toitures Cossette voulait montrer à ses clients tout ce que l'équipe fait pour eux, peu importe la météo et peu importe le chantier."),
    ('I wrote the concept and the script, shot it on site with the crew and cut the film, all produced in French for the customers they serve.',
     "J'ai écrit le concept et le scénario, tourné sur place avec l'équipe et monté le film, le tout en français pour leur clientèle."),
    ('Concept · Script · Shoot · Edit · French', 'Concept · Scénario · Tournage · Montage'),
    ('Launch ad', 'Pub de lancement'),
    ('Troy was launching a new page for his window-cleaning business and needed something to open it with.',
     "Troy lançait une nouvelle page pour son entreprise de lavage de vitres et il lui fallait une vidéo pour l'ouvrir."),
    ('Strategy first: who the ad is for and what it has to make them feel. Then the script, the shoot and the edit, built to grab attention in the first seconds and build trust by the end.',
     "D'abord la stratégie : à qui s'adresse la pub et ce qu'elle doit faire ressentir. Ensuite le scénario, le tournage et le montage, pour capter l'attention dès les premières secondes et gagner la confiance avant la fin."),
    ('Strategy · Script · Shoot · Edit', 'Stratégie · Scénario · Tournage · Montage'),
    ('A six-truck backyard build in Carleton Place, and a crew that wanted it to look as good on screen as it does in person.',
     "Une cour aménagée à Carleton Place, six camions sur place, et une équipe qui voulait que ce soit aussi beau à l'écran qu'en personne."),
    ('I shot the finished space and cut it so people see the yard the way the homeowners will live in it.',
     "J'ai filmé l'espace terminé et je l'ai monté pour qu'on voie la cour comme les propriétaires vont la vivre."),
    ('<p class="credit">Shoot · Edit</p>', '<p class="credit">Tournage · Montage</p>'),
    ("Phone pics<br>won't win you<br><em>the next job.</em>", 'Vos photos de cell<br>ne gagneront pas<br><em>le prochain contrat.</em>'),
    ('Your work deserves more than a few photos snapped between tasks. I write the video, shoot it and edit it myself, from the first idea to the final cut, so nothing gets lost between your job site and the screen.',
     "Votre travail mérite mieux que quelques photos prises entre deux tâches. J'écris la vidéo, je la tourne et je la monte moi-même, de la première idée à la version finale, pour que rien ne se perde entre le chantier et l'écran."),
    ("Some videos are built to stop the scroll. Others are slower and quieter, and those are usually the ones that win you the job. I'll make you both, in English or in French.",
     "Certaines vidéos sont faites pour arrêter le défilement. D'autres sont plus lentes et plus calmes, et ce sont souvent elles qui vous font décrocher le contrat. Je vous fais les deux, en français ou en anglais."),
    ('>Scripting<', '>Scénario<'), ('>Shooting<', '>Tournage<'), ('>Editing<', '>Montage<'),
    ("Before anyone picks up a camera, I write the plan: what the video is for, the story it tells, the shots we need and when on the job to get them. You know exactly what we're making before shoot day.",
     "Avant de sortir la caméra, j'écris le plan : à quoi sert la vidéo, l'histoire qu'elle raconte, les plans qu'il nous faut et le bon moment pour les tourner. Vous savez exactement ce qu'on fait avant le jour du tournage."),
    ("I'm on site with your crew: up on the roof at six in the morning, in the dust when the saw's going. I bring the drone too, for when the trusses go up and you want the whole frame in one shot.",
     "Je suis sur le chantier avec votre équipe : sur le toit à six heures du matin, dans la poussière quand la scie tourne. J'apporte aussi le drone, pour quand les fermes montent et que vous voulez toute la charpente dans un seul plan."),
    ('Then I take it into the edit. Pacing, sound and a clean colour grade are what turn hours of site footage into something people actually watch, from a quick reel to a full project video.',
     "Ensuite, je passe au montage. Le rythme, le son et une belle colorimétrie transforment des heures d'images de chantier en quelque chose que les gens regardent vraiment, du court reel à la vidéo complète d'un projet."),
    ('Book a shoot</a>', 'Réserver un tournage</a>'),
    ('Got a build worth filming?', 'Un chantier à filmer?'),
    ('@scaljng on Instagram', '@scaljng sur Instagram'),
    ('Back to top ↑', 'Retour en haut ↑'),
]

CONTACT = [
    ('Contact · Jack Sonkodi · Film &amp; edit for the trades · Ottawa', 'Contact · Jack Sonkodi · Vidéo pour les métiers de la construction · Ottawa'),
    ('Book a shoot with Jack Sonkodi: video shooting and editing for construction and trades crews around Ottawa.',
     "Réservez un tournage avec Jack Sonkodi : vidéo pour les équipes de construction et de métiers de la région d'Ottawa."),
    ('content="Book a shoot · Jack Sonkodi"', 'content="Réserver un tournage · Jack Sonkodi"'),
    ('Tell Jack about the job and book a shoot. Video for trades and construction crews around Ottawa.',
     "Parlez du chantier à Jack et réservez un tournage. Vidéo pour les équipes de métiers de la région d'Ottawa."),
    (f'og:url" content="{BASE}contact.html"', f'og:url" content="{BASE}fr/contact.html"'),
    (f'canonical" href="{BASE}contact.html"', f'canonical" href="{BASE}fr/contact.html"'),
    ('href="fr/contact.html"', 'href="../contact.html"'),
    ('src="contact.js?', 'src="../contact.js?'),
    ('← Back to the site', '← Retour au site'), ('Back to the site ↑', 'Retour au site ↑'),
    ('<h1 class="contact-title">Book a shoot</h1>', '<h1 class="contact-title">Réserver un tournage</h1>'),
    ('Your name', 'Votre nom'), ('Email or phone', 'Courriel ou téléphone'),
    ("What's the job?", "C'est quel genre de chantier?"),
    ('"Roofing"', '"Toiture"'), ('>Roofing<', '>Toiture<'), ('"Framing"', '"Charpente"'), ('>Framing<', '>Charpente<'),
    ('"Concrete"', '"Béton"'), ('>Concrete<', '>Béton<'), ('"Landscaping"', '"Paysagement"'), ('>Landscaping<', '>Paysagement<'),
    ('"Something else"', '"Autre chose"'), ('>Something else<', '>Autre chose<'),
    ('What do you need?', 'Il vous faut quoi?'),
    ('"Quick reel"', '"Court reel"'), ('>Quick reel<', '>Court reel<'), ('"Ad"', '"Publicité"'), ('>Ad<', '>Publicité<'),
    ('"Full project video"', '"Vidéo complète du projet"'), ('>Full project video<', '>Vidéo complète du projet<'),
    ('"Not sure yet"', '"Pas encore certain"'), ('>Not sure yet<', '>Pas encore certain<'),
    ('When are you on site? (optional)', 'Quand êtes-vous sur le chantier? (facultatif)'),
    ('e.g. two weeks in May, in Kanata', 'p. ex. deux semaines en mai, à Kanata'),
    ('Anything else? (optional)', 'Autre chose à ajouter? (facultatif)'),
    ('The crew, the site, what the video is for', "L'équipe, le chantier, à quoi servira la vidéo"),
    ('Write the email', 'Écrire le courriel'),
    ('Almost there', 'On y est presque'),
    ("Your email app should have opened with the message ready to send. If it didn't, copy the message below and send it to",
     "Votre application de courriel devrait s'être ouverte avec le message prêt à envoyer. Sinon, copiez le message ci-dessous et envoyez-le à"),
    ('Copy message', 'Copier le message'), ('Edit message', 'Modifier le message'),
    ('<dt>Email</dt>', '<dt>Courriel</dt>'), ('<dt>Phone</dt>', '<dt>Téléphone</dt>'), ('<dt>Based in</dt>', '<dt>Basé à</dt>'),
]

os.makedirs(os.path.join(HERE, "site", "fr"), exist_ok=True)
for name, pairs in (("index.html", INDEX), ("contact.html", CONTACT)):
    page = io.open(os.path.join(HERE, "site", name), encoding="utf-8").read()
    for en, fr in pairs + COMMON:  # page texts first: they are the longer, more specific ones
        if en not in page:
            sys.exit(f"{name}: English text not found, update build_fr.py: {en[:80]}")
        page = page.replace(en, fr)
    io.open(os.path.join(HERE, "site", "fr", name), "w", encoding="utf-8", newline="").write(page)
    print("built fr/" + name)
