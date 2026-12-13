// WORDS WITHOUT HARAKAT (MADE WITH AI)

function removeHarakat(word) {
    // Remove Arabic vowel marks and other diacritical marks from a word.
    return word.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
}

// Create a second copy of the vocabulary for the no-harakat display option.
const wordsWithoutHarakat = words.map(([arabic, english, lesson]) => [
    removeHarakat(arabic),
    english,
    lesson
]);

// Link each original Arabic word to its no-harakat version for quick lookup.
const arabicWithoutHarakat = new Map(
    words.map((word, index) => [
        word[0],
        wordsWithoutHarakat[index][0]
    ])
);


// HARAKAT SETTING

// Read the user's saved harakat preference; the default is to show harakat.
let showHarakat = localStorage.getItem("showHarakat") !== "false";

function getArabicDisplay(arabic) {
    // Return the original word when harakat are enabled.
    if (showHarakat) {
        return arabic;
    }

    // Fall back to removing harakat directly if the word is not in the map.
    return arabicWithoutHarakat.get(arabic) ?? removeHarakat(arabic);
}


// SIMPLE HELPERS

// Shorten document queries by using CSS selectors in one place.
const getElement = (selector) => document.querySelector(selector);

function shuffle(items) {
    // Copy the array before shuffling so the original word order is unchanged.
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));

        // Swap the current item with a randomly selected earlier item.
        [shuffled[index], shuffled[randomIndex]] =
            [shuffled[randomIndex], shuffled[index]];
    }

    return shuffled;
}

function getWordsForLesson() {
    const lessonNumber = Number(getElement("#lesson").value);

    // Lesson 0 represents the complete vocabulary.
    if (lessonNumber === 0) {
        return words;
    }

    // Return only words whose lesson number matches the selected lesson.
    return words.filter((word) => word[2] === lessonNumber);
}


// GAME SETTINGS

// Track the active game mode and the shared flashcard/quiz progress.
let gameMode = "flash";
let deck = [];
let cardIndex = 0;
let knownWords = 0;
let firstSide = "arabic";

// Flashcards use these values to track repeats and the current learning round.
let wordsToRepeat = [];
let totalWords = 0;
let roundNumber = 1;
let isCardFlipped = false;


// LOCAL STORAGE (LOT OF HELP FROM AI)

// Give the flashcard progress entry a stable name in local storage.
const FLASH_SAVE_KEY = "arabicFlashProgress";

function saveFlashProgress() {
    // Match and quiz progress do not need to be saved.
    if (gameMode !== "flash") return;

    // Store enough state to restore the exact card and repeat count.
    const progress = {
        lesson: Number(getElement("#lesson").value),
        deck,
        cardIndex,
        knownWords,
        wordsToRepeat,
        totalWords,
        roundNumber,
        firstSide,
        isCardFlipped
    };

    localStorage.setItem(FLASH_SAVE_KEY, JSON.stringify(progress));
}


function loadFlashProgress() {
    const saved = localStorage.getItem(FLASH_SAVE_KEY);

    // Starting with no saved data is a normal, successful case.
    if (!saved) return false;

    try {
        const progress = JSON.parse(saved);

        // Only resume the same lesson
        if (progress.lesson !== Number(getElement("#lesson").value)) {
            return false;
        }

        // Check that the saved data is valid
        if (
            !Array.isArray(progress.deck) ||
            !Array.isArray(progress.wordsToRepeat) ||
            !Number.isInteger(progress.cardIndex) ||
            progress.cardIndex < 0 ||
            progress.cardIndex > progress.deck.length
        ) {
            return false;
        }

        // Restore saved values into the variables used by the game.
        deck = progress.deck;
        cardIndex = progress.cardIndex;
        knownWords = progress.knownWords;
        wordsToRepeat = progress.wordsToRepeat;
        totalWords = progress.totalWords;
        roundNumber = progress.roundNumber;
        firstSide = progress.firstSide;
        isCardFlipped = progress.isCardFlipped ?? false;

        return true;

    } catch (error) {
        // Invalid JSON or an unexpected saved structure should not break the page.
        console.error("Could not load flashcard progress:", error);
        return false;
    }
}


// PAGE BUTTONS

