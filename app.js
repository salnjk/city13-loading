/* Écran de chargement City 13 RP.
   Sécurité : aucune ressource externe, aucun envoi de données, aucun innerHTML
   (textes posés via textContent). Le SteamID transmis par GMod n'est ni lu ni stocké ;
   seuls le choix « musique coupée » et la dernière image d'ouverture sont gardés en localStorage. */
(function () {
	/* ================================================================ réglages */
	// Images de fond : l'ordre est tiré au hasard à chaque connexion (voir « diaporama »)
	var IMAGES = ["assets/bg4.jpg", "assets/bg3.jpg", "assets/bg1.jpg", "assets/bg5.jpg", "assets/bg6.jpg", "assets/bg2.jpg"];

	// Préchargement : évite un écran noir au premier passage de chaque image
	for (var p = 0; p < IMAGES.length; p++) { var img = new Image(); img.src = IMAGES[p]; }
	var SLIDE_TIME = 12000;   // ms par image
	var TIP_TIME = 8000;      // ms par astuce
	var MUSIC_MAX = 0.08;     // volume max (très bas : simple fond sonore) (multiplié par le volume du joueur)

	// tag : CONSEIL (bleu), civ = RAPPEL CIVIQUE (jaune), warn = ATTENTION (rouge), lore = LORE (gris)
	var TIPS = [
		["warn", "ATTENTION", "Ne courez pas à proximité d'une unité de la Protection Civile : un citoyen pressé est un citoyen suspect."],
		["warn", "ATTENTION", "Ne fixez pas une unité de la Protection Civile dans les yeux. Baissez le regard et circulez."],
		["warn", "ATTENTION", "Le couvre-feu s'applique à tous. Un citoyen dehors la nuit devra s'expliquer."],
		["warn", "ATTENTION", "Résister à une interpellation (code 148) alourdit toujours la peine."],
		["warn", "ATTENTION", "Porter une arme sans autorisation (code 95) est l'un des crimes les plus sévèrement punis."],
		["civ", "RAPPEL CIVIQUE", "Un citoyen coopératif est un citoyen en sécurité."],
		["civ", "RAPPEL CIVIQUE", "Gardez votre carte d'identité sur vous. Un contrôle peut survenir à tout moment."],
		["civ", "RAPPEL CIVIQUE", "Signaler un comportement anti-citoyen est un devoir. L'Union récompense la loyauté."],
		["civ", "RAPPEL CIVIQUE", "Les rations sont distribuées aux citoyens en règle. Présentez-vous dans le calme."],
		["civ", "RAPPEL CIVIQUE", "Le bonheur est dans la conformité."],
		["", "CONSEIL", "Utilisez /me pour décrire vos actions et /it pour décrire l'environnement."],
		["", "CONSEIL", "Le Nexus garde la trace de tout : votre score de loyauté y est inscrit."],
		["", "CONSEIL", "Avec un score de loyauté de 20, vous devenez éligible à une licence commerciale de l'Union des Travailleurs Civils."],
		["", "CONSEIL", "Au-delà de 30 points de loyauté, vous êtes reconnu Loyaliste. Ce statut peut vous être retiré."],
		["", "CONSEIL", "La Borne d'assistance permet de contacter la Protection Civile en cas de besoin."],
		["", "CONSEIL", "L'Union des Travailleurs Civils recrute : un emploi, c'est des crédits et de la considération."],
		["", "CONSEIL", "Rangez vos biens dans votre coffre personnel : la rue n'est pas sûre."],
		["", "CONSEIL", "Un citoyen menotté peut être libéré par n'importe qui… si personne ne regarde."],
		["", "CONSEIL", "Les crédits se retirent et se déposent aux distributeurs de la ville."],
		["", "CONSEIL", "Appuyez sur Tab pour ouvrir votre inventaire et sur F1 pour gérer votre personnage."],
		["", "CONSEIL", "Restez à l'écoute des annonces : le code de la ville peut changer d'un instant à l'autre."],
		["lore", "LORE", "Paris n'existe plus. Depuis la Guerre de Sept Heures, on l'appelle la Cité 13."],
		["lore", "LORE", "Le premier superviseur faisait régner un ordre absolu. Sa mort n'a jamais été expliquée."],
		["lore", "LORE", "Le nouveau superviseur ferme les yeux sur beaucoup de choses… pour qui sait payer."],
		["lore", "LORE", "On murmure qu'un cercle de bourgeois aux poches pleines tient la moitié de la ville."],
		["lore", "LORE", "Au sein de la Protection Civile, les anciens rigoristes méprisent ceux qui se sont accommodés."],
		["lore", "LORE", "La ville pourrit debout. Certains attendent qu'elle tombe. D'autres préparent sa chute."],
		["lore", "LORE", "Centristes, Radicaux, Modérés : la Résistance a plusieurs couleurs, mais un seul ennemi."],
		["lore", "LORE", "Les unités de l'Overwatch ne patrouillent pas. Quand elles arrivent, c'est déjà trop tard."],
		["", "RÈGLE", "Restez dans votre personnage : ce qui se dit hors RP ne doit pas influencer le jeu (pas de métagaming)."],
		["", "RÈGLE", "Pas de meurtre sans raison RP. Chaque action doit avoir un motif cohérent."],
		["", "RÈGLE", "Jouez la peur : face à une arme ou à une unité Combine, votre personnage tient à sa vie."]
	];

	/* ================================================================ outils */
	function $(id) { return document.getElementById(id); }

	// Mode léger dans GMod (détecté par le navigateur, puis confirmé par les appels de GMod)
	var preview = false;
	function enableLite() { if (!preview && document.body.className.indexOf("lite") < 0) document.body.className += " lite"; }
	if (/GMod|Awesomium|Valve/i.test(navigator.userAgent || "") || window.gmod) enableLite();
	function shuffle(a) {
		for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
		return a;
	}
	function setText(el, text) { el.textContent !== undefined ? (el.textContent = text) : (el.innerText = text); }

	/* ================================================================ diaporama */
	// Ordre aléatoire à chaque connexion, sans jamais rouvrir sur la même image que la fois précédente
	// ni enchaîner deux fois la même image quand le diaporama recommence un tour.
	var lastFirst = null;
	try { lastFirst = window.localStorage && localStorage.getItem("c13_lastbg"); } catch (e) {}

	function newOrder(avoid) {
		var order = shuffle(IMAGES.slice(0));
		if (order.length > 1 && order[0] === avoid) {
			var j = 1 + Math.floor(Math.random() * (order.length - 1));
			var t = order[0]; order[0] = order[j]; order[j] = t;
		}
		return order;
	}

	var order = newOrder(lastFirst);
	try { localStorage.setItem("c13_lastbg", order[0]); } catch (e) {}

	var slides = [$("slideA"), $("slideB")], slideIndex = 0, imageIndex = 0, zoomFlip = false;

	function nextSlide() {
		var el = slides[slideIndex];
		var other = slides[1 - slideIndex];

		el.style.backgroundImage = "url('" + order[imageIndex] + "')";
		el.className = "slide";
		void el.offsetWidth; // relance l'animation
		el.className = "slide on " + (zoomFlip ? "zoom-b" : "zoom-a");
		other.className = other.className.replace(" on", "");

		zoomFlip = !zoomFlip;
		imageIndex = imageIndex + 1;
		if (imageIndex >= order.length) {
			order = newOrder(order[order.length - 1]); // nouveau tour, nouvel ordre
			imageIndex = 0;
		}
		slideIndex = 1 - slideIndex;
	}
	nextSlide();
	setInterval(nextSlide, SLIDE_TIME);

	/* ================================================================ astuces */
	var tips = shuffle(TIPS.slice(0)), tipIndex = 0;

	function showTip() {
		var tip = tips[tipIndex];
		var inner = $("tipInner");

		inner.className = "inner hide";
		setTimeout(function () {
			$("tipTag").className = "tag " + tip[0];
			setText($("tipTag"), tip[1]);
			setText($("tipText"), tip[2]);
			inner.className = "inner";
		}, 600);

		tipIndex = (tipIndex + 1) % tips.length;
	}
	showTip();
	setInterval(showTip, TIP_TIME);

	/* ================================================================ musique */
	var music = $("music"), playerVolume = 1, muted = false, fadeTimer;

	try { muted = window.localStorage && localStorage.getItem("c13_mute") === "1"; } catch (e) {}

	function targetVolume() { return muted ? 0 : Math.max(0, Math.min(1, MUSIC_MAX * playerVolume)); }

	function fadeTo(volume, done) {
		clearInterval(fadeTimer);
		fadeTimer = setInterval(function () {
			var v = music.volume, step = 0.03;
			if (Math.abs(v - volume) <= step) {
				music.volume = volume;
				clearInterval(fadeTimer);
				if (done) done();
			} else {
				music.volume = v + (v < volume ? step : -step);
			}
		}, 60);
	}

	function startMusic() {
		if (muted) return;
		music.volume = 0;
		var p = music.play();
		if (p && p.then) {
			// Navigateur classique : la lecture auto peut être bloquée → démarre au premier clic
			p.then(function () { fadeTo(targetVolume()); }, function () {
				document.addEventListener("click", function once() {
					document.removeEventListener("click", once);
					if (!muted) { music.play(); fadeTo(targetVolume()); }
				});
			});
		} else {
			fadeTo(targetVolume());
		}
	}

	function updateMuteButton() { $("mute").className = muted ? "muted" : ""; }

	$("mute").onclick = function (event) {
		if (event && event.stopPropagation) event.stopPropagation();
		muted = !muted;
		try { localStorage.setItem("c13_mute", muted ? "1" : "0"); } catch (e) {}
		updateMuteButton();

		if (muted) {
			fadeTo(0, function () { music.pause(); });
		} else {
			music.play();
			fadeTo(targetVolume());
		}
	};
	updateMuteButton();

	/* ================================================================ progression GMod */
	var filesTotal = 0, filesNeeded = 0, inGMod = false;

	var STATUS_FR = [
		[/workshop/i, "Synchronisation des ressources"],
		[/lua/i, "Chargement des scripts"],
		[/client info/i, "Transmission de votre identité"],
		[/starting lua/i, "Chargement des scripts"],
		[/map|world/i, "Chargement de la Cité"],
		[/precach/i, "Préparation des ressources"],
		[/download/i, "Téléchargement des ressources"],
		[/retrieving|server info/i, "Connexion à la Cité"],
		[/sending|signon|spawn/i, "Entrée en ville"]
	];

	function translateStatus(s) {
		for (var i = 0; i < STATUS_FR.length; i++) if (STATUS_FR[i][0].test(s)) return STATUS_FR[i][1];
		return "Connexion à la Cité";
	}

	function refreshProgress() {
		if (filesTotal > 0) {
			var done = Math.max(0, filesTotal - filesNeeded);
			$("progressFill").style.width = Math.min(100, Math.round(done / filesTotal * 100)) + "%";
		}
	}

	window.GameDetails = function (servername, serverurl, mapname, maxplayers, steamid, gamemode, volume, language) {
		inGMod = true; enableLite();
		if (mapname) setText($("mapText"), mapname);
		if (typeof volume === "number" && volume >= 0) playerVolume = volume;
		if (!muted && !music.paused) fadeTo(targetVolume());
	};
	window.SetStatusChanged = function (status) {
		inGMod = true; enableLite();
		setText($("statusText"), translateStatus(status || ""));
	};
	window.SetFilesTotal = function (total) { inGMod = true; filesTotal = total; refreshProgress(); };
	window.SetFilesNeeded = function (needed) {
		inGMod = true; filesNeeded = needed; refreshProgress();
		if (filesTotal > 0) setText($("fileText"), (filesTotal - needed) + " / " + filesTotal + " fichiers");
	};
	window.DownloadingFile = function (fileName) {
		inGMod = true;
		var short = String(fileName || "").split("/").pop();
		setText($("fileText"), short + (filesTotal > 0 ? "  —  " + (filesTotal - filesNeeded) + " / " + filesTotal : ""));
	};

	startMusic();

	/* ================================================================ aperçu hors GMod */
	setTimeout(function () {
		if (inGMod) return;
		preview = true; // simulation navigateur : ne pas passer en mode léger
		var fake = ["Retrieving server info", "Workshop Complete", "Downloading", "Starting Lua", "Sending client info", "Loading map"];
		var n = 120, left = n, step = 0;
		window.SetFilesTotal(n);
		window.SetStatusChanged(fake[0]);
		setInterval(function () {
			if (left === 0) { left = n; step = 0; return; } // recommence en boucle
			left = Math.max(0, left - Math.ceil(Math.random() * 3));
			window.SetFilesNeeded(left);
			window.DownloadingFile("models/city13/fichier_" + (n - left) + ".mdl");
			if (n - left >= (step + 1) * 20) window.SetStatusChanged(fake[Math.min(fake.length - 1, ++step)]);
		}, 400);
	}, 1500);
})();
