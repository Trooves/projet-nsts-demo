/* START OF COMPILED CODE */

/* START-USER-IMPORTS */
import { EventBus } from "../EventBus";
import { Golem, Slime, Totem, Imp, creerMonstreAleatoire, creerMonstre } from '../classes/MonsterClasses';
import Player from '../classes/Player';
/* END-USER-IMPORTS */

export default class Game extends Phaser.Scene {

	constructor() {
		super("Game");
	}

	/** @returns {void} */
	editorCreate() {
		this.add.image(512, 283, "bg_1_1 (1)");
		this.events.emit("scene-awake");
	}

	/* START-USER-CODE */

	// Initialiser le système de runes
	initRuneSystem() {
		// Tableau 2D : [monstres, runes]
		// Chaque position correspond à une case du terrain
		this.runeGrid = [
			[null, null, null], // Ligne 0: Monstres (positions 0, 1, 2)
			[null, null, null]  // Ligne 1: Runes (positions 0, 1, 2)
		];
		
		// Positions correspondantes pour l'affichage
		this.gridPositions = [450, 630, 790];
		
		// Sprites des runes pour l'affichage visuel
		this.runeSprites = [null, null, null];
		
		// Types d'éléments disponibles
		this.elements = ['eau', 'terre', 'feu', 'air'];
		
		// Couleurs pour chaque élément (pour l'affichage des runes)
		this.elementColors = {
			'eau': 0x0066ff,    // Bleu
			'terre': 0x8b4513,  // Marron
			'feu': 0xff4500,    // Rouge-orange
			'air': 0x87ceeb,    // Bleu ciel
			'Neutre': 0x808080  // Gris
		};
	}

	// Ajouter une rune à une position donnée
	addRune(position, element) {
		if (position >= 0 && position < 3) {
			// Supprimer l'ancienne rune visuelle si elle existe
			if (this.runeSprites[position]) {
				this.runeSprites[position].destroy();
			}
			
			// Ajouter la nouvelle rune dans le tableau
			this.runeGrid[1][position] = element;
			
			// Créer le sprite visuel de la rune
			const x = this.gridPositions[position];
			const y = 330; // Position sous les monstres
			
			// Créer un cercle coloré pour représenter la rune
			const runeSprite = this.add.circle(x, y, 15, this.elementColors[element]);
			runeSprite.setStrokeStyle(3, 0xffffff); // Bordure blanche
			
			// Ajouter du texte pour identifier l'élément
			const elementText = this.add.text(x, y, this.getElementSymbol(element), {
				font: "bold 12px Arial",
				fill: "#ffffff"
			}).setOrigin(0.5);
			
			// Grouper le cercle et le texte
			const runeGroup = this.add.group([runeSprite, elementText]);
			this.runeSprites[position] = runeGroup;
			
			console.log(`Rune ${element} ajoutée à la position ${position}`);
		}
	}

	// Obtenir le symbole de l'élément
	getElementSymbol(element) {
		const symbols = {
			'eau': '💧',
			'terre': '🌍',
			'feu': '🔥',
			'air': '💨',
			'Neutre': '⚪'
		};
		return symbols[element] || '?';
	}

