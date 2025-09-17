import Monstre from "./Monstre.js";

// GOLEM - Tank avec faiblesse neutre et haute défense
export class Golem extends Monstre {
    constructor(scene, x, y, etage) {
        super(scene, x, y, etage); // texture 'golem'

        this.sprite = scene.add.sprite(x - 30, y - 10, 'golem'); // On ajoute le sprite
        this.sprite.play('Golem_Idle'); // On joue l'animation initiale
        this.sprite.setScale(3);
        this.setupHoverInteractivity();
        const hitboxX = 10;   
        const hitboxY = 0;  
        const hitboxWidth = 30;  
        const hitboxHeight = 50;
        
        
        this.sprite.setInteractive({
            hitArea: new Phaser.Geom.Rectangle(
                hitboxX,
                hitboxY,
                hitboxWidth,
                hitboxHeight
            ),
            hitAreaCallback: Phaser.Geom.Rectangle.Contains
        });

        // Surcharger les statistiques
        let scaling = 1 + (etage * 0.1);
        this.defense = Phaser.Math.Between(18, 30) * (0.8 + (etage * 0.15)); // Défense très élevée pour le tank
        this.degats = Phaser.Math.Between(4, 8) * (0.2 + (etage * 0.03)); // Dégâts plus faibles
        this.vieMax = Phaser.Math.Between(10, 20) * scaling;
        this.vie = this.vieMax;
        
        // Système élémentaire spécifique
        this.faiblesse = "Neutre"; // Faiblesse neutre (paradoxale)
        this.resistance = this.getGolemResistance(); // Résistance aléatoire
        
        console.log(`Golem créé - Étage: ${etage}, Défense élevée: ${this.defense.toFixed(1)}, Faiblesse: ${this.faiblesse}, Résistance: ${this.resistance}`);
    }
    
    getGolemResistance() {
        // Le golem résiste à un élément aléatoire (sauf neutre)
        const elementsPhysiques = ["Feu", "Eau", "Air", "Terre"];
        return Phaser.Utils.Array.GetRandom(elementsPhysiques);
    }
    
    // Capacité spéciale du golem : régénération de défense
    regenererDefense() {
        let bonus = Math.floor(this.etage * 0.5) + 1;
        this.defense += bonus;
        console.log(`Le Golem se renforce! Défense +${bonus}`);
        return bonus;
    }

        // Surcharge de la méthode d'attaque pour golem (attaque plus agressive)
    attaquer(player) {
        // Le golem a une chance d'attaque critique
        let estCritique = Math.random() < 0.25; // 25% de chance de critique
        let degatsFinaux = estCritique ? this.degats * 1.5 : this.degats;
        let elementAttaque = Phaser.Utils.Array.GetRandom(this.elements);
        
        console.log(`Le golem attaque ${estCritique ? 'CRITIQUE ' : ''}avec l'élément ${elementAttaque} et inflige ${degatsFinaux.toFixed(1)} dégâts !`);
        this.sprite.play("Golem_Attack");
        this.sprite.once('animationcomplete-Golem_Attack', () => {
            this.sprite.play("Golem_Idle");
        });
        
        if (player.prendreDegats.length > 1) {
            player.prendreDegats(degatsFinaux, elementAttaque);
        } else {
            player.prendreDegats(degatsFinaux);
        }
    }

    meurt() {
        console.log(`Monstre vaincu! (Faiblesse était: ${this.faiblesse})`);
        this.healthBar.destroy();
        this.destroy();
        this.sprite.destroy();
        if (this.arrow) {
            this.arrow.destroy();
        }
    }

    definirNom() {
        return "Golem";
    }

    jouerAnimationHurt() {
        this.sprite.play('Golem_Hurt');
        this.sprite.once('animationcomplete-Golem_Hurt', () => {
            this.sprite.play('Golem_Idle');
        });
    }

}

// SLIME - Monstre de base équilibré
export class Slime extends Monstre {
    constructor(scene, x, y, etage) {
        super(scene, x, y, etage); // texture 'slime'
        const hitboxX = 30;   
        const hitboxY = 0;  
        const hitboxWidth = 30;  
        const hitboxHeight = 50;


        this.sprite = scene.add.sprite(x - 50, y - 10, 'slime'); // On ajoute le sprite
        this.sprite.play('Slime_Idle'); // On joue l'animation initiale
        this.sprite.setScale(3);
        this.setupHoverInteractivity();

        this.sprite.setInteractive({
            hitArea: new Phaser.Geom.Rectangle(
                hitboxX,
                hitboxY,
                hitboxWidth,
                hitboxHeight
            ),
            hitAreaCallback: Phaser.Geom.Rectangle.Contains
        });
        
        // Statistiques de base (pas de modification majeure)
        let scaling = 1 + (etage * 0.1);
        this.vieMax = Phaser.Math.Between(10, 20) * scaling;
        this.vie = this.vieMax;
        this.degats = Phaser.Math.Between(1, 10) * (0.3 + (etage * 0.05));
        this.defense = Phaser.Math.Between(5, 10) * (0.5 + (etage * 0.1)); // Défense moyenne pour le slime
        // Le slime garde les stats de base de la classe parent

        
        console.log(`Slime créé - Étage: ${etage}, Stats équilibrées - Faiblesse: ${this.faiblesse}, Résistance: ${this.resistance}`);
    }

