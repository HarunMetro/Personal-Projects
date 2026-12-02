// WORDS
// Add a word like this:
// ["Arabic word", "English meaning", lesson number],

const words = [
["هَذَا","this",1],["مَا","what",1],["مَنْ","who",1],["نَعَمْ","yes",1],["لَا","no",1],
["بَيْتٌ","house",1],["مَسْجِدٌ","mosque",1],["بَاْبٌ","door",1],["كِتَاْبٌ","book",1],["قَلَمٌ","pen",1],["مِفْتَاْحٌ","key",1],["مَكْتَبٌ","desk",1],["سَرِيْرٌ","bed",1],["كُرْسِيٌّ","chair",1],["قَمِيْصٌ","shirt",1],["نَجْمٌ","star",1],
["طَبِيْبٌ","doctor",1],["وَلَدٌ","boy",1],["رَجُلٌ","man",1],["طَاْلِبٌ","student",1],["تَاْجِرٌ","merchant",1],["مُدَرِّسٌ","teacher",1],
["كَلْبٌ","dog",1],["قِطٌّ","cat",1],["حِمَاْرٌ","donkey",1],["حِصَاْنٌ","horse",1],["جَمَلٌ","camel",1],["دِيْكٌ","rooster",1],["مِنْدِيْلٌ","handkerchief",1],
["ذَلِكَ","that",2],["إِمَاْمٌ","imam",2],["حَجَرٌ","stone",2],["سُكَّرٌ","sugar",2],["لَبَنٌ","milk",2],
["الْمَاْءُ","the water",3],["الْقَمَرُ","the moon",3],["وَرَقٌ","paper",3],["مَكْسُوْرٌ","broken",3],["مَفْتُوْحٌ","open",3],["جَالِسٌ","sitting (not a verb)",3],["وَاقِفٌ","standing (not a verb)",3],
["جَدِيْدٌ","new",3],["قَدِيْمٌ","old",3],["صَغِيْرٌ","small",3],["كَبِيْرٌ","big",3],["وَسِخٌ","dirty",3],["نَظِيْفٌ","clean",3],["بَاْرِدٌ","cold",3],["حَاْرٌّ","hot",3],
["جَمِيْلٌ","beautiful",3],["ثَقِيْلٌ","heavy",3],["خَفِيْفٌ","light (weight)",3],["قَرِيْبٌ","near",3],["بَعِيْدٌ","far",3],
["حُلْوٌ","sweet",3],["لَذِيْذٌ","delicious",3],["غَنِيٌّ","rich",3],["فَقِيْرٌ","poor",3],["مَرِيْضٌ","sick",3],["طَوِيْلٌ","tall",3],["قَصِيْرٌ","short",3],
["تُفَّاْحٌ","apple",3],["دُكَّاْنٌ","shop",3],["دَفْتَرٌ","notebook",3],
["أَبٌ","father",3],["أَخٌ","brother",3],["يَدٌ","hand",3],["عَيْنٌ","eye",3],["فَمٌ","mouth",3],["رَأْسٌ","head",3],["وَجْهٌ","face",3],["إِصْبَعٌ","finger",3],["ظُفْرٌ","fingernail",3],["صَدْرٌ","chest",3],["ظَهْرٌ","back",3],
["جَنَّةٌ","garden",3],["ثَوْبٌ","clothing",3],["ذَهَبٌ","gold",3],["زَهْرَةٌ","flower",3],["سَمَكٌ","fish",3],["شَمْسٌ","sun",3],["هَوَاْءٌ","air",3],["صَاْبُوْنٌ","soap",3],
["خُبْزٌ","bread",3],["لَحْمٌ","meat",3],["غَدَاْءٌ","lunch",3],["ضَيْفٌ","guest",3],["صَدِيْقٌ","friend",3],["رَسُوْلٌ","messenger",3],["قُرْآنٌ","Qur'an",3],["كَعْبَةٌ","Kaaba",3],
["صَلَاْةٌ","prayer",3],["فَجْرٌ","fajr ",3],["ظُهْرٌ","duhr",3],["عَصْرٌ","asr",3],["مَغْرِبٌ","maghrib",3],["عِشَاْءٌ","isha",3]
];


// WORDS WITHOUT HARAKAT

function removeHarakat(word) {
    return word.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
}

// Create a copy of the original words without harakat
const wordsWithoutHarakat = words.map(([arabic, english, lesson]) => [
    removeHarakat(arabic),
    english,
    lesson
]);

// Connect the original Arabic words to their versions without harakat
const arabicWithoutHarakat = new Map(
    words.map((word, index) => [
        word[0],
        wordsWithoutHarakat[index][0]
    ])
);

