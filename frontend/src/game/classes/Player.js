import HealthBar from "../classes/HealthBar.js";

export default class Player extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, texture) {
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.sprite = scene.add.sprite(x, y, 'player'); // On ajoute le sprite
        this.sprite.play('Player_Idle'); // On joue l'animation initiale
        this.sprite.setScale(3);
        this.hpMax = 100;
        this.hp = this.hpMax;
        this.attackPower = 2; // Puissance d'attaque de base
        this.defense = 5; // Défense de base (5 = ~4.8% de réduction)
        this.scene = scene;
        this.healthBar = new HealthBar(scene, x - 60, y + 60, 110, 10);
        
        // Variables pour gérer le deck
        this.allSpells = []; // Sera rempli par l'API
        this.spells = []; // Les 4 sorts actuels en main
        this.selectedSpell = null;
        this.spellButtons = [];
        this.deckId = null;
        this.apiBaseUrl = 'http://217.154.124.81:3000/api'; // URL de base de l'API
        
        // Variables pour le système de potion
        this.potionCharges = 2; // Nombre de charges initiales
        this.maxPotionCharges = 2; // Maximum de charges
        this.potionHealAmount = 30; // Quantité de soin par utilisation
        this.potionSprite = null;
        this.potionButton = null;
        this.potionText = null;
        
        // Initialiser le deck au démarrage
        this.initializeDeck();
        
        // Créer l'UI de la potion
        this.createPotionUI();
        this.potionSprite.setScale(2.4);
        this.potionSprite.play(`Potion_${this.potionCharges}`); // joue l'anim selon le nombre de charges
    }

    /**
     * Crée l'interface utilisateur pour la potion
     */
    createPotionUI() {
    this.potionX = 940;
    this.potionY = this.scene.scale.height - 340;

    // Créer le sprite de la potion
    this.potionSprite = this.scene.add.sprite(this.potionX, this.potionY, 'potion');
    this.updatePotionAnimation();

    // Créer le bouton "Use"
    this.potionButton = this.scene.add.graphics();
    this.potionButton.fillStyle(0x4CAF50, 1);
    this.potionButton.fillRoundedRect(this.potionX - 25, this.potionY + 40, 50, 25, 5);
    this.potionButton.lineStyle(2, 0x45a049);
    this.potionButton.strokeRoundedRect(this.potionX - 25, this.potionY + 40, 50, 25, 5);

    // Texte du bouton
    this.potionButtonText = this.scene.add.text(this.potionX, this.potionY + 52, 'USE', {
        font: "14px Arial",
        fill: "#ffffff"
    }).setOrigin(0.5);

    // Texte des charges
    this.potionText = this.scene.add.text(this.potionX, this.potionY + 80, `${this.potionCharges}/${this.maxPotionCharges}`, {
        font: "16px Arial",
        fill: "#ffffff"
    }).setOrigin(0.5);

    // Interactivité
    this.setupPotionInteractivity();
}


    /**
     * Configure l'interactivité de la potion
     */
    setupPotionInteractivity() {
    // Créer les zones interactives alignées avec la position
    const buttonZone = this.scene.add.zone(this.potionX, this.potionY + 52, 50, 25);
    buttonZone.setInteractive({ cursor: 'pointer' });

    const potionZone = this.scene.add.zone(this.potionX, this.potionY, 40, 40);
    potionZone.setInteractive({ cursor: 'pointer' });

    // Survol bouton
    buttonZone.on('pointerover', () => {
        if (this.potionCharges > 0) {
            this.scene.input.setDefaultCursor('pointer');
            this.potionButton.clear();
            this.potionButton.fillStyle(0x66BB6A, 1);
            this.potionButton.fillRoundedRect(this.potionX - 25, this.potionY + 40, 50, 25, 5);
            this.potionButton.lineStyle(2, 0x4CAF50);
            this.potionButton.strokeRoundedRect(this.potionX - 25, this.potionY + 40, 50, 25, 5);
        }
    });

    // Sortie bouton
    buttonZone.on('pointerout', () => {
        this.scene.input.setDefaultCursor('default');
        this.updatePotionButton();
    });

    // Clic bouton
    buttonZone.on('pointerdown', () => {
        this.usePotion();
    });

    // Survol potion
    potionZone.on('pointerover', () => {
        if (this.potionCharges > 0) {
            this.scene.input.setDefaultCursor('pointer');
            this.potionSprite.setTint(0xdddddd);
        }
    });

    // Sortie potion
    potionZone.on('pointerout', () => {
        this.scene.input.setDefaultCursor('default');
        this.potionSprite.clearTint();
    });

    // Clic potion
    potionZone.on('pointerdown', () => {
        this.usePotion();
    });
}

    /**
     * Met à jour l'animation de la potion selon ses charges
     */
    updatePotionAnimation() {
      /*  if (this.potionCharges === 2) {
            this.potionSprite.play('Full');
        } else if (this.potionCharges === 1) {
            this.potionSprite.play('Half');
        } else {
            this.potionSprite.play('Empty');
        } */
         if (this.potionSprite) {
  this.potionSprite.play(`Potion_${this.potionCharges}`);
}
    }

    /**
     * Met à jour l'apparence du bouton selon l'état de la potion
     */