        definirNom() {
        return "Slime";
    }

    attaquer(player) {
        let elementAttaque = Phaser.Utils.Array.GetRandom(this.elements);
        
        console.log(`Le Slime canalise une attaque ${this.elementPrincipal} et inflige ${this.degats.toFixed(1)} dégâts !`);
        this.sprite.play("Slime_Attack");
        this.sprite.once('animationcomplete-Slime_Attack', () => {
            this.sprite.play("Slime_Idle");
        });
        if (player.prendreDegats.length > 1) {
            player.prendreDegats(this.degats, elementAttaque);
        } else {
            player.prendreDegats(this.degats);
        }
    }

    jouerAnimationHurt() {
        this.sprite.play('Slime_Hurt');
        this.sprite.once('animationcomplete-Slime_Hurt', () => {
            this.sprite.play('Slime_Idle');
        });
    }

    meurt() {
        console.log(`Monstre vaincu! (Faiblesse était: ${this.faiblesse})`);
        this.healthBar.destroy();
        this.destroy();
        this.sprite.destroy();
        if (this.arrow) {
            this.arrow.destroy();
        }
    }
    
}

// TOTEM - Attaquant magique puissant
export class Totem extends Monstre {
    constructor(scene, x, y, etage) {
        super(scene, x, y, etage);

        this.sprite = scene.add.sprite(x - 10, y, 'totem'); // On ajoute le sprite
        this.sprite.play('Totem_Idle'); // On joue l'animation initiale
        this.sprite.setScale(3);
        this.setupHoverInteractivity();
        const hitboxX = 0;   
        const hitboxY = 0;  
        const hitboxWidth = 30;  
        const hitboxHeight = 50;


        this.sprite.setInteractive({
            hitArea: new Phaser.Geom.Rectangle(
                hitboxX,
                hitboxY,
                hitboxWidth,
                hitboxHeight
            ),
            hitAreaCallback: Phaser.Geom.Rectangle.Contains
        });

        // Surcharger les statistiques
        let scaling = 1 + (etage * 0.1);
        this.degats = Phaser.Math.Between(8, 18) * (0.6 + (etage * 0.08)); // Dégâts élevés
        this.defense = Phaser.Math.Between(3, 8) * (0.3 + (etage * 0.05)); // Défense faible pour le totem
        this.vieMax = Phaser.Math.Between(10, 20) * scaling;
        this.vie = this.vieMax;
        
        // Spécialisation élémentaire renforcée
        this.elementPrincipal = this.faiblesse === "Neutre" ? 
            Phaser.Utils.Array.GetRandom(["Feu", "Eau", "Air", "Terre"]) : 
            this.resistance;
        
        console.log(`Totem créé - Étage: ${etage}, Dégâts élevés: ${this.degats.toFixed(1)}, Élément principal: ${this.elementPrincipal}`);
    }
    
        definirNom() {
        return "Totem";
    }

    // Surcharge de la méthode d'attaque pour le totem
    attaquer(player) {
        // Le totem attaque toujours avec son élément principal
        console.log(`Le Totem canalise une attaque ${this.elementPrincipal} et inflige ${this.degats.toFixed(1)} dégâts !`);
        this.sprite.play("Totem_Attack");
        this.sprite.once('animationcomplete-Totem_Attack', () => {
            this.sprite.play("Totem_Idle");
        });
        
        if (player.prendreDegats.length > 1) {
            player.prendreDegats(this.degats, this.elementPrincipal);
        } else {
            player.prendreDegats(this.degats);
        }
    }
    
    // Capacité spéciale : attaque élémentaire renforcée
    attaqueElementaireRenforcee(player) {
        let degatsRenforces = this.degats * 1.5;
        console.log(`Le Totem lance une attaque élémentaire renforcée (${this.elementPrincipal}) ! Dégâts: ${degatsRenforces.toFixed(1)}`);
        
        if (player.prendreDegats.length > 1) {
            player.prendreDegats(degatsRenforces, this.elementPrincipal);
        } else {
            player.prendreDegats(degatsRenforces);
        }
    }

    jouerAnimationHurt() {
        this.sprite.play('Totem_Hurt');
        this.sprite.once('animationcomplete-Totem_Hurt', () => {
            this.sprite.play('Totem_Idle');
        });
    }

