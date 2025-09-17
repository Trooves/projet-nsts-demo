const inquirer = require('inquirer')
const { spawn } = require('child_process')

let frontProcess = null
let backProcess = null

function startFrontend() {
    if (!frontProcess) {
        frontProcess = spawn('start', ['cmd', '/k', 'npm run dev'], {
            cwd: './frontend',
            shell: true
        })
        console.log('Frontend lancé dans une nouvelle console.')
    } else {
        console.log('Frontend déjà en cours.')
    }
}

function startBackend() {
    if (!backProcess) {
        backProcess = spawn('start', ['cmd', '/k', 'npm run dev'], {
            cwd: './backend',
            shell: true
        })
        console.log('Backend lancé dans une nouvelle console.')
    } else {
        console.log('Backend déjà en cours.')
    }
}

function stopFrontend() {
    console.log('Pour arrêter le frontend, ferme manuellement la console ouverte.')
    frontProcess = null
}

function stopBackend() {
    console.log('Pour arrêter le backend, ferme manuellement la console ouverte.')
    backProcess = null
}

async function mainMenu() {
    const { choice } = await inquirer.prompt([{
        type: 'list',
        name: 'choice',
        message: 'Que veux-tu faire ?',
        choices: [
            'Lancer le frontend',
            'Lancer le backend',
            'Lancer les deux',
            'Quitter'
        ]
    }])

    switch (choice) {
        case 'Lancer le frontend':
            startFrontend()
            break
        case 'Lancer le backend':
            startBackend()
            break
        case 'Lancer les deux':
            startFrontend()
            startBackend()
            break
        case 'Quitter':
            process.exit()
    }

    mainMenu()
}

mainMenu()
