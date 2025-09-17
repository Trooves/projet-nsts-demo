/* START OF COMPILED CODE */

/* START-USER-IMPORTS */
/* END-USER-IMPORTS */

export default class Menu extends Phaser.Scene {

	constructor() {
		super("Menu");

		/* START-USER-CTR-CODE */
		// Write your code here.
		/* END-USER-CTR-CODE */
	}

	preload() {
		// Si l'image de fond "background" n'est pas déjà chargée, décommentez la ligne suivante et fournissez l'URL appropriée.
		// this.load.image("background", "URL_DE_VOTRE_BACKGROUND");
	}

	/** @returns {void} */
	editorCreate() {

		// background
		this.add.image(512, 384, "background");

		this.events.emit("scene-awake");
	}

	/* START-USER-CODE */

	create() {

		this.editorCreate();

		const { width, height } = this.scale;

		const rectWidth = 600;
		const rectHeight = 150;
		const rectX = width / 2;
		const rectY = height - rectHeight / 2 - 20;
		this.add.rectangle(rectX, rectY, rectWidth, rectHeight, 0x000000, 0.7);

		this.menuOptions = [
			{ text: "Nouvelle ascension", active: true },
			{ text: "Continuer ascension", active: false },
			{ text: "Classement", active: true }
		];

		this.selectedIndex = 0;
		this.menuTexts = [];
		const textStyle = { font: "20px Arial", fill: "#ffffff" };
		const inactiveStyle = { font: "20px Arial", fill: "#777777" };
		const startY = rectY - 50;
		const spacing = 40;

		for (let i = 0; i < this.menuOptions.length; i++) {
			let style = this.menuOptions[i].active ? textStyle : inactiveStyle;
			let menuText = this.add.text(rectX - rectWidth / 2 + 20, startY + i * spacing, this.menuOptions[i].text, style).setInteractive();
			this.menuTexts.push(menuText);

			menuText.on("pointerover", () => {
				if (this.menuOptions[i].active) {
					this.selectedIndex = i;
					this.updateMenuSelection();
				}
			});

			menuText.on("pointerdown", () => {
				if (this.menuOptions[i].active) {
					this.selectMenuOption(i);
				}
			});
		}

		this.input.keyboard.on("keydown-UP", () => {
			do {
				this.selectedIndex = (this.selectedIndex - 1 + this.menuOptions.length) % this.menuOptions.length;
			} while (!this.menuOptions[this.selectedIndex].active);
			this.updateMenuSelection();
		});

		this.input.keyboard.on("keydown-DOWN", () => {
			do {
				this.selectedIndex = (this.selectedIndex + 1) % this.menuOptions.length;
			} while (!this.menuOptions[this.selectedIndex].active);
			this.updateMenuSelection();
		});

		this.input.keyboard.on("keydown-ENTER", () => {
			if (this.menuOptions[this.selectedIndex].active) {
				this.selectMenuOption(this.selectedIndex);
			}
		});

		this.cursor = this.add.text(0, 0, ">", textStyle);
		this.updateMenuSelection();
	}

	updateMenuSelection() {
		const selectedText = this.menuTexts[this.selectedIndex];
		this.cursor.setPosition(selectedText.x - 20, selectedText.y);

		for (let i = 0; i < this.menuTexts.length; i++) {
			if (i === this.selectedIndex && this.menuOptions[i].active) {
				this.menuTexts[i].setStyle({ font: "20px Arial", fill: "#ffff00" });
			} else {
				let defaultStyle = this.menuOptions[i].active ? { font: "20px Arial", fill: "#ffffff" } : { font: "20px Arial", fill: "#777777" };
				this.menuTexts[i].setStyle(defaultStyle);
			}
		}
	}

	selectMenuOption(index) {
		if (this.menuOptions[index].text === "Nouvelle ascension") {
		  this.scene.start("Game")
		} else if (this.menuOptions[index].text === "Classement") {
		  this.scene.start("ClassementScene")
		}
	  }
	  

	/* END-USER-CODE */
}

/* END OF COMPILED CODE */

// You can write more code here