updatePotionButton() {
    if (!this.potionButton) return;

    this.potionButton.clear();

    // Couleur différente si plus de charges
    const fillColor = this.potionCharges > 0 ? 0x4CAF50 : 0x888888;
    const borderColor = this.potionCharges > 0 ? 0x45a049 : 0x666666;

    this.potionButton.fillStyle(fillColor, 1);
    this.potionButton.fillRoundedRect(this.potionX - 25, this.potionY + 40, 50, 25, 5);
    this.potionButton.lineStyle(2, borderColor);
    this.potionButton.strokeRoundedRect(this.potionX - 25, this.potionY + 40, 50, 25, 5);
}


    /**
     * Utilise une charge de potion
     */
    usePotion() {
        if (this.potionCharges <= 0) {
            console.log("Aucune charge de potion disponible !");
            return false;
        }
        
        if (this.hp >= this.hpMax) {
            console.log("Vie déjà au maximum !");
            return false;
        }
        
        // Utiliser la potion
        this.potionCharges--;
        const oldHp = this.hp;
        this.hp = Math.min(this.hpMax, this.hp + this.potionHealAmount);
        const actualHeal = this.hp - oldHp;
        
        console.log(`Potion utilisée ! Soin de ${actualHeal} PV. Charges restantes: ${this.potionCharges}`);
        
        // Mettre à jour l'interface
        this.updatePotionAnimation();
        this.updatePotionButton();
        this.potionText.setText(`${this.potionCharges}/${this.maxPotionCharges}`);
        
        // Mettre à jour la barre de vie
        let pourcentageVie = (this.hp / this.hpMax) * 100;
        this.healthBar.setPercentage(pourcentageVie);
        
        // Animation de soin (optionnel)
        this.sprite.play("Player_Idle"); // Vous pouvez créer une animation de soin si vous en avez une
        
        return true; // Indique que le tour est consommé
    }

    /**
     * Recharge les potions (peut être appelé à certains moments du jeu)
     */
    rechargePotions(amount = null) {
        const oldCharges = this.potionCharges;
        this.potionCharges = amount !== null ? Math.min(this.maxPotionCharges, amount) : this.maxPotionCharges;
        
        if (this.potionCharges > oldCharges) {
            console.log(`Potions rechargées ! Charges: ${this.potionCharges}/${this.maxPotionCharges}`);
            this.updatePotionAnimation();
            this.updatePotionButton();
            this.potionText.setText(`${this.potionCharges}/${this.maxPotionCharges}`);
        }
    }

    /**
     * Initialise le deck du joueur en récupérant les données depuis l'API
     */
    async initializeDeck(deckId = null) {
        try {
            let targetDeckId = deckId;
            
            // Si aucun deck spécifié, on en crée un aléatoire ou on récupère le dernier
            if (!targetDeckId) {
                targetDeckId = await this.getOrCreateDeck();
            }
            
            if (targetDeckId) {
                await this.loadDeckFromAPI(targetDeckId);
            } else {
                // Fallback vers les sorts par défaut si l'API échoue
                console.warn('Impossible de charger un deck depuis l\'API, utilisation des sorts par défaut');
                this.fallbackToDefaultSpells();
            }
        } catch (error) {
            console.error('Erreur lors de l\'initialisation du deck:', error);
            this.fallbackToDefaultSpells();
        }
    }

    /**
     * Obtient ou crée un deck pour le joueur
     */
    async getOrCreateDeck() {
        try {
            // D'abord, essayer de récupérer la liste des decks existants
            const response = await fetch(`${this.apiBaseUrl}/decks`, {
                method: 'GET',
                credentials: 'include'
            });

            if (response.ok) {
                const decks = await response.json();
                if (decks.length > 0) {
                    // Prendre le deck le plus récent qui a des sorts
                    const validDeck = decks.find(deck => deck.spell_count > 0);
                    if (validDeck) {
                        return validDeck.id;
                    }
                }
            }

            // Si aucun deck valide trouvé, en créer un aléatoire
            return await this.createRandomDeck();
        } catch (error) {
            console.error('Erreur lors de la récupération des decks:', error);
            return await this.createRandomDeck();
        }
    }

    /**
     * Crée un deck aléatoire via l'API
     */
    async createRandomDeck() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/decks/random`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Deck aléatoire créé avec l\'ID:', data.deck_id);
                return data.deck_id;
            } else {
                throw new Error('Erreur lors de la création du deck aléatoire');
            }
        } catch (error) {
            console.error('Erreur lors de la création du deck aléatoire:', error);
            return null;
        }
    }

    /**
     * Charge un deck spécifique depuis l'API
     */
    async loadDeckFromAPI(deckId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/decks/perso/${deckId}`, {
                method: 'GET',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const data = await response.json();
            this.deckId = data.deck_id;
            
            // Convertir les données de l'API au format attendu par le jeu
            this.allSpells = data.spells.map(spell => ({
                id: spell.id,
                name: spell.nom,
                short: this.generateShortName(spell.nom),
                element: spell.element || 'Neutre',
                damage: spell.degats || 10,
                description: spell.description || '',
                effet: spell.effet || ''
            }));

            console.log(`Deck ${deckId} chargé avec ${this.allSpells.length} sorts`);
            
            // Mélanger et prendre 4 sorts pour la main initiale
            this.spells = Phaser.Utils.Array.Shuffle([...this.allSpells]).slice(0, 4);
            this.createSpellUI();
            
        } catch (error) {
            console.error('Erreur lors du chargement du deck:', error);
            throw error;
        }
    }

    /**
     * Recharge le deck actuel depuis l'API (utile pour les mises à jour)
     */
    async reloadCurrentDeck() {
        if (this.deckId) {
            await this.loadDeckFromAPI(this.deckId);
        }
    }

    /**
     * Change de deck
     */
    async changeDeck(newDeckId) {
        try {
            await this.loadDeckFromAPI(newDeckId);
            console.log(`Deck changé vers l'ID: ${newDeckId}`);
        } catch (error) {
            console.error('Erreur lors du changement de deck:', error);
        }
    }

    /**
     * Sauvegarde l'état actuel du jeu avec le deck utilisé
     */
    async saveGameState(userId) {
        if (!this.deckId || !userId) return;

        try {
            const response = await fetch(`${this.apiBaseUrl}/game/save`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    joueur_id: userId,
                    deck_id: this.deckId
                })
            });

            if (response.ok) {
                console.log('État du jeu sauvegardé');
            }
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
        }
    }

    generateShortName(fullName) {
        // Génère un nom court à partir du nom complet
        const words = fullName.split(' ');
        if (words.length === 1) {
            return words[0].substring(0, 8);
        }
        
        // Prendre la première lettre de chaque mot + première syllabe du premier mot
        let shortName = words.map((word, index) => {
            if (index === 0) {
                return word.substring(0, Math.min(3, word.length));
            }
            return word.charAt(0).toUpperCase();
        }).join('.');
        
        return shortName.substring(0, 8);
    }

    fallbackToDefaultSpells() {
        console.log('Utilisation des sorts par défaut');
        this.allSpells = [
            { name: "Boule de Feu", short: "B.Feu", element: "Feu", damage: 15 },
            { name: "Éclair", short: "Éclair", element: "Foudre", damage: 12 },
            { name: "Jet d'Eau", short: "J.Eau", element: "Eau", damage: 10 },
            { name: "Rafale de Vent", short: "R.Vent", element: "Vent", damage: 8 },
            { name: "Poing de Pierre", short: "P.Pierre", element: "Terre", damage: 18 },
            { name: "Explosion Magique", short: "Exp.Mag", element: "Arcane", damage: 20 },
            { name: "Flèche de Glace", short: "F.Glace", element: "Glace", damage: 14 },
            { name: "Onde de Choc", short: "O.Choc", element: "Neutre", damage: 16 },
            { name: "Lance Sacrée", short: "L.Sacrée", element: "Lumière", damage: 22 },
            { name: "Ombre Mortelle", short: "O.Mortel", element: "Ténèbres", damage: 19 },
            { name: "Tempête", short: "Tempête", element: "Vent", damage: 11 },
            { name: "Lave Ardente", short: "L.Ardente", element: "Feu", damage: 17 },
            { name: "Éclat de Cristal", short: "É.Cristal", element: "Terre", damage: 13 },
            { name: "Tsunami", short: "Tsunami", element: "Eau", damage: 25 }
        ];
        this.spells = Phaser.Utils.Array.Shuffle(this.allSpells).slice(0, 4);
        this.createSpellUI();
    }

    createSpellUI() {
        // Nettoyer l'UI existante
        if (this.spellText) this.spellText.destroy();
        this.spellButtons.forEach(button => {
            if (button.bg) button.bg.destroy();
            if (button.spellText) button.spellText.destroy();
        });
        this.spellButtons = [];

        this.spellText = this.scene.add.text(400, 450, "", {
            font: "22px Arial",
            fill: "#ffffff"
        }).setVisible(false);

        let startX = 30;
        let startY = 375;
        let spacingX = 150;
        let spacingY = 100;

        this.spells.forEach((spell, index) => {
            let x = startX + (index % 2) * spacingX;
            let y = startY + Math.floor(index / 2) * spacingY;
            let borderColor = this.getElementColor(spell.element);
            let bg = this.scene.add.graphics();
            bg.fillStyle(0x222222, 1);
            bg.fillRoundedRect(x, y, 120, 50, 5);
            bg.lineStyle(3, borderColor);
            bg.strokeRoundedRect(x, y, 120, 50, 5);
            let spellText = this.scene.add.text(x + 10, y + 15, spell.short, {
                font: "20px Arial",
                fill: "#ffffff"
            });
            spellText.setInteractive({ cursor: 'pointer' });
            spellText.on("pointerover", () => {
                this.scene.input.setDefaultCursor('pointer');
                let degatsTotaux = spell.damage + this.attackPower;
                let tooltip = `${spell.name} - ${spell.element}\n`;
                tooltip += `Dégâts: ${degatsTotaux}`;
                if (spell.description) {
                    tooltip += "\n" + spell.description;
                }
                if (spell.effet) {
                    tooltip += "\nEffet: " + spell.effet;
                }
                this.spellText.setText(tooltip);
                this.spellText.setVisible(true);
            });
            spellText.on("pointerout", () => {
                this.scene.input.setDefaultCursor('default');
                this.spellText.setVisible(false);
            });
            spellText.on("pointerdown", () => this.selectionnerSort(index));
            this.spellButtons.push({ bg, spellText });
        });
    }

    selectionnerSort(index) {
        this.selectedSpell = this.spells[index];
        console.log("Sort sélectionné : " + this.selectedSpell.name);
    }

    utiliserSort(index) {
        let sortUtilise = this.spells[index];
        if (!sortUtilise) return;
        console.log("Sort utilisé : " + sortUtilise.name);
        this.sprite.play("Attack")
        this.sprite.once('animationcomplete-Attack', () => {
            this.sprite.play("Player_Idle");
        });

        // Trouver les sorts déjà dans la main (hors celui utilisé)
        let nomsSortsActuels = this.spells.map(s => s.name);
        // Filtrer les sorts disponibles dans allSpells, qui ne sont pas déjà dans la main et pas celui utilisé
        let sortsDisponibles = this.allSpells.filter(s => !nomsSortsActuels.includes(s.name) && s.name !== sortUtilise.name);

        if (sortsDisponibles.length === 0) {
            // Pas de sort pour remplacer, on peut juste enlever celui utilisé ou ne rien faire
            // Ici on choisit de ne rien faire pour garder un sort quand même
            return;
        }

        let nouveauSort = Phaser.Utils.Array.GetRandom(sortsDisponibles);
        this.spells[index] = nouveauSort;

        // Mettre à jour le bouton UI correspondant
        let bouton = this.spellButtons[index];
        bouton.bg.clear();
        let x = bouton.spellText.x - 10;
        let y = bouton.spellText.y - 15;
        let borderColor = this.getElementColor(nouveauSort.element);
        bouton.bg.fillStyle(0x222222, 1);
        bouton.bg.fillRoundedRect(x, y, 120, 50, 5);
        bouton.bg.lineStyle(3, borderColor);
        bouton.bg.strokeRoundedRect(x, y, 120, 50, 5);
        bouton.spellText.setText(nouveauSort.short);
        bouton.spellText.removeAllListeners();
        bouton.spellText.setInteractive({ cursor: 'pointer' });
        bouton.spellText.on("pointerover", () => {
            this.scene.input.setDefaultCursor('pointer');
            let tooltip = nouveauSort.name + " - " + nouveauSort.element + " - " + nouveauSort.damage + " dégâts";
            if (nouveauSort.description) {
                tooltip += "\n" + nouveauSort.description;
            }
            if (nouveauSort.effet) {
                tooltip += "\nEffet: " + nouveauSort.effet;
            }
            this.spellText.setText(tooltip);
            this.spellText.setVisible(true);
        });
        bouton.spellText.on("pointerout", () => {
            this.scene.input.setDefaultCursor('default');
            this.spellText.setVisible(false);
        });
        bouton.spellText.on("pointerdown", () => this.selectionnerSort(index));
    }

    getElementColor(element) {
        let colors = {
            "feu": 0xff4500,
            "eau": 0x1e90ff,
            "air": 0x32cd32,
            "terre": 0x8b4513,
        };
        return colors[element] || 0x808080;
    }

    prendreDegats(amount, elementSort = "Neutre") {
        // Calcul de la réduction de dégâts en pourcentage avec rendement décroissant
        let reductionPourcentage = 1 - (1 / (1 + this.defense/100));
        let reduction = Math.min(0.95, reductionPourcentage); // Limite à 95% de réduction maximum
        
        // Application de la réduction
        let degatsFinaux = Math.max(1, Math.ceil(amount * (1 - reduction)));
        
        console.log(`Joueur reçoit ${amount} dégâts - Défense: ${this.defense.toFixed(1)} (${(reduction * 100).toFixed(1)}% réduction) - Dégâts finaux: ${degatsFinaux}`);
        
        this.hp -= degatsFinaux;
        let pourcentageVie = (this.hp / this.hpMax) * 100;
        this.healthBar.setPercentage(pourcentageVie);
        
        this.sprite.play("Hurt")
        this.sprite.once('animationcomplete-Hurt', () => {
            this.sprite.play("Player_Idle");
        });
        
        if (this.hp <= 0) {
            this.meurt();
        }

    }

    meurt() {
        this.healthBar.destroy();
        this.destroy();
        console.log("Le joueur est mort !");
        this.sprite.destroy();
        // Nettoyer l'UI de la potion
        if (this.potionSprite) this.potionSprite.destroy();
        if (this.potionButton) this.potionButton.destroy();
        if (this.potionButtonText) this.potionButtonText.destroy();
        if (this.potionText) this.potionText.destroy();
    }

    update() {
        this.healthBar.setPosition(this.x - 90, this.y + 103);
        
    }

    // Méthodes pour gérer l'attaque et la défense
    attaquer(cible) {
        if (!this.selectedSpell) {
            console.log("Aucun sort sélectionné !");
            return 0;
        }
        
        // Calculer les dégâts totaux (sort + attaque de base)
        let degatsBase = this.selectedSpell.damage;
        let bonusAttaque = this.attackPower;
        let degatsTotal = degatsBase + bonusAttaque;
        
        console.log(`Attaque avec ${this.selectedSpell.name}:`);
        console.log(`- Dégâts de base du sort: ${degatsBase}`);
        console.log(`- Bonus d'attaque: +${bonusAttaque}`);
        console.log(`- Dégâts totaux: ${degatsTotal}`);
        
        // Si une cible est fournie, lui infliger les dégâts
        if (cible && cible.prendreDegats) {
            cible.prendreDegats(degatsTotal, this.selectedSpell.element || "Neutre");
        }
        
        return degatsTotal;
    }

    // Méthodes pour modifier les statistiques
    augmenterAttaque(bonus) {
        const ancienneAttaque = this.attackPower;
        this.attackPower += bonus;
        console.log(`Attaque augmentée de ${ancienneAttaque} à ${this.attackPower} (+${bonus})`);
        return bonus;
    }

    augmenterDefense(bonus) {
        const ancienneDefense = this.defense;
        this.defense += bonus;
        console.log(`Défense augmentée de ${ancienneDefense} à ${this.defense} (+${bonus})`);
        return bonus;
    }

    diminuerAttaque(malus) {
        this.attackPower = Math.max(0, this.attackPower - malus);
        console.log(`Attaque diminuée de ${malus}. Nouvelle attaque: ${this.attackPower}`);
    }

    diminuerDefense(malus) {
        this.defense = Math.max(0, this.defense - malus);
        console.log(`Défense diminuée de ${malus}. Nouvelle défense: ${this.defense}`);
    }

    // Getters pour les statistiques
    getAttaque() {
        return this.attackPower;
    }

    getDefense() {
        return this.defense;
    }

    getStatistiques() {
        return {
            hp: this.hp,
            hpMax: this.hpMax,
            attaque: this.attackPower,
            defense: this.defense,
            potionCharges: this.potionCharges
        };
    }

    // Méthode pour obtenir des informations sur le deck actuel
    getDeckInfo() {
        return {
            deckId: this.deckId,
            totalSpells: this.allSpells.length,
            currentSpells: this.spells.length,
            isFromAPI: this.deckId !== null
        };
    }

    getVie() {
        return this.hp;
    }

    // Getters pour la potion
    getPotionCharges() {
        return this.potionCharges;
    }

    getMaxPotionCharges() {
        return this.maxPotionCharges;
    }

    // Méthodes pour les améliorations entre les vagues
    augmenterHPMax(bonus) {
        const ancienHPMax = this.hpMax;
        this.hpMax += bonus;
        this.hp += bonus; // Augmente aussi les HP actuels
        console.log(`HP Max augmenté de ${ancienHPMax} à ${this.hpMax} (+${bonus})`);
        
        // Mettre à jour la barre de vie
        let pourcentageVie = (this.hp / this.hpMax) * 100;
        this.healthBar.setPercentage(pourcentageVie);
        
        return bonus;
    }

    rechargerPotions() {
        if (this.potionCharges < this.maxPotionCharges) {
            const anciennesCharges = this.potionCharges;
            this.potionCharges = this.maxPotionCharges;
            this.updatePotionAnimation();
            this.updatePotionButton();
            this.potionText.setText(`${this.potionCharges}/${this.maxPotionCharges}`);
            console.log(`Potions rechargées de ${anciennesCharges} à ${this.potionCharges}`);
            return true;
        }
        return false;
    }

    // Méthode pour vérifier si les potions sont pleines
    sontPotionsPleines() {
        return this.potionCharges >= this.maxPotionCharges;
    }
}