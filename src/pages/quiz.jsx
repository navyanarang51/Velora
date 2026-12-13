import { useState } from "react";
import { mount } from "../shared/mount.js";
import { OptionCard, RecommendedProduct } from "../components/quizCards.jsx";
import { palettes, questions, styleProfiles } from "../data/quizData.js";
import { getBudgetLabel, getDominantStyle, getRecommendations } from "../data/quizScoring.js";

function buildReport(answers) {
    const selected = answers.map((answerIndex, questionIndex) => questions[questionIndex].options[answerIndex]);
    const style = getDominantStyle(selected);
    const profile = styleProfiles[style];
    const palette = palettes[selected[1].palette] || palettes.earth;
    const mood = selected[4];
    const occasion = selected[5];
    const budget = selected[6].budget;
    const priority = selected[9];

    return {
        style,
        profile,
        palette,
        mood,
        recommendation: getRecommendations(style, selected, budget, occasion.occasion),
        formulaDescription: `${profile.formulaDescription} Your priority: ${priority.title.toLowerCase()}.`,
        budgetLabel: getBudgetLabel(budget),
        shoppingDescription: `Your preferred price range is ${budget === Infinity ? "flexible" : `up to ₹${budget.toLocaleString("en-IN")} per item`}. Your main occasion is ${occasion.title.toLowerCase()}.`
    };
}

const emptyAnswers = () => Array(questions.length).fill(null);

