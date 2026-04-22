let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;

const questionEl = document.getElementById('question');
const optionBtns = document.querySelectorAll('.option-btn');
const nextBtn = document.getElementById('next-btn');
const scoreContainer = document.getElementById('score-container');
const scoreEl = document.getElementById('score');
const quizContainer = document.querySelector('.quiz-container');
const questionNumberEl = document.getElementById('question-number');
const progressFill = document.querySelector('.progress-fill');
const restartBtn = document.getElementById('restart-btn');

// Add loading element
const loadingEl = document.createElement('div');
loadingEl.id = 'loading';
loadingEl.textContent = 'Loading questions...';
loadingEl.style.textAlign = 'center';
loadingEl.style.fontSize = '18px';
quizContainer.appendChild(loadingEl);

async function fetchQuestions() {
    try {
        const response = await fetch('https://opentdb.com/api.php?amount=10&type=multiple');
        const data = await response.json();

        questions = data.results.map(q => {
            // Decode HTML entities
            const question = decodeHtml(q.question);
            const correct = decodeHtml(q.correct_answer);
            const incorrect = q.incorrect_answers.map(ans => decodeHtml(ans));

            // Combine and shuffle options
            const options = [correct, ...incorrect];
            shuffleArray(options);

            return {
                question,
                options,
                correct
            };
        });

        loadingEl.style.display = 'none';
        showQuestion();
    } catch (error) {
        console.error('Error fetching questions:', error);
        loadingEl.textContent = 'Error loading questions. Please refresh the page.';
    }
}

function decodeHtml(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function showQuestion() {
    const currentQuestion = questions[currentQuestionIndex];
    questionEl.textContent = currentQuestion.question;
    optionBtns.forEach((btn, index) => {
        btn.textContent = currentQuestion.options[index];
        btn.classList.remove('selected');
    });
    selectedAnswer = null;
    nextBtn.style.display = 'none';
    
    // Update question number and progress bar
    questionNumberEl.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    progressFill.style.width = progress + '%';
}

optionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        optionBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedAnswer = btn.textContent;
        nextBtn.style.display = 'block';
    });
});

nextBtn.addEventListener('click', () => {
    if (selectedAnswer === questions[currentQuestionIndex].correct) {
        score++;
    }
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showScore();
    }
});

function showScore() {
    document.getElementById('question-container').style.display = 'none';
    nextBtn.style.display = 'none';
    scoreContainer.style.display = 'block';
    scoreEl.textContent = `${score} / ${questions.length}`;
    progressFill.style.width = '100%';
}

restartBtn.addEventListener('click', () => {
    currentQuestionIndex = 0;
    score = 0;
    selectedAnswer = null;
    document.getElementById('question-container').style.display = 'block';
    scoreContainer.style.display = 'none';
    showQuestion();
});

fetchQuestions();

// Initialize the quiz
fetchQuestions();