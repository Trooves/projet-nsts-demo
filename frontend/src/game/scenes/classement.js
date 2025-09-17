import Phaser from "phaser"

export default class ClassementScene extends Phaser.Scene {
  constructor() {
    super("ClassementScene")
  }

  async create() {
    this.add.image(512, 384, "background")
    await this.afficherClassement()
  }

  async afficherClassement() {
    if (this.domElement) this.domElement.destroy()

    try {
      const res = await fetch('http://217.154.124.81:3000/api/stats/classement')
      const data = await res.json()

      const lignesClassement = data.map((entry, index) => {
        return `<tr>
                  <td style="padding: 5px;">${index + 1}</td>
                  <td style="padding: 5px;">${entry.mail}</td>
                  <td style="padding: 5px;">${entry.score}</td>
                </tr>`
      }).join("")

      this.domElement = this.add.dom(512, 384).createFromHTML(`
        <div style="width: 600px; background: #222; padding: 20px; border-radius: 10px; color: white; text-align: center;">
          <h2>Classement</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px; color: white;">
            <thead>
              <tr>
                <th style="text-align: left; padding: 5px;">#</th>
                <th style="text-align: left; padding: 5px;">Joueur</th>
                <th style="text-align: left; padding: 5px;">Score</th>
              </tr>
            </thead>
            <tbody>
              ${lignesClassement}
            </tbody>
          </table>
          <button id="retourMenu" style="margin-top: 20px; padding: 10px 20px;">Retour</button>
        </div>
      `)

      this.domElement.getChildByID("retourMenu").addEventListener("click", () => {
        this.scene.start("MainMenu")
      })

    } catch (err) {
      alert("Erreur lors du chargement du classement")
    }
  }
}