// Connect each mode button to the game selector.
document.querySelectorAll("[data-mode]").forEach((button) => {
    button.onclick = () => {

        // Save flashcard progress before changing to another game mode.
        saveFlashProgress();

        gameMode = button.dataset.mode;

        startGame();
    };
});


// HARAKAT TOGGLE

// Set the button label to match the preference loaded at startup.
getElement("#harakat-toggle").textContent =
    showHarakat ? "Harakat: On" : "Harakat: Off";

getElement("#harakat-toggle").onclick = () => {

    // Switch the preference and save it for future page visits.
    showHarakat = !showHarakat;

    localStorage.setItem("showHarakat", showHarakat);

    getElement("#harakat-toggle").textContent =
        showHarakat ? "Harakat: On" : "Harakat: Off";

    // Update only currently visible Arabic words without rebuilding the screen.
    document.querySelectorAll("[data-arabic]").forEach((element) => {

        const originalWord = element.dataset.arabic;

        element.textContent = getArabicDisplay(originalWord);
    });
};


// LESSON AND SHUFFLE BUTTONS

getElement("#lesson").onchange = () => {

    // A saved flashcard session belongs to a lesson, so changing lessons starts fresh.
    localStorage.removeItem(FLASH_SAVE_KEY);

    startGame();
};

getElement("#shuf").onclick = () => {

    // Shuffle creates a new flashcard deck and only resets it for flashcard mode.
    startGame(gameMode === "flash");
};


// START A GAME

function startGame(resetFlash = false) {

    // Highlight the mode button that matches the selected game.
    document.querySelectorAll("[data-mode]").forEach((button) => {
        button.classList.toggle("on", button.dataset.mode === gameMode);
    });

    let resumed = false;

    // Flashcards can resume from saved progress unless the user explicitly resets them.
    if (gameMode === "flash" && !resetFlash) {
        resumed = loadFlashProgress();
    }

    // Build a shuffled fresh deck when saved progress is unavailable or reset.
    if (!resumed) {

        if (gameMode === "flash" && resetFlash) {
            localStorage.removeItem(FLASH_SAVE_KEY);
        }

        deck = shuffle(getWordsForLesson());

        cardIndex = 0;
        knownWords = 0;

        wordsToRepeat = [];
        totalWords = deck.length;
        roundNumber = 1;
        isCardFlipped = false;
    }

    // Dispatch to the renderer for the active game mode.
    if (gameMode === "flash") {
        showFlashcard();

    } else if (gameMode === "match") {
        showMatchGame();

    } else {
        showQuiz();
    }
}


// FLASHCARDS (LITTLE HELP FROM AI)

function showFlashcard() {

    // Persist the state before rendering so refreshes do not lose the current card.
    saveFlashProgress();

    // The round is finished after every card in the current deck has been answered.
    if (cardIndex >= deck.length) {

        // Words marked "Again" return in a shuffled repeat round.
        if (wordsToRepeat.length > 0) {

            deck = shuffle(wordsToRepeat);

            wordsToRepeat = [];

            cardIndex = 0;

            roundNumber++;

            isCardFlipped = false;

            showFlashcard();

            return;
        }

        // Remove saved progress once the user completes every word.
        localStorage.removeItem(FLASH_SAVE_KEY);

        getElement("#app").innerHTML = `
            <div class="qbox">
                <div class="en">Congratulations!</div>

                <p>You learned all ${totalWords} words!</p>

                <p>Total rounds: ${roundNumber}</p>

                <button id="play-again">Play again</button>
            </div>
        `;

        getElement("#play-again").onclick = () => startGame(true);

        return;
    }

    const word = deck[cardIndex];

    // Prepare the Arabic and English faces in separate HTML fragments.
    const arabicSide = `
        <div class="big ar" data-arabic="${word[0]}">
            ${getArabicDisplay(word[0])}
        </div>`;

    const englishSide = `<div class="en">${word[1]}</div>`;

    const front = firstSide === "arabic" ? arabicSide : englishSide;
    const back = firstSide === "arabic" ? englishSide : arabicSide;

    // Render the card, progress label, and answer controls.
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
            <div class="fc ${isCardFlipped ? "flipped" : ""}" id="flashcard">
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

    // Reverse the front and back faces and reset the card's flip state.
    getElement("#change-direction").onclick = () => {

        firstSide = firstSide === "arabic" ? "english" : "arabic";

        isCardFlipped = false;

        saveFlashProgress();

        showFlashcard();
    };


    // Toggle the CSS 3D flip class and remember that visual state.
    getElement("#flashcard").onclick = () => {

        isCardFlipped = !isCardFlipped;

        getElement("#flashcard").classList.toggle("flipped");

        saveFlashProgress();
    };


    // Mark the current word for another round.
    getElement("#again").onclick = () => {

        wordsToRepeat.push(word);

        cardIndex++;

        isCardFlipped = false;

        showFlashcard();
    };


    // Count the current word as learned and advance to the next card.
    getElement("#got-it").onclick = () => {

        knownWords++;

        cardIndex++;

        isCardFlipped = false;

        showFlashcard();
    };
}


