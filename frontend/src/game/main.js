import Boot from './scenes/Boot';
import Game from './scenes/Game';
import GameOver from './scenes/GameOver';
import MainMenu from './scenes/MainMenu';
import Menu from './scenes/Menu';
import Phaser from 'phaser';
import Preloader from './scenes/Preloader';
import LoginScene from './scenes/LoginScene';
import ClassementScene from "./scenes/classement"

// Find out more information about the Game Config at:
// https://newdocs.phaser.io/docs/3.70.0/Phaser.Types.Core.GameConfig
const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    dom: { createContainer: true },
    backgroundColor: '#028af8',
    scene: [
        Boot,
        Preloader,
        MainMenu,
        LoginScene,
        Menu,
        ClassementScene,
        Game,
        GameOver
    ],
    pixelArt: true,     // active le rendu pixel art
    roundPixels: true,  // évite les effets de flou dus à des sous-pixels
    physics: { default: "arcade" }
};

const StartGame = (parent) => {

    return new Phaser.Game({ ...config, parent });

}

export default StartGame;