	// Vérifier et appliquer les synergies de runes
	checkRuneSynergy(position, spellElement) {
		if (position >= 0 && position < 3) {
			const rune = this.runeGrid[1][position];
			
			if (rune) {
				console.log(`Interaction détectée ! Rune ${rune} + Sort ${spellElement}`);
				
				// Appliquer l'effet de synergie selon la combinaison
				const effect = this.calculateRuneInteraction(rune, spellElement);
				
				// Supprimer la rune après utilisation (dans tous les cas)
				this.removeRune(position);
				
				return effect;
			}
		}
		return null;
	}

//La majorité des effets ne sont pas encore implémentés

calculateRuneInteraction(runeElement, spellElement) {
    // Définir les effets selon les combinaisons
    const interactions = {
        // Mêmes éléments (synergies parfaites)
        'feu_feu': {
            type: 'damage_boost',
            bonus: 5,
            message: 'Synergie Parfaite de Feu ! +5 dégâts !'
        },
        'eau_eau': {
            type: 'heal',
            bonus: 5,
            message: 'Synergie Parfaite d\'Eau ! +5 HP !'
        },
        'terre_terre': {
            type: 'defense_heal',
            healBonus: 3,
            defenseBonus: 0.7, // Réduit les dégâts de 30%
            message: 'Synergie Parfaite de Terre ! +3 HP et forte défense !'
        },
        'air_air': {
            type: 'extra_turn',
            message: 'Synergie Parfaite d\'Air ! Tour supplémentaire !'
        },
        
        // Combinaisons opposées (effets réduits mais différents)
        'feu_eau': {
            type: 'damage_boost',
            bonus: 4,
            message: 'Vapeur Brûlante ! +4 dégâts !'
        },
        'eau_feu': {
            type: 'damage_boost',
            bonus: 4,
            message: 'Vapeur Brûlante ! +4 dégâts !'
        },
        'terre_air': {
            type: 'heal',
            bonus: 3,
            message: 'Brise Terrestre ! +3 HP !'
        },
        'air_terre': {
            type: 'heal',
            bonus: 3,
            message: 'Brise Terrestre ! +3 HP !'
        },
        
        // Autres combinaisons
        'feu_terre': {
            type: 'damage_boost',
            bonus: 3,
            message: 'Lave Incandescente ! +3 dégâts !'
        },
        'terre_feu': {
            type: 'damage_boost',
            bonus: 3,
            message: 'Lave Incandescente ! +3 dégâts !'
        },
        'eau_air': {
            type: 'heal',
            bonus: 4,
            message: 'Brume Curative ! +4 HP !'
        },
        'air_eau': {
            type: 'heal',
            bonus: 4,
            message: 'Brume Curative ! +4 HP !'
        },
        'feu_air': {
            type: 'damage_boost',
            bonus: 2,
            message: 'Flamme Vive ! +2 dégâts !'
        },
        'air_feu': {
            type: 'damage_boost',
            bonus: 2,
            message: 'Flamme Vive ! +2 dégâts !'
        },
        'eau_terre': {
            type: 'defense_heal',
            healBonus: 2,
            defenseBonus: 0.8, // Réduit les dégâts de 20%
            message: 'Boue Protectrice ! +2 HP et défense !'
        },
        'terre_eau': {
            type: 'defense_heal',
            healBonus: 2,
            defenseBonus: 0.8,
            message: 'Boue Protectrice ! +2 HP et défense !'
        }
    };
    
    // Créer la clé de combinaison
    const combinationKey = `${runeElement}_${spellElement}`;
    
    // Chercher l'effet correspondant
    const effect = interactions[combinationKey];
    
    if (effect) {
        return effect;
    } else {
        // Combinaison avec élément neutre ou non définie
        return {
            type: 'minor_boost',
            bonus: 1,
            message: 'Résonance Faible ! +1 dégât !'
        };
    }
}
	// Supprimer une rune
removeRune(position) {
	if (position >= 0 && position < 3) {
		this.runeGrid[1][position] = null;

		const group = this.runeSprites[position];
		if (group) {
			group.children.each(child => child.destroy());
			group.destroy();
			this.runeSprites[position] = null;
		}

		console.log(`Rune supprimée de la position ${position}`);
	}
}

	// Obtenir la position d'un monstre dans la grille
	getMonsterPosition(monster) {
		for (let i = 0; i < 3; i++) {
			if (this.runeGrid[0][i] === monster) {
				return i;
			}
		}
		return -1;
	}