// Choose which version to display
let showHarakat = true;

function getArabicDisplay(arabic) {
    if (showHarakat) {
        return arabic;
    }

    return arabicWithoutHarakat.get(arabic) ?? removeHarakat(arabic);
}


// LESSON NAMES

const lessonNames = {
    0: "All words",
    1: "Lesson 1 (pp 5–11)",
    2: "Lesson 2 (pp 12–13)",
    3: "Lesson 3 (pp 14–20)"
};

// SIMPLE HELPERS

const getElement = (selector) => document.querySelector(selector);

function shuffle(items) {
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] =
            [shuffled[randomIndex], shuffled[index]];
    }

    return shuffled;
}

function getWordsForLesson() {
    const lessonNumber = Number(getElement("#lesson").value);

    if (lessonNumber === 0) {
        return words;
    }

    return words.filter((word) => word[2] === lessonNumber);
}

// GAME SETTINGS

let gameMode = "flash";
let deck = [];
let cardIndex = 0;
let knownWords = 0;
let firstSide = "arabic";

let wordsToRepeat = [];
let totalWords = 0;
let roundNumber = 1;

// PAGE BUTTONS

getElement("#lesson").innerHTML = Object.entries(lessonNames)
    .map(([number, name]) => `<option value="${number}">${name}</option>`)
    .join("");

getElement("#modes").innerHTML = [
    ["flash", "Flashcards"],
    ["match", "Match"],
    ["quiz", "Quiz"]
].map(([mode, name]) =>
    `<button data-mode="${mode}">${name}</button>`
).join("");

document.querySelectorAll("[data-mode]").forEach((button) => {
    button.onclick = () => {
        gameMode = button.dataset.mode;
        startGame();
    };
});


// HARAKAT TOGGLE

getElement("#harakat-toggle").onclick = () => {

    // Switch between the two versions
    showHarakat = !showHarakat;

    // Update button text
    getElement("#harakat-toggle").textContent =
        showHarakat ? "Harakat: On" : "Harakat: Off";

    // Update all currently visible Arabic words
    document.querySelectorAll("[data-arabic]").forEach((element) => {

        const originalWord = element.dataset.arabic;

        element.textContent = getArabicDisplay(originalWord);
    });
};

getElement("#lesson").onchange = startGame;
getElement("#shuf").onclick = startGame;

// START A GAME

function startGame() {
    document.querySelectorAll("[data-mode]").forEach((button) => {
        button.classList.toggle("on", button.dataset.mode === gameMode);
    });

    deck = shuffle(getWordsForLesson());

    cardIndex = 0;
    knownWords = 0;

    wordsToRepeat = [];
    totalWords = deck.length;
    roundNumber = 1;

    if (gameMode === "flash") {
        showFlashcard();
    } else if (gameMode === "match") {
        showMatchGame();
    } else {
        showQuiz();
    }
}

// FLASHCARDS

function showFlashcard() {

    // Check if the current round is finished
    if (cardIndex >= deck.length) {

        // If there are words to repeat, start another round
        if (wordsToRepeat.length > 0) {

            deck = shuffle(wordsToRepeat);

            wordsToRepeat = [];

            cardIndex = 0;

            roundNumber++;

            showFlashcard();

            return;
        }

        // All words have been learned
        getElement("#app").innerHTML = `
            <div class="qbox">
                <div class="en">Congratulations!</div>

                <p>You learned all ${totalWords} words!</p>

                <p>Total rounds: ${roundNumber}</p>

                <button id="play-again">Play again</button>
            </div>
        `;

        getElement("#play-again").onclick = startGame;

        return;
    }

    const word = deck[cardIndex];

const arabicSide = `
    <div class="big ar" data-arabic="${word[0]}">
        ${getArabicDisplay(word[0])}
    </div>`;
const englishSide = `<div class="en">${word[1]}</div>`;

    const front = firstSide === "arabic" ? arabicSide : englishSide;
    const back = firstSide === "arabic" ? englishSide : arabicSide;

    getElement("#app").innerHTML = `
        <div class="row centered">
            <button id="change-direction">
                ${firstSide === "arabic" ? "Arabic → English" : "English → Arabic"} ⇄
            </button>
        </div>

        <div class="stat">
            Round ${roundNumber} · Card ${cardIndex + 1} / ${deck.length}
            · Learned ${knownWords} / ${totalWords}
        </div>

        <div id="flip">
            <div class="fc" id="flashcard">
                <div class="face">
                    ${front}
                    <div class="hint">tap to flip</div>
                </div>

                <div class="face back">${back}</div>
            </div>
        </div>

        <div class="row centered">
            <button id="again">Again</button>
            <button id="got-it" class="on">Got it</button>
        </div>
    `;

    getElement("#change-direction").onclick = () => {
        firstSide = firstSide === "arabic" ? "english" : "arabic";
        showFlashcard();
    };

    getElement("#flashcard").onclick = () => {
        getElement("#flashcard").classList.toggle("flipped");
    };

    // Save this word for the next round
    getElement("#again").onclick = () => {

        wordsToRepeat.push(word);

        cardIndex++;

        showFlashcard();
    };

    // This word is learned, so don't repeat it
    getElement("#got-it").onclick = () => {

        knownWords++;

        cardIndex++;

        showFlashcard();
    };
}

