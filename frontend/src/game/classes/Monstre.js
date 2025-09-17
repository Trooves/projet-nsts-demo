import HealthBar from "../classes/HealthBar.js";

export default class Monstre extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, texture, etage) {
        super(scene, x, y);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.etage = etage;
        let scaling = 1 + (etage * 0.1);

        //Arrow select
        this.arrow = scene.add.sprite(x, y - 70, 'select_arrow');
        this.arrow.setVisible(false);
        this.arrow.setDepth(10); // Pour qu'elle soit au-dessus des monstres
        this.arrow.setScale(2);
        
        // Statistiques de base
        this.vieMax = Phaser.Math.Between(10, 20) * scaling;
        this.vie = this.vieMax;
        this.degats = Phaser.Math.Between(1, 10) * (0.3 + (etage * 0.05));
        // Nouvelle échelle de défense : 5-15 de base, augmenté par l'étage
        this.defense = Phaser.Math.Between(5, 15) * (0.8 + (etage * 0.05));
        
        // Le nom sera défini par les classes enfants
        this.nom = this.definirNom();
        
        // Système de faiblesse et résistance
        this.elements = ["Feu", "Eau", "Air", "Terre","Neutre"];
        this.faiblesse = Phaser.Utils.Array.GetRandom(this.elements); // Élément faiblesse
        this.resistance = this.getOppositeElement(this.faiblesse); // Élément de résistance (opposé à la faiblesse)
        
        this.healthBar = new HealthBar(scene, x - 40, y + 40, 80, 10);
        
        // Configurer l'interactivité pour le survol
        //this.setupHoverInteractivity();
        
        //console.log(`Monstre créé - Étage: ${etage}, Défense: ${this.defense.toFixed(1)}, Faiblesse: ${this.faiblesse}, Résistance: ${this.resistance}`);
    }

    /**
     * Méthode à surcharger dans les classes enfants pour définir le nom spécifique
     */
    definirNom() {
        return "Monstre";
    }

    /**
     * Configure l'interactivité de survol pour le monstre
     */
