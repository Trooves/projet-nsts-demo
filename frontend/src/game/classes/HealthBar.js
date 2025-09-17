export default class HealthBar {
    constructor(scene, x, y, width, height) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.currentPercent = 100;

        // Fond noir de la barre
        this.bg = scene.add.rectangle(x, y, width, height, 0x000000).setOrigin(0, 0);
        
        // Barre de vie rouge
        this.bar = scene.add.rectangle(x, y, width, height, 0x00ff00).setOrigin(0, 0);

        
        // Texte du pourcentage centré dans la barre
        this.percentText = scene.add.text(
            x + width / 2, 
            y + height / 2, 
            "100%", 
            { 
                font: "bold 14px Arial", 
                fill: "#ffffff",
                stroke: "#000000",
                strokeThickness: 2
            }
        ).setOrigin(0.5, 0.5);
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;
        this.bg.setPosition(x, y);
        this.bar.setPosition(x, y);
        
        // Repositionner le texte au centre de la nouvelle position
        this.percentText.setPosition(x + this.width / 2, y + this.height / 2);
    }

    setPercentage(percent) {
        percent = Phaser.Math.Clamp(percent, 0, 100);
        this.currentPercent = percent;
        
        // Ajuster la largeur de la barre
        this.bar.width = (this.width * percent) / 100;
        
        // Mettre à jour le texte
        this.percentText.setText(Math.round(percent) + "%");
        
        // Changer la couleur selon le pourcentage
        if (percent > 60) {
            this.bar.fillColor = 0x00ff00; // Vert
        } else if (percent > 30) {
            this.bar.fillColor = 0xffff00; // Jaune
        } else if (percent > 10) {
            this.bar.fillColor = 0xff8800; // Orange
        } else {
            this.bar.fillColor = 0xff0000; // Rouge
        }
        
        // Si les PV sont très bas, faire clignoter
        if (percent <= 10 && percent > 0) {
            this.scene.tweens.add({
                targets: [this.bar, this.percentText],
                alpha: 0.3,
                duration: 300,
                yoyo: true,
                repeat: -1
            });
        } else {
            // Arrêter le clignotement si les PV remontent
            this.scene.tweens.killTweensOf([this.bar, this.percentText]);
            this.bar.alpha = 1;
            this.percentText.alpha = 1;
        }
    }

    destroy() {
        // Arrêter tous les tweens avant de détruire
        this.scene.tweens.killTweensOf([this.bar, this.percentText]);
        
        this.bg.destroy();
        this.bar.destroy();
        this.percentText.destroy();
    }
}