		setupMonster(monstre) {
			monstre.setInteractive();
			monstre.sprite.on('pointerdown', () => {
				if (this.timerEnCours && this.player.selectedSpell && !this.tourEnCours) {
					this.tourEnCours = true;

					let damage = this.player.selectedSpell.damage;
					let elementSort = this.player.selectedSpell.element || "Neutre";
					console.log("Le joueur a sélectionné " + this.player.selectedSpell.name + " (" + elementSort + ") et prépare son attaque !");

					const monsterPosition = this.getMonsterPosition(monstre);

					this.time.delayedCall(500, () => {
						console.log("Le joueur lance " + this.player.selectedSpell.name + " et inflige " + damage + " dégâts !");

						const synergyEffect = this.checkRuneSynergy(monsterPosition, elementSort);
						let finalDamage = damage;

						if (synergyEffect) {
							this.showSynergyMessage(synergyEffect.message);

							switch (synergyEffect.type) {
								case 'damage_boost':
									finalDamage = damage + synergyEffect.bonus;
									console.log(`Dégâts augmentés de ${damage} à ${finalDamage} (+${synergyEffect.bonus})`);
									break;

								case 'extra_turn':
									this.extraTurnActive = true;
									break;

								case 'minor_boost':
									finalDamage = damage + synergyEffect.bonus;
									console.log(`Petit bonus de dégâts : +${synergyEffect.bonus}`);
									break;

								// Cas 'heal' et 'defense_heal' ignorés volontairement pour éviter erreur
								default:
									// Ne rien faire
									break;
							}
						}

						// Appliquer le bonus d'attaque du joueur
						let bonusAttaque = this.player.attackPower;
						finalDamage += bonusAttaque;
						console.log(`Bonus d'attaque du joueur: +${bonusAttaque}`);
						console.log(`Dégâts finaux avec bonus d'attaque: ${finalDamage}`);

						let degatsInfliges = monstre.prendreDegats(finalDamage, elementSort);



						let indexSortUtilise = this.player.spells.findIndex(s => s.name === this.player.selectedSpell.name);
						if (indexSortUtilise !== -1) {
							this.player.utiliserSort(indexSortUtilise);
						}
						this.player.selectedSpell = null;

						console.log("Vie du monstre après l'attaque : " + monstre.getVie());

						if (monstre.getVie() <= 0) {
							let scoreGagne = this.calculerScoreEtage();
							this.score += scoreGagne;
							this.scoreText.setText("Score: " + this.score);

							if (monsterPosition !== -1) {
								this.runeGrid[0][monsterPosition] = null;
							}

							this.monstresRestants--;
							if (this.monstresRestants <= 0) {
								this.etage++;
								this.etageText.setText("Etage: " + this.etage);
								this.tempsEcouleEtage = 0;
								this.tourEnCours = false;
								// Afficher les améliorations avant de spawner les nouveaux monstres
								this.afficherChoixAmelioration();
								return;
							}

							const index = this.monstres.indexOf(monstre);
							if (index > -1) {
								this.monstres.splice(index, 1);
							}

							this.checkGameOver();
							if (this.player.getVie() <= 0) {
								return;
							}
						}

						if (this.extraTurnActive) {
							this.extraTurnActive = false;
							this.tourEnCours = false;
							this.showMessage("Tour supplémentaire ! Attaquez à nouveau !", 2000);
							return;
						}

						if (elementSort !== "Neutre") {
							if (this.runeGrid[1][monsterPosition] == null) {
								this.addRune(monsterPosition, elementSort);
							} else {
								console.log("Rune déjà présente à cette position, on ne pose rien.");
							}
						}
						this.time.delayedCall(500, () => {
							this.tourDesMonstres();
						});
					});
				}
			});
		}


	// Afficher un message de synergie
	showSynergyMessage(message) {
		const synergyText = this.add.text(400, 350, message, {
			font: "bold 16px Arial",
			fill: "#ffff00",
			stroke: "#000000",
			strokeThickness: 2
		}).setOrigin(0.5);

		// Faire disparaître le message après 2 secondes
		this.time.delayedCall(2000, () => {
			synergyText.destroy();
		});
	}

	// Afficher un message temporaire
	showMessage(message, duration = 1500) {
		const messageText = this.add.text(400, 320, message, {
			font: "bold 14px Arial",
			fill: "#ffffff",
			stroke: "#000000",
			strokeThickness: 2
		}).setOrigin(0.5);

		this.time.delayedCall(duration, () => {
			messageText.destroy();
		});
	}

	// Nouvelle méthode pour gérer le tour des monstres
	tourDesMonstres() {
		if (!this.monstres || this.monstres.length === 0) {
			this.tourEnCours = false;
			return;
		}

		console.log("=== DÉBUT DU TOUR DES MONSTRES ===");
		console.log("Nombre de monstres vivants: " + this.monstres.length);

		// Filtrer les monstres encore vivants
		const monstresVivants = this.monstres.filter(m => m.getVie() > 0);
		
		if (monstresVivants.length === 0) {
			this.tourEnCours = false;
			// Afficher les choix d'amélioration avant de spawner les nouveaux monstres
			this.afficherChoixAmelioration();
			return;
		}

		// Faire attaquer tous les monstres un par un
		this.faireAttaquerMonstres(monstresVivants, 0);
	}

