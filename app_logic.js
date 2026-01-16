import { AureaEngine } from './aurea_engine.js';

const profiles = {
    pedro: {
        color: '100, 149, 237',
        name: 'Pedro',
        layout: 'layout-pedro',
        density: 220,
        mood: 'Analítico - Focado'
    },
    laura: {
        color: '255, 182, 193',
        name: 'Laura',
        layout: 'layout-laura',
        density: 160,
        mood: 'Gentil - Receptiva'
    },
    leticia: {
        color: '251, 146, 60',
        name: 'Letícia',
        layout: 'layout-leticia',
        density: 350,
        mood: 'Eficiência Coesa'
    }
};

let currentProfile = 'pedro';
const aurea = new AureaEngine('aurea-canvas');


let currentHumorCharge = 0.5; // 0 to 1 scale
let avatarAssertion = 0;
let naturalAssertion = 0;

window.setProfile = function(profileKey) {
    currentProfile = profileKey;
    const config = profiles[profileKey];
    
    document.body.classList.remove('layout-pedro', 'layout-laura', 'layout-leticia');
    document.body.classList.add(config.layout);
    
    document.documentElement.style.setProperty('--accent-rgb', config.color);
    
    document.querySelectorAll('.profile-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${profileKey}`).classList.add('active');
    
    document.getElementById('mood-label').textContent = 'ESTÁVEL';
    
    aurea.setProfile(config.color, config.density);
}

window.simulateEmotion = function(emotion) {
    aurea.setEmotion(emotion);
    const label = document.getElementById('mood-label');
    const indicator = document.getElementById('humor-pole-indicator');
    
    const poleMap = {
        joy: 0.9,
        fear: 0.2,
        surprise: 0.7,
        rejection: 0.1,
        normal: 0.5
    };

    const targetPole = poleMap[emotion] || 0.5;
    currentHumorCharge = targetPole;
    indicator.style.left = `${targetPole * 100}%`;

    const labels = {
        joy: 'ALEGRIA DETECTADA',
        fear: 'DISSONÂNCIA',
        surprise: 'PICO DE ATENÇÃO',
        rejection: 'REJEIÇÃO DE CARGA',
        normal: 'ESTÁVEL'
    };

    label.textContent = labels[emotion] || 'ESTÁVEL';

    if (emotion !== 'normal') {
        setTimeout(() => simulateEmotion('normal'), 6000);
    }
}


function updateValidationDuality() {

    avatarAssertion = Math.min(avatarAssertion + Math.random() * 0.1, 99.4);

    naturalAssertion = Math.min(naturalAssertion + Math.random() * 0.05, avatarAssertion - 1.2);

    document.getElementById('val-avatar-val').textContent = `${avatarAssertion.toFixed(1)}%`;
    document.getElementById('val-natural-val').textContent = `${naturalAssertion.toFixed(1)}%`;
    document.getElementById('val-avatar-bar').style.width = `${avatarAssertion}%`;
    document.getElementById('val-natural-bar').style.width = `${naturalAssertion}%`;

    const delta = (avatarAssertion - naturalAssertion).toFixed(2);
    document.getElementById('val-delta').textContent = `${(100 - delta).toFixed(1)}%`;

    requestAnimationFrame(() => {
        setTimeout(updateValidationDuality, 1000);
    });
}

window.openDocument = function(title, desc) {
    const frame = document.getElementById('aurea-document-frame');
    document.getElementById('doc-title').textContent = title;
    document.getElementById('doc-description').textContent = desc;
    
    frame.classList.remove('opacity-0', 'scale-95', 'translate-y-4', 'pointer-events-none');
    frame.classList.add('opacity-100', 'scale-100', 'translate-y-0');

    const rect = document.getElementById('document-content').getBoundingClientRect();
    aurea.setState('vacuum', {
        x: rect.left - 50,
        y: rect.top - 50,
        w: rect.width + 100,
        h: rect.height + 100
    });
}

window.closeDocument = function() {
    const frame = document.getElementById('aurea-document-frame');
    frame.classList.add('opacity-0', 'scale-95', 'translate-y-4', 'pointer-events-none');
    frame.classList.remove('opacity-100', 'scale-100', 'translate-y-0');
    aurea.setState('idle');
}


const btnMic = document.getElementById('btn-mic');
btnMic.addEventListener('mousedown', () => {
    aurea.setState('clumping');
    btnMic.querySelector('i').classList.add('scale-125', 'text-white');
});
btnMic.addEventListener('mouseup', () => {
    aurea.setState('idle');
    btnMic.querySelector('i').classList.remove('scale-125', 'text-white');
});


const btnRelax = document.getElementById('btn-relax');
let isRelax = false;
btnRelax.addEventListener('click', () => {
    isRelax = !isRelax;
    if (isRelax) {
        document.body.classList.add('relax-mode');
        aurea.setState('relax');
    } else {
        document.body.classList.remove('relax-mode');
        aurea.setState('idle');
    }
});

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    setProfile('pedro');
    updateValidationDuality();
});