    meurt() {
        console.log(`Monstre vaincu! (Faiblesse était: ${this.faiblesse})`);
        this.healthBar.destroy();
        this.destroy();
        this.sprite.destroy();
        if (this.arrow) {
            this.arrow.destroy();
        }
    }
}

// IMP - Attaquant rapide et fragile
export class Imp extends Monstre {
    constructor(scene, x, y, etage) {
        super(scene, x, y, etage);
        const hitboxX = 20;   
        const hitboxY = 0;  
        const hitboxWidth = 25;  
        const hitboxHeight = 50;
        
        this.sprite = scene.add.sprite(x - 50, y - 10, 'imp'); // On ajoute le sprite
        this.sprite.play('Imp_Idle'); // On joue l'animation initiale
        this.sprite.setScale(3);
        this.setupHoverInteractivity();

        this.sprite.setInteractive({
            hitArea: new Phaser.Geom.Rectangle(
                hitboxX,
                hitboxY,
                hitboxWidth,
                hitboxHeight
            ),
            hitAreaCallback: Phaser.Geom.Rectangle.Contains
        });



        // Surcharger les statistiques
        let scaling = 1 + (etage * 0.1);
        this.degats = Phaser.Math.Between(6, 12) * (0.4 + (etage * 0.06)); // Dégâts moyens
        this.defense = Phaser.Math.Between(4, 12) * (0.4 + (etage * 0.07)); // Défense variable pour l'imp
        this.vieMax = Phaser.Math.Between(6, 12) * scaling; // Vie réduite
        this.vie = this.vieMax;
        
        // Mise à jour de la barre de vie
        this.healthBar.setPercentage(100);
        
        console.log(`Imp créé - Étage: ${etage}, Dégâts: ${this.degats.toFixed(1)}, Défense variable: ${this.defense.toFixed(1)}, Vie: ${this.vie}`);
    }
        definirNom() {
        return "Imp";
    }

    // Surcharge de la méthode d'attaque pour l'imp (attaque plus agressive)
    attaquer(player) {
        // L'imp a une chance d'attaque critique
        let estCritique = Math.random() < 0.25; // 25% de chance de critique
        let degatsFinaux = estCritique ? this.degats * 1.5 : this.degats;
        let elementAttaque = Phaser.Utils.Array.GetRandom(this.elements);
        
        console.log(`L'Imp attaque ${estCritique ? 'CRITIQUE ' : ''}avec l'élément ${elementAttaque} et inflige ${degatsFinaux.toFixed(1)} dégâts !`);
        this.sprite.play("Imp_Attack");
        this.sprite.once('animationcomplete-Imp_Attack', () => {
            this.sprite.play("Imp_Idle");
        });
        
        if (player.prendreDegats.length > 1) {
            player.prendreDegats(degatsFinaux, elementAttaque);
        } else {
            player.prendreDegats(degatsFinaux);
        }
    }

    jouerAnimationHurt() {
        this.sprite.play('Imp_Hurt');
        this.sprite.once('animationcomplete-Imp_Hurt', () => {
            this.sprite.play('Imp_Idle');
        });
    }

    meurt() {
        console.log(`Monstre vaincu! (Faiblesse était: ${this.faiblesse})`);
        this.healthBar.destroy();
        this.destroy();
        this.sprite.destroy();
        if (this.arrow) {
            this.arrow.destroy();
        }
    }
    
    // Capacité spéciale : esquive
    tentativeEsquive() {
        // 20% de chance d'esquiver complètement une attaque
        console.log("Ce chien essaie d'esquiver");
        return Math.random() < 0.2;
    }
    
    // Surcharge de prendreDegats pour inclure l'esquive
    prendreDegats(amount, elementSort = "Neutre") {
        if (this.tentativeEsquive()) {
            console.log("L'Imp esquive l'attaque!");
            return 0;
        }
        
        return super.prendreDegats(amount, elementSort);
    }
}

// Fonction utilitaire pour créer un monstre aléatoire
export function creerMonstreAleatoire(scene, x, y, etage) {
    const typesMonster = [Golem, Slime, Totem, Imp];
    const TypeMonstre = Phaser.Utils.Array.GetRandom(typesMonster);
    return new TypeMonstre(scene, x, y, etage);
}

// Fonction pour créer un monstre spécifique
export function creerMonstre(type, scene, x, y, etage) {
    const monsters = {
        'golem': Golem,
        'slime': Slime,
        'totem': Totem,
        'imp': Imp
    };
    
    const TypeMonstre = monsters[type.toLowerCase()];
    if (TypeMonstre) {
        return new TypeMonstre(scene, x, y, etage);
    } else {
        console.warn(`Type de monstre inconnu: ${type}. Création d'un Slime par défaut.`);
        return new Slime(scene, x, y, etage);
    }
}