setupHoverInteractivity() {
    this.sprite.setInteractive({ cursor: 'pointer' });

    this.sprite.on('pointerover', () => {
        this.scene.input.setDefaultCursor('pointer');
        this.showMonsterInfo();
        this.sprite.setTint(0xdddddd);

        // Afficher et lancer l'animation de la flèche
        this.arrow.setVisible(true);
        this.arrow.play('Arrow_Idle');
    });

    this.sprite.on('pointerout', () => {
        this.scene.input.setDefaultCursor('default');
        this.hideMonsterInfo();
        this.sprite.clearTint();

        // Cacher la flèche
        this.arrow.setVisible(false);
        this.arrow.stop(); // si tu veux arrêter l'anim
    });

    this.sprite.on('pointerdown', () => {
        this.onMonsterClicked();
    });
}



    /**
     * Affiche les informations du monstre (nom et PV)
     */
    showMonsterInfo() {
        // Récupérer la référence vers le texte d'info du joueur
        if (this.scene.player && this.scene.player.spellText) {
            const infoText = `${this.nom}\nPV: ${Math.ceil(this.vie)}/${Math.ceil(this.vieMax)}`;
            this.scene.player.spellText.setText(infoText);
            this.scene.player.spellText.setVisible(true);
        }
    }

    /**
     * Cache les informations du monstre
     */
    hideMonsterInfo() {
        // Cacher le texte d'information
        if (this.scene.player && this.scene.player.spellText) {
            this.scene.player.spellText.setVisible(false);
        }
    }

    /**
     * Gestion du clic sur le monstre (optionnel)
     */
    onMonsterClicked() {
        console.log(`Monstre sélectionné: ${this.nom}`);
        // Ici vous pouvez ajouter une logique pour sélectionner ce monstre comme cible
        // Par exemple, marquer ce monstre comme cible sélectionnée pour l'attaque
        if (this.scene.player) {
            this.scene.selectedTarget = this;
            console.log("Cible sélectionnée pour l'attaque");
        }
    }

    getOppositeElement(element) {
        const opposites = {
            "Feu": "Eau",
            "Eau": "Feu",
            "Air": "Terre",
            "Terre": "Air",
        };
        return opposites[element] || "Neutre";
    }

    prendreDegats(amount, elementSort = "Neutre") {
        let degatsFinaux = amount;

        this.jouerAnimationHurt();
        
        // Calcul de la réduction de dégâts en pourcentage avec rendement décroissant
        // Formule : réduction = 1 - (1 / (1 + défense/100))
        // Plus la défense augmente, plus la réduction s'approche de 100% mais ne l'atteint jamais
        let reductionPourcentage = 1 - (1 / (1 + this.defense/100));
        let reduction = Math.min(0.95, reductionPourcentage); // Limite à 95% de réduction maximum
        
        // Application de la réduction
        degatsFinaux = Math.max(1, Math.ceil(amount * (1 - reduction)));
        
        // Appliquer les modificateurs élémentaires
        let multiplicateur = 1.0;
        let messageElement = "";
        
        if (elementSort === this.faiblesse) {
            multiplicateur = 1.5; // +50% de dégâts
            messageElement = " (FAIBLESSE!)";
        } else if (elementSort === this.resistance) {
            multiplicateur = 0.5; // -50% de dégâts
            messageElement = " (Résistance)";
        }
        
        degatsFinaux = Math.ceil(degatsFinaux * multiplicateur);
        
        console.log(`${this.nom} reçoit ${amount} dégâts (${elementSort}) - Défense: ${this.defense.toFixed(1)} (${(reduction * 100).toFixed(1)}% réduction) - Dégâts finaux: ${degatsFinaux}${messageElement}`);
        
        this.vie -= degatsFinaux;
        let pourcentageVie = (this.vie / this.vieMax) * 100;

        this.healthBar.setPercentage(pourcentageVie);
        if (this.vie <= 0) {
            this.meurt();
        }
        
        return degatsFinaux;
    }
    

    jouerAnimationHurt() {
        //Référer à la sous-classe
    }

    meurt() {
        console.log(`${this.nom} vaincu! (Faiblesse était: ${this.faiblesse})`);
        
        // Nettoyer les événements d'interactivité
        this.removeAllListeners();
        
        // S'assurer que le curseur revient à la normale
        if (this.scene.input) {
            this.scene.input.setDefaultCursor('default');
        }
        
        // Cacher les informations si ce monstre était survolé
        this.hideMonsterInfo();
        
        this.healthBar.destroy();
        this.destroy();
        if (this.sprite) {
            this.sprite.destroy();
        }

        if (this.arrow) {
            this.arrow.destroy();
        }
    }

    attaquer(player) {
        // Les monstres peuvent aussi avoir des attaques élémentaires
        let elementAttaque = Phaser.Utils.Array.GetRandom(this.elements);
        console.log(`${this.nom} attaque avec l'élément ${elementAttaque} et inflige ${this.degats.toFixed(1)} dégâts !`);
        
        // Si le joueur a un système de résistance, on peut l'utiliser ici
        if (player.prendreDegats.length > 1) {
            player.prendreDegats(this.degats, elementAttaque);
        } else {
            player.prendreDegats(this.degats);
        }
    }

    update() {
        this.healthBar.setPosition(this.x - 60, this.y + 85);
    }

    // Méthodes pour obtenir les informations du monstre
    getVie() {
        return this.vie;
    }

    getNom() {
        return this.nom;
    }

    getDefense() {
        return this.defense;
    }

    getFaiblesse() {
        return this.faiblesse;
    }

    getResistance() {
        return this.resistance;
    }

    getStatistiques() {
        return {
            nom: this.nom,
            vie: this.vie,
            vieMax: this.vieMax,
            degats: this.degats,
            defense: this.defense,
            faiblesse: this.faiblesse,
            resistance: this.resistance,
            etage: this.etage
        };
    }

    // Méthode pour révéler les informations au joueur (après scan ou combat)
    revelerInformations() {
        return {
            nom: this.nom,
            faiblesse: this.faiblesse,
            resistance: this.resistance,
            defense: this.defense.toFixed(1),
            degats: this.degats.toFixed(1)
        };
    }

    // Méthodes pour modifier les statistiques (buffs/debuffs)
    augmenterDefense(bonus) {
        this.defense += bonus;
        console.log(`Défense de ${this.nom} augmentée de ${bonus}. Nouvelle défense: ${this.defense.toFixed(1)}`);
    }

    diminuerDefense(malus) {
        this.defense = Math.max(0, this.defense - malus);
        console.log(`Défense de ${this.nom} diminuée de ${malus}. Nouvelle défense: ${this.defense.toFixed(1)}`);
    }

    // Méthode pour calculer l'efficacité d'un sort contre ce monstre
    calculerEfficacite(elementSort) {
        if (elementSort === this.faiblesse) {
            return { multiplicateur: 1.5, message: "TRÈS EFFICACE!" };
        } else if (elementSort === this.resistance) {
            return { multiplicateur: 0.5, message: "Peu efficace..." };
        } else {
            return { multiplicateur: 1.0, message: "Efficacité normale" };
        }
    }
}