	// Méthode récursive pour faire attaquer les monstres un par un
	faireAttaquerMonstres(monstresVivants, index) {
		if (index >= monstresVivants.length) {
			// Tous les monstres ont attaqué, fin du tour
			console.log("=== FIN DU TOUR DES MONSTRES ===");
			
			// Réinitialiser les effets temporaires
			this.defenseBoostActive = false;
			this.defenseMultiplier = 1.0;
			
			this.tourEnCours = false;
			this.checkGameOver();
			return;
		}

		const monstre = monstresVivants[index];
		console.log("--- ATTAQUE DU MONSTRE " + (index + 1) + "/" + monstresVivants.length + " ---");
		console.log("Type de monstre: " + monstre.constructor.name);
		console.log("HP du joueur AVANT l'attaque: " + this.player.getVie());

		// Appliquer la défense temporaire si active
		if (this.defenseBoostActive) {
			// Sauvegarder l'attaque originale du monstre temporairement
			const originalAttack = monstre.attaquer;
			monstre.attaquer = (target) => {
				// Réduire les dégâts grâce à la défense de terre
				const originalPrendreDegats = target.prendreDegats;
				target.prendreDegats = function(degats, element) {
					const reducedDamage = Math.floor(degats * this.defenseMultiplier);
					console.log(`Défense de Terre active ! Dégâts réduits de ${degats} à ${reducedDamage}`);
					return originalPrendreDegats.call(this, reducedDamage, element);
				}.bind(this);
				
				// Effectuer l'attaque
				originalAttack.call(monstre, target);
				
				// Restaurer la fonction originale
				target.prendreDegats = originalPrendreDegats;
			};
		}

		// Le monstre attaque
		monstre.attaquer(this.player);

		console.log("HP du joueur APRÈS l'attaque: " + this.player.getVie());
		console.log("Le joueur est-il mort ? " + (this.player.getVie() <= 0 ? "OUI" : "NON"));

		// Vérifier si le joueur est mort après cette attaque
		if (this.player.getVie() <= 0) {
			console.log("Le joueur est mort, arrêt du tour des monstres");
			this.tourEnCours = false;
			this.checkGameOver();
			return;
		}

		// Délai avant la prochaine attaque (pour l'effet visuel)
		this.time.delayedCall(800, () => {
			this.faireAttaquerMonstres(monstresVivants, index + 1);
		});
	}

	calculerScoreEtage() {
		let temps = this.tempsEcouleEtage;
		if (temps <= 10) return 100;
		if (temps <= 20) return 70;
		if (temps <= 30) return 50;
		if (temps <= 60) return 30;
		return 10;
	}

	checkGameOver() {
		console.log("--- DÉBUT checkGameOver ---");
		console.log("HP actuels du joueur dans checkGameOver: " + this.player.getVie());
		console.log("Condition mort (HP <= 0): " + (this.player.getVie() <= 0));
		console.log("gameOverDisplayed: " + this.gameOverDisplayed);
		
		if (this.player.getVie() <= 0) {
			console.log("*** GAME OVER DÉTECTÉ ! ***");
			this.timerEnCours = false;
			this.tourEnCours = false;
			console.log("Game Over !");
			if (!this.gameOverDisplayed) {
				console.log("Affichage du message Game Over...");
				this.gameOverDisplayed = true;
				this.message = this.add.text(250, 150, "Vous êtes morts, appuyez sur Espace", { font: "bold 30px Arial", fill: "#ff0000" });
				
				const user = JSON.parse(localStorage.getItem("user"));
				if (user) {
					this.sendScoreToBackend(user.id, this.score);
				}

				this.input.keyboard.once("keydown-SPACE", () => {
					this.scene.start("MainMenu");
				});
			} else {
				console.log("Game Over déjà affiché, pas de double affichage");
			}
		} else {
			console.log("Le joueur est encore vivant, pas de Game Over");
		}
		console.log("--- FIN checkGameOver ---");
	}