// MATCH GAME (MOSTLY AI-GENERATED)

function showMatchGame() {

    // Use up to six words for a compact matching board.
    const selectedWords = deck.slice(0, 6);

    // The match game tracks one selected tile and the remaining pair count.
    let selectedButton = null;
    let pairsLeft = selectedWords.length;
    let numberOfTries = 0;

    // Build separate Arabic and English tiles with the same key for each word.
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

        <p><button id="new-round">New round</button></p>
    `;


    getElement("#new-round").onclick = startGame;

    // Attach matching behavior to every tile in the board.
    document.querySelectorAll(".tile").forEach((button) => {

        button.onclick = () => {

            const currentTile = tiles[Number(button.dataset.index)];

            // The first click selects a tile.
            if (selectedButton === null) {

                selectedButton = button;

                button.classList.add("selected");

                return;
            }

            // Clicking the selected tile again cancels the selection.
            if (selectedButton === button) {

                button.classList.remove("selected");

                selectedButton = null;

                return;
            }

            const firstTile = tiles[Number(selectedButton.dataset.index)];

            numberOfTries++;

            // A match needs the same word key and one Arabic plus one English tile.
            const isMatch =
                firstTile.key === currentTile.key &&
                firstTile.isArabic !== currentTile.isArabic;

            if (isMatch) {

                // Mark matched tiles as completed and reduce the number of pairs left.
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

                // Briefly mark mismatched tiles before clearing their selected state.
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


// QUIZ (MOSTLY AI-GENERATED)

function showQuiz() {

    // Limit the quiz to 15 questions even when the lesson contains more words.
    const questionCount = Math.min(deck.length, 15);

    // Display the final score after all questions have been answered.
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

    // Exclude the correct meaning before creating distractor answers.
    const otherWords = words.filter((item) => item[1] !== word[1]);

    // Combine the correct answer with three shuffled incorrect answers.
    const answers = shuffle([
        word,
        ...shuffle(otherWords).slice(0, 3)
    ]);

    getElement("#app").innerHTML = `
        <div class="stat">
            Question ${cardIndex + 1} / ${questionCount} · score ${knownWords}
        </div>

        <div class="qbox">
            <div class="big ar" data-arabic="${word[0]}">
                ${getArabicDisplay(word[0])}
            </div>
        </div>

        <div class="options">
            ${answers.map((answer) =>
                `<button data-answer="${answer[1]}">${answer[1]}</button>`
            ).join("")}
        </div>`;


    document.querySelectorAll(".options button").forEach((button) => {

        button.onclick = () => {

            const isCorrect = button.dataset.answer === word[1];

            // Increase the score only when the selected answer is correct.
            if (isCorrect) {
                knownWords++;
            }

            // Visually mark the selected answer and disable all answer buttons.
            button.classList.add(isCorrect ? "good" : "wrong");

            document.querySelectorAll(".options button").forEach((answerButton) => {

                answerButton.disabled = true;

                if (answerButton.dataset.answer === word[1]) {
                    answerButton.classList.add("good");
                }
            });

            // Wait briefly so the result is visible before moving to the next question.
            setTimeout(() => {

                cardIndex++;

                showQuiz();

            }, 900);
        };
    });
}


// START THE GAME

startGame();