// MATCH GAME

function showMatchGame() {
    const selectedWords = deck.slice(0, 6);
    let selectedButton = null;
    let pairsLeft = selectedWords.length;
    let numberOfTries = 0;

    const tiles = shuffle([
        ...selectedWords.map((word) => ({
            key: word[0],
            text: word[0],
            isArabic: true
        })),
        ...selectedWords.map((word) => ({
            key: word[0],
            text: word[1],
            isArabic: false
        }))
    ]);


getElement("#app").innerHTML = `
    <div class="stat" id="match-status">
        Match each Arabic word with its meaning
    </div>

    <div class="grid">
        ${tiles.map((tile, index) =>
            `<button
                class="tile${tile.isArabic ? " ar" : ""}"
                data-index="${index}"
                ${tile.isArabic ? `data-arabic="${tile.text}"` : ""}
            >
                ${tile.isArabic ? getArabicDisplay(tile.text) : tile.text}
            </button>`
        ).join("")}
    </div>

    <p><button id="new-round">New round</button></p>`;


    getElement("#new-round").onclick = startGame;

    document.querySelectorAll(".tile").forEach((button) => {
        button.onclick = () => {
            const currentTile = tiles[Number(button.dataset.index)];

            if (selectedButton === null) {
                selectedButton = button;
                button.classList.add("selected");
                return;
            }

            if (selectedButton === button) {
                button.classList.remove("selected");
                selectedButton = null;
                return;
            }

            const firstTile = tiles[Number(selectedButton.dataset.index)];
            numberOfTries++;

            const isMatch =
                firstTile.key === currentTile.key &&
                firstTile.isArabic !== currentTile.isArabic;

            if (isMatch) {
                selectedButton.classList.remove("selected");
                selectedButton.classList.add("done");
                button.classList.add("done");
                selectedButton = null;
                pairsLeft--;

                if (pairsLeft === 0) {
                    getElement("#match-status").textContent =
                        `Cleared in ${numberOfTries} tries!`;
                }
            } else {
                button.classList.add("wrong");
                const firstButton = selectedButton;
                setTimeout(() => {
                    button.classList.remove("wrong");
                    firstButton.classList.remove("selected");
                }, 450);
                selectedButton = null;
            }
        };
    });
}

// QUIZ

function showQuiz() {
    const questionCount = Math.min(deck.length, 15);

    if (cardIndex >= questionCount) {
        getElement("#app").innerHTML = `
            <div class="qbox">
                <div class="en">Score: ${knownWords} / ${questionCount}</div>
                <p><button id="play-again">Play again</button></p>
            </div>`;

        getElement("#play-again").onclick = startGame;
        return;
    }

    const word = deck[cardIndex];
    const otherWords = words.filter((item) => item[1] !== word[1]);
    const answers = shuffle([
        word,
        ...shuffle(otherWords).slice(0, 3)
    ]);

    getElement("#app").innerHTML = `
        <div class="stat">
            Question ${cardIndex + 1} / ${questionCount} · score ${knownWords}
        </div>
        <div class="qbox">
            <div class="big ar" data-arabic="${word[0]}"> ${getArabicDisplay(word[0])} </div>
        </div>
        <div class="options">
            ${answers.map((answer) =>
                `<button data-answer="${answer[1]}">${answer[1]}</button>`
            ).join("")}
        </div>`;

    document.querySelectorAll(".options button").forEach((button) => {
        button.onclick = () => {
            const isCorrect = button.dataset.answer === word[1];

            if (isCorrect) {
                knownWords++;
            }

            button.classList.add(isCorrect ? "good" : "wrong");

            document.querySelectorAll(".options button").forEach((answerButton) => {
                answerButton.disabled = true;

                if (answerButton.dataset.answer === word[1]) {
                    answerButton.classList.add("good");
                }
            });

            setTimeout(() => {
                cardIndex++;
                showQuiz();
            }, 900);
        };
    });
}

startGame();