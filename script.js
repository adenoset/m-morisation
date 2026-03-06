// Jeu simple de mémorisation de chiffres
// Configuration : durée d'affichage (ms)
const SHOW_TIME = 2000; // 2 secondes

// Récupération des éléments du DOM
const startBtn = document.getElementById('startBtn');
const sequenceDiv = document.getElementById('sequence');
const answerInput = document.getElementById('answer');
const submitBtn = document.getElementById('submitBtn');
const messageDiv = document.getElementById('message');
const levelSelect = document.getElementById('levelSelect');
const autoProgressCheckbox = document.getElementById('autoProgress');

// Séquence courante (normalisée sans espaces)
let normalizedSequence = '';

// Génère un tableau de chiffres aléatoires (0-9)
function generateSequence(len) {
  const arr = [];
  for (let i = 0; i < len; i++) {
    arr.push(Math.floor(Math.random() * 10));
  }
  return arr;
}

// Renvoie la longueur de séquence selon le niveau choisi
function getSeqLength() {
  if (!levelSelect) return 5; // valeur de secours
  return parseInt(levelSelect.value, 10) || 5;
}

// état courant pour la progression automatique
let currentSeqLength = null;
const MAX_LENGTH = 9; // cap pour éviter séquences trop longues

// Quand l'utilisateur active la progression automatique, on bloque le select
if (autoProgressCheckbox) {
  autoProgressCheckbox.addEventListener('change', () => {
    if (levelSelect) levelSelect.disabled = autoProgressCheckbox.checked;
  });
}

// Démarre une manche : affiche la séquence pendant SHOW_TIME
function showTemporarySequence() {
  // initialise la longueur de la séquence : soit la progression courante, soit la valeur choisie
  if (currentSeqLength === null) currentSeqLength = getSeqLength();
  const seqArr = generateSequence(currentSeqLength);
  const display = seqArr.join(' ');
  normalizedSequence = seqArr.join(''); // sans espaces pour comparer

  // Affichage initial
  sequenceDiv.textContent = display;
  startBtn.disabled = true;
  if (levelSelect && !autoProgressCheckbox?.checked) levelSelect.disabled = true; // éviter de changer le niveau en cours
  answerInput.value = '';
  answerInput.disabled = true;
  submitBtn.disabled = true;
  messageDiv.textContent = '';
  messageDiv.className = 'message';

  // Après SHOW_TIME, cache la séquence et active le champ de réponse
  setTimeout(() => {
    sequenceDiv.textContent = '—';
    answerInput.disabled = false;
    if (levelSelect && !autoProgressCheckbox?.checked) levelSelect.disabled = false;
    submitBtn.disabled = false;
    answerInput.focus();
  }, SHOW_TIME);
}

// Normalise la saisie utilisateur : garde seulement les chiffres
function normalizeInput(input) {
  return input.replace(/\D/g, '');
}

// Affiche un message (type = 'success' | 'error')
function showMessage(text, type) {
  messageDiv.textContent = text;
  messageDiv.className = 'message ' + type;
}

// Validation de la réponse
function handleSubmit() {
  const user = normalizeInput(answerInput.value);
  if (!user) {
    showMessage('Veuillez entrer au moins un chiffre.', 'error');
    return;
  }

  if (user === normalizedSequence) {
    showMessage('Bravo ! Séquence correcte.', 'success');
    // progression automatique : augmenter la longueur pour la prochaine manche
    if (autoProgressCheckbox && autoProgressCheckbox.checked) {
      currentSeqLength = Math.min((currentSeqLength || getSeqLength()) + 1, MAX_LENGTH);
      showMessage('Bravo ! La séquence suivante aura ' + currentSeqLength + ' chiffres.', 'success');
    }
  } else {
    const correctDisplay = normalizedSequence.split('').join(' ');
    showMessage('Erreur. Séquence correcte : ' + correctDisplay, 'error');
    // en cas d'erreur on peut réinitialiser la progression
    if (autoProgressCheckbox && autoProgressCheckbox.checked) {
      currentSeqLength = null; // repartir du niveau sélectionné à la prochaine manche
    }
  }

  // Réactive le bouton démarrer pour refaire une manche
  startBtn.disabled = false;
  if (levelSelect && !autoProgressCheckbox?.checked) levelSelect.disabled = false;
  answerInput.disabled = true;
  submitBtn.disabled = true;
}

// Événements
startBtn.addEventListener('click', showTemporarySequence);
submitBtn.addEventListener('click', handleSubmit);

// Permet de valider avec la touche Entrée
answerInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !submitBtn.disabled) {
    handleSubmit();
  }
});
