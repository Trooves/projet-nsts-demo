import Phaser from "phaser"

export default class LoginScene extends Phaser.Scene {
  constructor() {
    super("LoginScene")
  }

  preload() {
    this.load.image("background", "assets/background.png")
  }

  create() {
    this.add.image(512, 384, "background")

    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      const user = JSON.parse(savedUser)
      this.scene.start("MainMenu", { user })
      return
    }

    this.createLoginForm()
  }

  createLoginForm() {
    if (this.domElement) this.domElement.destroy()
    this.domElement = this.add.dom(512, 384).createFromHTML(`
      <div id="formContainer" style="width:300px;text-align:center;background:#333;padding:20px;border-radius:10px;">
        <h2 style="color:white;">Connexion</h2>
        <input id="username" type="email" placeholder="Adresse mail" style="width:100%;margin-bottom:10px;padding:5px;">
        <input id="password" type="password" placeholder="Mot de passe" style="width:100%;margin-bottom:10px;padding:5px;">
        <div>
          <button id="loginButton" style="margin:5px;">Se connecter</button>
          <button id="signupButton" style="margin:5px;">S'inscrire</button>
        </div>
      </div>
    `)

    this.domElement.getChildByID("loginButton").addEventListener("click", async () => {
      const mail = this.domElement.getChildByID("username").value
      const mdp = this.domElement.getChildByID("password").value

      try {
        const res = await fetch('http://217.154.124.81:3000/api/users/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ mail, mdp })
        })

        if (res.ok) {
          const user = await res.json()
          localStorage.setItem("user", JSON.stringify(user))
          this.scene.start("MainMenu", { user })
        } else {
          alert("Échec de la connexion : identifiants invalides")
        }
      } catch (err) {
        alert("Erreur lors de la connexion")
      }
    })

    this.domElement.getChildByID("signupButton").addEventListener("click", () => {
      this.createSignupForm()
    })
  }

  createSignupForm() {
    if (this.domElement) this.domElement.destroy()
    this.domElement = this.add.dom(512, 384).createFromHTML(`
      <div id="formContainer" style="width:300px;text-align:center;background:#333;padding:20px;border-radius:10px;">
        <h2 style="color:white;">Inscription</h2>
        <input id="username" type="email" placeholder="Adresse mail" style="width:100%;margin-bottom:10px;padding:5px;">
        <input id="password" type="password" placeholder="Mot de passe" style="width:100%;margin-bottom:10px;padding:5px;">
        <input id="confirmPassword" type="password" placeholder="Confirmer mot de passe" style="width:100%;margin-bottom:10px;padding:5px;">
        <div>
          <button id="registerButton" style="margin:5px;">S'inscrire</button>
          <button id="backButton" style="margin:5px;">Retour</button>
        </div>
      </div>
    `)

    this.domElement.getChildByID("registerButton").addEventListener("click", async () => {
      const mail = this.domElement.getChildByID("username").value
      const mdp = this.domElement.getChildByID("password").value
      const confirm = this.domElement.getChildByID("confirmPassword").value

      if (mdp !== confirm) {
        alert("Les mots de passe ne correspondent pas")
        return
      }

      try {
        const res = await fetch('http://217.154.124.81:3000/api/users/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mail, mdp })
        })

        if (res.status === 201) {
          alert("Inscription réussie. Vous pouvez vous connecter.")
          this.createLoginForm()
        } else {
          alert("Erreur lors de l'inscription")
        }
      } catch (err) {
        alert("Erreur réseau lors de l'inscription")
      }
    })

    this.domElement.getChildByID("backButton").addEventListener("click", () => {
      this.createLoginForm()
    })
  }
}