function QuizPage() {
    const [section, setSection] = useState("intro");
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState(emptyAnswers);
    const [validation, setValidation] = useState("");
    const [report, setReport] = useState(null);
    // Counts question renders so option cards are rebuilt each time; 0 = quiz not started.
    const [renderId, setRenderId] = useState(0);

    const question = renderId ? questions[current] : null;
    const chosen = answers[current];
    const progress = Math.round(((current + 1) / questions.length) * 100);

    function showSection(name) {
        setSection(name);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function showQuestion(index) {
        setCurrent(index);
        setValidation("");
        setRenderId(value => value + 1);
    }

    function startQuiz() {
        setAnswers(emptyAnswers());
        showSection("quiz");
        showQuestion(0);
    }

    function selectOption(optionIndex) {
        setAnswers(answers.map((answer, index) => index === current ? optionIndex : answer));
        showQuestion(current);
    }

    function nextQuestion() {
        if (chosen === null) {
            setValidation("Choose an option to continue.");
            return;
        }

        if (current < questions.length - 1) {
            showQuestion(current + 1);
            return;
        }

        setReport({ ...buildReport(answers), id: renderId });
        showSection("result");
    }

    function previousQuestion() {
        if (current > 0) showQuestion(current - 1);
    }

    return (
        <>
            <header className="quiz-header">
                <a className="logo" href="index.html">
                    velora
                    <span>.</span>
                </a>
                {" "}
                <a className="back-home" href="index.html">← Back to Home</a>
                {" "}
                <span className="header-label">YOUR PERSONAL STYLE GUIDE</span>
            </header>
            <main className="studio">
                <section id="intro" className={section === "intro" ? "intro" : "intro hidden"}>
                    <p className="eyebrow">THE VELORA STYLE STUDIO</p>
                    <h1>
                        Discover the style
                        <br />
                        {"that feels "}
                        <em>like you.</em>
                    </h1>
                    <p className="intro-text">
                        Your taste. Your mood. Your wardrobe. Answer a few questions and discover your personal style edit.
                    </p>
                    <div className="style-tags">
                        <span>Soft Girl</span>
                        {" "}
                        <span>Old Money</span>
                        {" "}
                        <span>Minimal Chic</span>
                        {" "}
                        <span>Coquette</span>
                        {" "}
                        <span>Streetwear</span>
                        {" "}
                        <span>Romantic</span>
                        {" "}
                        <span>Edgy</span>
                    </div>
                    <button className="primary-btn" id="start-btn" type="button" onClick={startQuiz}>
                        {"Discover My Style "}
                        <span>↗</span>
                    </button>
                    <p className="small-note">10 QUESTIONS · A PERSONALIZED STYLE REPORT</p>
                </section>
                <section id="quiz-panel" className={section === "quiz" ? "quiz-panel" : "quiz-panel hidden"}>
                    <div className="quiz-topline">
                        <span id="question-counter">{question ? `QUESTION ${String(current + 1).padStart(2, "0")} / ${questions.length}` : "QUESTION 01 / 10"}</span>
                        {" "}
                        <span id="progress-percent">{question ? `${progress}%` : "10%"}</span>
                    </div>
                    <div className="progress-track">
                        <div className="progress-fill" id="progress-fill" style={question ? { width: `${progress}%` } : undefined} />
                    </div>
                    <p className="eyebrow" id="question-category">{question ? question.category : "YOUR AESTHETIC"}</p>
                    <h2 id="question-title">{question ? question.title : "What feels most like you?"}</h2>
                    <p className="question-description" id="question-description">{question ? question.description : "Choose what you would naturally reach for."}</p>
                    <div className="options-grid" id="options-grid">
                            {question && question.options.map((option, optionIndex) => (
                                <OptionCard
                                    key={`${renderId}-${optionIndex}`}
                                    option={option}
                                    selected={chosen === optionIndex}
                                    onSelect={() => selectOption(optionIndex)}
                                />
                            ))}
                        </div>
                    <p className="validation-message" id="validation-message" aria-live="polite">{validation}</p>
                    <div className="quiz-actions">
                        <button className="secondary-btn" id="back-btn" type="button" disabled={question ? current === 0 : false} onClick={previousQuestion}>
                            ← Back
                        </button>
                        {" "}
                        <button className="primary-btn next-btn" id="next-btn" type="button" disabled={chosen === null} onClick={nextQuestion}>{!question ? "Next Question →" : current === questions.length - 1 ? "Reveal My Style ↗" : "Next Question →"}</button>
                    </div>
                </section>
                <section id="result-panel" className={section === "result" ? "result-panel" : "result-panel hidden"}>
                    <p className="eyebrow">YOUR PERSONAL STYLE REPORT</p>
                    <p className="result-kicker">YOUR STYLE IDENTITY IS</p>
                    <h1 id="result-title">{report ? `The ${report.style} Edit` : "The Soft Romantic"}</h1>
                    <p className="result-description" id="result-description">{report?.profile.description}</p>
                    <div className="report-grid">
                        <article className="report-card">
                            <span className="report-label">YOUR CURRENT MOOD</span>
                            <h3 id="result-mood">{report ? report.mood.mood : "Soft & Dreamy"}</h3>
                            <p id="mood-description">{report?.mood.moodDesc}</p>
                        </article>
                        <article className="report-card">
                            <span className="report-label">YOUR COLOUR STORY</span>
                            <h3 id="result-colours">{report ? report.palette.name : "Cream & Blush"}</h3>
                            <div className="colour-swatches" id="colour-swatches">
                                    {report?.palette.colours.map(colour => (
                                        <span key={colour} className="swatch" style={{ backgroundColor: colour }} aria-label={colour} />
                                    ))}
                                </div>
                            <p id="colour-description">{report?.palette.description}</p>
                        </article>
                        <article className="report-card">
                            <span className="report-label">YOUR STYLE FORMULA</span>
                            <h3 id="result-formula">{report ? report.profile.formula : "Soft layers, delicate details"}</h3>
                            <p id="formula-description">{report?.formulaDescription}</p>
                        </article>
                        <article className="report-card">
                            <span className="report-label">YOUR SHOPPING PROFILE</span>
                            <h3 id="result-budget">{report ? report.budgetLabel : "Considered Luxury"}</h3>
                            <p id="shopping-description">{report?.shoppingDescription}</p>
                        </article>
                    </div>
                    <section className="recommendations">
                        <div className="recommendation-heading">
                            <div>
                                <p className="eyebrow">CURATED FOR YOU</p>
                                <h2>Your Style Edit</h2>
                                <p id="collection-description">{report?.recommendation.note}</p>
                            </div>
                            <span className="edit-number">VELORA / EDIT 001</span>
                        </div>
                        <div className="product-grid" id="product-grid">
                            {report?.recommendation.items.map(product => (
                                <RecommendedProduct key={`${report.id}-${product.name}`} product={product} />
                            ))}
                        </div>
                    </section>
                    <div className="result-actions">
                        <a href="index.html#shop" className="primary-btn" id="shop-btn">
                            {" "}
                            Explore the Collection ↗
                            {" "}
                        </a>
                        {" "}
                        <button className="secondary-btn" id="retake-btn" type="button" onClick={startQuiz}>
                            ↻ Retake Quiz
                        </button>
                    </div>
                    <p className="small-note result-note">
                        Your style is yours to define. This is a guide, not a set of rules.
                    </p>
                </section>
            </main>
            <footer className="quiz-footer">
                <a className="logo" href="index.html">
                    velora
                    <span>.</span>
                </a>
                <p>MORE THAN FASHION — IT'S YOUR STYLE.</p>
                <span>STYLE STUDIO © 2026</span>
            </footer>
        </>
    );
}

mount(<QuizPage />);