	sendScoreToBackend(joueurId, score) {
		const data = {
			joueur_id: joueurId,
			nombre_parties: 1,
			meilleur_score: score,
			score_moyen: score
		};

		fetch('http://217.154.124.81:3000/api/stats', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(data)
		})
		.then(response => {
			if (!response.ok) {
				throw new Error('Erreur lors de l\'enregistrement du score');
			}
			console.log('Score enregistré avec succès !');
		})
		.catch(err => {
			console.error(err);
		});
	}

	// Méthode pour choisir un type de monstre selon l'étage
	getRandomMonsterType() {
		// Distribution des monstres selon l'étage
		const etage = this.etage;
		
		// Étages 1-2: Plus de Slimes (monstres de base)
		if (etage <= 2) {
			const types = ['slime', 'slime', 'slime', 'totem', 'imp']; // fuck les imps (prochain imp que je vois je les nerfs)
			return Phaser.Utils.Array.GetRandom(types);
		}
		// Étages 3-5: Introduction de tous les types
		else if (etage <= 5) {
			const types = ['slime', 'slime', 'imp', 'imp', 'totem', 'golem']; // Distribution équilibrée
			return Phaser.Utils.Array.GetRandom(types);
		}
		// Étages 6-10: Plus de monstres difficiles
		else if (etage <= 10) {
			const types = ['slime', 'imp', 'imp', 'totem', 'totem', 'golem', 'golem']; // Plus de totem/golem
			return Phaser.Utils.Array.GetRandom(types);
		}
		// Étages 11+: Que des monstres difficiles
		else {
			const types = ['imp', 'totem', 'totem', 'golem', 'golem']; // Pas de slime
			return Phaser.Utils.Array.GetRandom(types);
		}
	}

	spawnMonstres() {
		if (this.monstres) {
			this.monstres.forEach(m => m.destroy());
		}
		this.monstres = [];

		// Réinitialiser seulement la ligne des monstres, garder les runes
		this.runeGrid[0] = [null, null, null]; // Monstres
		// Les runes (runeGrid[1]) sont conservées entre les étages

		const positions = [450, 630, 790];

		let maxMonstres = 1;
		if (this.etage >= 5) maxMonstres = 3;
		else if (this.etage >= 3) maxMonstres = 2;

		let nbMonstres = Phaser.Math.Between(1, maxMonstres);
		if(this.etage >= 3) nbMonstres = Phaser.Math.Between(2, maxMonstres);
		else if (this.etage >= 3) nbMonstres = 3;

		this.monstresRestants = nbMonstres;

		let shuffledPos = Phaser.Utils.Array.Shuffle([0, 1, 2]).slice(0, nbMonstres);

		console.log("Spawn de " + nbMonstres + " monstre(s) à l'étage " + this.etage);

		shuffledPos.forEach(posIndex => {
			const xPos = positions[posIndex];
			
			// Choisir un type de monstre selon l'étage
			const monsterType = this.getRandomMonsterType();
			
			console.log("Spawn d'un " + monsterType + " à la position " + posIndex);
			
			// Créer le monstre selon son type
			let monstre;
			switch(monsterType) {
				case 'golem':
					monstre = new Golem(this, xPos, 210, this.etage);
					break;
				case 'slime':
					monstre = new Slime(this, xPos, 210, this.etage);
					break;
				case 'totem':
					monstre = new Totem(this, xPos, 210, this.etage);
					break;
				case 'imp':
					monstre = new Imp(this, xPos, 210, this.etage);
					break;
				default:
					monstre = new Slime(this, xPos, 210, this.etage);
			}
			
			// Ajouter le monstre à la grille des runes
			this.runeGrid[0][posIndex] = monstre;
			
			// Afficher les informations du monstre pour debug
			const stats = monstre.getStatistiques();
			console.log(`${monsterType} créé - HP: ${stats.vie}/${stats.vieMax}, Attaque: ${stats.degats.toFixed(1)}, Défense: ${stats.defense.toFixed(1)}, Faiblesse: ${stats.faiblesse}, Résistance: ${stats.resistance}`);
			
			this.setupMonster(monstre);
			this.monstres.push(monstre);
		});
	}

	// Nouvelle méthode pour afficher les choix d'amélioration
	afficherChoixAmelioration() {
		console.log("Affichage des choix d'amélioration...");
		
		// Créer un fond semi-transparent
		const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7);
		
		// Titre
		const titre = this.add.text(400, 150, "Choisissez une amélioration", {
			font: "bold 24px Arial",
			fill: "#ffffff"
		}).setOrigin(0.5);

		// Options disponibles
		const options = [
			{
				type: "hp",
				texte: "+10 HP Max",
				bonus: 10,
				couleur: 0x00ff00
			},
			{
				type: "attaque",
				texte: "+2 Attaque",
				bonus: 2,
				couleur: 0xff0000
			},
			{
				type: "defense",
				texte: "+10 Défense",
				bonus: 10,
				couleur: 0x0000ff
			}
		];

		// Si les potions ne sont pas pleines, ajouter l'option de recharge
		if (!this.player.sontPotionsPleines()) {
			options.push({
				type: "potion",
				texte: "Recharger Potions",
				couleur: 0xff00ff
			});
		}

		console.log("Options disponibles:", options);

		// Créer les boutons pour chaque option
		const boutons = [];
		const espacement = 150;
		const debutX = 400 - ((options.length - 1) * espacement) / 2;

		options.forEach((option, index) => {
			const x = debutX + (index * espacement);
			const y = 300;

			// Fond du bouton
			const fond = this.add.rectangle(x, y, 120, 80, option.couleur, 0.8);
			fond.setStrokeStyle(2, 0xffffff);

			// Texte du bouton
			const texte = this.add.text(x, y, option.texte, {
				font: "16px Arial",
				fill: "#ffffff"
			}).setOrigin(0.5);

			// Zone interactive
			const zone = this.add.zone(x, y, 120, 80);
			zone.setInteractive();

			// Effets de survol
			zone.on('pointerover', () => {
				fond.setFillStyle(option.couleur, 1);
				this.input.setDefaultCursor('pointer');
			});

			zone.on('pointerout', () => {
				fond.setFillStyle(option.couleur, 0.8);
				this.input.setDefaultCursor('default');
			});

			// Gestion du clic
			zone.on('pointerdown', () => {
				console.log("Option sélectionnée:", option.type);
				this.appliquerAmelioration(option);
				this.fermerChoixAmelioration(overlay, titre, boutons);
			});

			boutons.push({ fond, texte, zone });
		});
	}

	// Méthode pour appliquer l'amélioration choisie
	appliquerAmelioration(option) {
		console.log("Application de l'amélioration:", option.type);
		let message = "";
		switch(option.type) {
			case "hp":
				this.player.augmenterHPMax(option.bonus);
				message = `HP Max augmenté de ${option.bonus} !`;
				break;
			case "attaque":
				this.player.augmenterAttaque(option.bonus);
				message = `Attaque augmentée de ${option.bonus} !`;
				break;
			case "defense":
				this.player.augmenterDefense(option.bonus);
				let reductionActuelle = (1 - (1 / (1 + this.player.defense/100))) * 100;
				message = `Défense augmentée de ${option.bonus} ! (${reductionActuelle.toFixed(1)}% de réduction)`;
				break;
			case "potion":
				if (this.player.rechargerPotions()) {
					message = "Potions rechargées !";
				}
				break;
		}
		console.log("Message d'amélioration:", message);
		this.showMessage(message, 2000);
	}

	// Méthode pour fermer l'interface de choix
	fermerChoixAmelioration(overlay, titre, boutons) {
		overlay.destroy();
		titre.destroy();
		boutons.forEach(b => {
			b.fond.destroy();
			b.texte.destroy();
			b.zone.destroy();
		});
		this.spawnMonstres();
	}

	create() {
		this.editorCreate();

		this.score = 0;
		this.etage = 1;
		this.tempsEcoule = 0;
		this.tempsEcouleEtage = 0;
		this.timerEnCours = false;
		this.gameOverDisplayed = false;
		this.tourEnCours = false; // Nouvelle variable pour gérer les tours
		
		// Variables pour les effets temporaires des runes
		this.defenseBoostActive = false;
		this.defenseMultiplier = 1.0;
		this.extraTurnActive = false;
		
		// Initialiser le système de runes
		this.initRuneSystem();
		
		this.timerText = this.add.text(450, 10, "0 : 00", { font: "bold 30px Arial", fill: "#000000" });
		this.scoreText = this.add.text(10, 10, "Score: " + this.score, { font: " 20px Arial", fill: "#ffffff" });
		this.etageText = this.add.text(180, 10, "Etage: " + this.etage, { font: " 20px Arial", fill: "#ffffff" });



		this.anims.createFromAseprite('player'); // On Crée les anims du player depuis Asperite

		this.anims.remove('Player_Idle');

		this.anims.create({
			key: 'Player_Idle',
			frames: this.anims.generateFrameNames('player', { start: 0, end: 1, zeroPad: 0 }),
			frameRate: 1,
			repeat: -1
		});

		this.anims.createFromAseprite('imp'); // On Crée les anims de imp depuis Asperite

		this.anims.remove('Imp_Idle');

		this.anims.create({
			key: 'Imp_Idle',
			frames: this.anims.generateFrameNames('imp', { start: 0, end: 1, zeroPad: 0 }),
			frameRate: 1,
			repeat: -1
		});

		this.anims.createFromAseprite('golem'); // On Crée les anims du golem depuis Asperite

		this.anims.remove('Golem_Idle');

		this.anims.create({
			key: 'Golem_Idle',
			frames: this.anims.generateFrameNames('golem', { start: 0, end: 1, zeroPad: 0 }),
			frameRate: 1,
			repeat: -1
		});

		this.anims.createFromAseprite('totem'); // On Crée les anims du totem depuis Asperite

		this.anims.remove('Totem_Idle');

		this.anims.create({
			key: 'Totem_Idle',
			frames: this.anims.generateFrameNames('totem', { start: 0, end: 1, zeroPad: 0 }),
			frameRate: 1,
			repeat: -1
		});

		this.anims.createFromAseprite('slime'); // On Crée les anims du slime depuis Asperite

		this.anims.remove('Slime_Idle');

		this.anims.create({
			key: 'Slime_Idle',
			frames: this.anims.generateFrameNames('slime', { start: 0, end: 1, zeroPad: 0 }),
			frameRate: 1,
			repeat: -1
		});

		this.anims.createFromAseprite('potion');

		this.anims.createFromAseprite('select_arrow'); // On Crée les anims du player depuis Asperite

		this.anims.remove('Arrow_Idle');

		this.anims.create({
			key: 'Arrow_Idle',
			frames: this.anims.generateFrameNames('select_arrow', { start: 0, end: 1, zeroPad: 0 }),
			frameRate: 1,
			repeat: -1
		});


		this.player = new Player(this, 120, 190);

		console.log("--- CRÉATION DU JOUEUR ---");
		console.log("HP initiaux du joueur: " + this.player.getVie());

		if (this.player.getVie() <= 0) {
			console.log("Le joueur commence avec 0 HP !");
			this.add.text(300, 200, "Game Over", { font: "40px Arial", fill: "#ff0000" });

			const user = JSON.parse(localStorage.getItem("user"));
			if (user) {
				this.sendScoreToBackend(user.id, this.score);
			}

			this.time.delayedCall(2000, () => {
				this.scene.start("GameOver");
			});
			return;
		}

		this.cameras.main.setBackgroundColor(0x00ff00);
		EventBus.emit("current-scene-ready", this);

		this.message = this.add.text(250, 100, "Appuyez sur Espace pour commencer", { font: "bold 30px Arial", fill: "#ffffff" });
		this.input.keyboard.once("keydown-SPACE", () => {
			this.timerEnCours = true;
			this.message.setVisible(false);
			this.spawnMonstres();
		});

		this.time.addEvent({
			delay: 1000,
			callback: () => {
				if (this.timerEnCours) {
					this.tempsEcoule++;
					this.tempsEcouleEtage++;
					let minutes = Math.floor(this.tempsEcoule / 60);
					let secondes = this.tempsEcoule % 60;
					let formatSecondes = secondes < 10 ? "0" + secondes : secondes;
					this.timerText.setText(minutes + " : " + formatSecondes);
				}
			},
			loop: true
		});
	}

	update() {
		this.player.update();
		if (this.monstres) {
			this.monstres.forEach(m => m.update());
		}
	}

	changeScene() {
		this.scene.start("GameOver");
	}

	/* END-USER-CODE */
}

/* END OF COMPILED CODE */