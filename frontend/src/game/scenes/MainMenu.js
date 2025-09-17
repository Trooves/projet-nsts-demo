import Phaser from "phaser"

export default class MainMenu extends Phaser.Scene {
  constructor() {
    super("MainMenu")
  }

  create() {
  this.add.image(512, 384, "background")

  const user = JSON.parse(localStorage.getItem("user"))

    

  // Styles inline utilisés plusieurs fois
  const titleStyle = {
    fontSize: "36px",
    color: "#ffffff",
    fontStyle: "bold",
    fontFamily: "Arial"
  }

  const baseOptionStyle = {
    fontSize: "20px",
    fontFamily: "Arial",
    align: "center"
  }

  // Titre principal
  this.add.text(512, 120, "Menu Principal", titleStyle).setOrigin(0.5)

  if (user) {
    this.add.text(512, 180, `Connecté en tant que : ${user.mail}`, {
      fontSize: "18px",
      color: "#cccccc",
      fontFamily: "Arial",
      align: "center"
    }).setOrigin(0.5)

    const menuContainer = this.add.container(512, 400)
    const menuBg = this.add.rectangle(0, 0, 500, 300, 0x000000, 0.85)
    menuBg.setStrokeStyle(3, 0x00cc00)
    menuContainer.add(menuBg)

    this.menuOptions = [
      { text: "🎮 Nouvelle Ascension", key: "nouvelle", active: true, scene: "Game" },
      { text: "📁 Continuer Ascension", key: "continuer", active: false, scene: null },
      { text: "🏆 Classement", key: "classement", active: true, scene: "ClassementScene" }
    ]

    if (user.admin) {
      this.menuOptions.push({ text: "⚙️ Administration", key: "admin", active: true, scene: null, isAdmin: true })
    }

    this.menuOptions.push({ text: "🚪 Déconnexion", key: "logout", active: true, scene: null, isLogout: true })

      this.selectedIndex = 0
      this.menuTexts = []
      
      const startY = -100
      const spacing = 45

      // Créer les éléments du menu
      for (let i = 0; i < this.menuOptions.length; i++) {
        const option = this.menuOptions[i]
        const yPos = startY + i * spacing

        // Style selon l'état
        let textStyle = {
          fontSize: "20px",
          color: option.active ? "#ffffff" : "#666666",
          fontFamily: "Arial, sans-serif"
        }

        // Couleurs spéciales pour certaines options
        if (option.isLogout) {
          textStyle.color = option.active ? "#ff6666" : "#993333"
        } else if (option.isAdmin) {
          textStyle.color = option.active ? "#ffcc00" : "#996600"
        }

        const menuText = this.add.text(0, yPos, option.text, textStyle)
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: option.active })

        menuContainer.add(menuText)
        this.menuTexts.push(menuText)

        // Events souris
        if (option.active) {
          menuText.on("pointerover", () => {
            this.selectedIndex = i
            this.updateMenuSelection()
          })

          menuText.on("pointerout", () => {
            this.updateMenuSelection()
          })

          menuText.on("pointerdown", () => {
            this.selectMenuOption(i)
          })
        }
      }

      // Curseur de sélection
      this.cursor = this.add.text(-220, startY, "▶", {
        fontSize: "20px",
        color: "#00ff00"
      }).setOrigin(0.5)
      menuContainer.add(this.cursor)

      // Navigation clavier
      this.input.keyboard.on("keydown-UP", () => {
        do {
          this.selectedIndex = (this.selectedIndex - 1 + this.menuOptions.length) % this.menuOptions.length
        } while (!this.menuOptions[this.selectedIndex].active)
        this.updateMenuSelection()
      })

      this.input.keyboard.on("keydown-DOWN", () => {
        do {
          this.selectedIndex = (this.selectedIndex + 1) % this.menuOptions.length
        } while (!this.menuOptions[this.selectedIndex].active)
        this.updateMenuSelection()
      })

      this.input.keyboard.on("keydown-ENTER", () => {
        if (this.menuOptions[this.selectedIndex].active) {
          this.selectMenuOption(this.selectedIndex)
        }
      })

      // Initialiser la sélection
      this.updateMenuSelection()

    } else {
      // Interface de connexion
      const loginContainer = this.add.container(512, 400)
      
      const loginBg = this.add.rectangle(0, 0, 400, 150, 0x000000, 0.8)
      loginBg.setStrokeStyle(2, 0x0088cc)
      loginContainer.add(loginBg)

      const loginText = this.add.text(0, -30, "Vous devez vous connecter", {
        fontSize: "18px",
        color: "#cccccc"
      }).setOrigin(0.5)
      loginContainer.add(loginText)

      const loginButton = this.add.text(0, 20, "🔑 Se Connecter", {
        fontSize: "22px",
        color: "#00ccff",
        backgroundColor: "#003366",
        padding: { x: 20, y: 10 }
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", function() {
        this.setStyle({ color: "#ffffff", backgroundColor: "#0066cc" })
      })
      .on("pointerout", function() {
        this.setStyle({ color: "#00ccff", backgroundColor: "#003366" })
      })
      .on("pointerdown", () => {
        this.scene.start("LoginScene")
      })

      loginContainer.add(loginButton)
    }
  }

  updateMenuSelection() {
    if (!this.menuTexts || !this.cursor) return

    const selectedOption = this.menuOptions[this.selectedIndex]
    const selectedText = this.menuTexts[this.selectedIndex]
    
    // Positionner le curseur
    this.cursor.setPosition(-220, selectedText.y)

    // Mettre à jour les styles
    for (let i = 0; i < this.menuTexts.length; i++) {
      const option = this.menuOptions[i]
      const text = this.menuTexts[i]
      
      let color = "#ffffff"
      let scale = 1

      if (!option.active) {
        color = "#666666"
      } else if (option.isLogout) {
        color = i === this.selectedIndex ? "#ff9999" : "#ff6666"
      } else if (option.isAdmin) {
        color = i === this.selectedIndex ? "#ffff66" : "#ffcc00"
      } else {
        color = i === this.selectedIndex ? "#66ff66" : "#ffffff"
      }

      if (i === this.selectedIndex && option.active) {
        scale = 1.1
      }

      text.setStyle({ color: color })
      text.setScale(scale)
    }
  }

  selectMenuOption(index) {
    const option = this.menuOptions[index]
    
    if (option.isLogout) {
      this.handleLogout()
    } else if (option.isAdmin) {
      window.open('http://217.154.124.81/AdminPanel', '_blank')
    } else if (option.scene) {
      this.scene.start(option.scene)
    }
  }

  async handleLogout() {
    try {
      await fetch('http://217.154.124.81:3000/api/users/logout', {
        method: 'POST',
        credentials: 'include'
      })
      localStorage.removeItem("user")
      this.scene.restart()
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error)
      // Déconnexion locale même en cas d'erreur serveur
      localStorage.removeItem("user")
      this.scene.restart()
    }
  }
}