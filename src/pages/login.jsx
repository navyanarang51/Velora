import { useState } from "react";
import { mount } from "../shared/mount.js";

function LoginPage() {
    const [mode, setMode] = useState("login");
    const [visible, setVisible] = useState({ loginPassword: false, signupPassword: false });
    const [loginMessage, setLoginMessage] = useState("");
    const [signupMessage, setSignupMessage] = useState("");

    const showSignup = () => setMode("signup");
    const showLogin = () => setMode("login");
    const togglePassword = id => setVisible(current => ({ ...current, [id]: !current[id] }));

    function submitLogin(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const email = form.querySelector("#loginEmail").value.trim();
        const password = form.querySelector("#loginPassword").value;

        if (!email.includes("@")) {
            setLoginMessage("Please enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            setLoginMessage("Password must contain at least 8 characters.");
            return;
        }

        localStorage.setItem("veloraLoggedIn", "true");
        setLoginMessage("Login successful. Welcome back ✦");

        setTimeout(() => {
            const redirectPage = localStorage.getItem("redirectAfterLogin");

            if (redirectPage) {
                localStorage.removeItem("redirectAfterLogin");
                window.location.href = redirectPage;
            } else {
                window.location.href = "index.html";
            }
        }, 1000);
    }

    function submitSignup(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const name = form.querySelector("#name").value.trim();
        const email = form.querySelector("#signupEmail").value.trim();
        const password = form.querySelector("#signupPassword").value;
        const confirm = form.querySelector("#confirmPassword").value;

        if (name.length < 2) {
            setSignupMessage("Please enter your full name.");
            return;
        }

        if (!email.includes("@") || !email.includes(".")) {
            setSignupMessage("Please enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            setSignupMessage("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirm) {
            setSignupMessage("Passwords do not match.");
            return;
        }

        localStorage.setItem("veloraLoggedIn", "true");
        setSignupMessage("Account created successfully. Welcome to Velora ✦");

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1000);
    }

    return (
        <>
            <div className="auth-page">
                <div className="auth-image">
                    <img src="images/campaign.jpg" alt="Velora Fashion" />
                    <div className="image-overlay" />
                    <a href="index.html" className="image-logo">
                        velora
                        <span>.</span>
                    </a>
                    <div className="image-content">
                        <p>VELORA · 2026</p>
                        <h2>
                            Dress like
                            <br />
                            {"you "}
                            <em>mean it.</em>
                        </h2>
                    </div>
                </div>
                <div className="auth-section">
                    <a href="index.html" className="logo">
                        velora
                        <span>.</span>
                    </a>
                    <div className="auth-box">
                        <div className="tabs">
                            <button id="loginTab" className={mode === "login" ? "tab active" : "tab"} onClick={showLogin}>LOGIN</button>
                            {" "}
                            <button id="signupTab" className={mode === "signup" ? "tab active" : "tab"} onClick={showSignup}>CREATE ACCOUNT</button>
                        </div>
                        <div id="loginForm" className={mode === "login" ? "" : "hidden"}>
                            <p className="label">WELCOME BACK</p>
                            <h1>
                                Good to see
                                <br />
                                {"you "}
                                <em>again.</em>
                            </h1>
                            <p className="intro">Sign in to continue shopping with Velora.</p>
                            <form onSubmit={submitLogin}>
                                <label>Email address</label>
                                {" "}
                                <input type="email" id="loginEmail" placeholder="you@example.com" required />
                                {" "}
                                <label>Password</label>
                                <div className="password-wrap">
                                    <input id="loginPassword" placeholder="Enter your password" required type={visible.loginPassword ? "text" : "password"} />
                                    {" "}
                                    <button type="button" className="show-password" onClick={() => togglePassword("loginPassword")}>{visible.loginPassword ? "HIDE" : "SHOW"}</button>
                                </div>
                                <div className="form-row">
                                    <label className="remember">
                                        <input type="checkbox" />
                                        {" "}
                                        <span>Remember me</span>
                                    </label>
                                    {" "}
                                    <a href="#" className="forgot">Forgot password?</a>
                                </div>
                                <button type="submit" className="submit-btn">
                                    {"LOGIN "}
                                    <span>↗</span>
                                </button>
                                <p className="message" id="loginMessage">{loginMessage}</p>
                            </form>
                            <p className="switch-text">
                                {"New to Velora? "}
                                <button id="switchSignup" onClick={showSignup}>Create an account</button>
                            </p>
                        </div>
                        <div id="signupForm" className={mode === "signup" ? "" : "hidden"}>
                            <p className="label">JOIN VELORA</p>
                            <h1>
                                Your wardrobe
                                <br />
                                {"starts "}
                                <em>here.</em>
                            </h1>
                            <p className="intro">Create your Velora account and make every outfit count.</p>
                            <form onSubmit={submitSignup}>
                                <label>Full name</label>
                                {" "}
                                <input type="text" id="name" placeholder="Your name" required />
                                {" "}
                                <label>Email address</label>
                                {" "}
                                <input type="email" id="signupEmail" placeholder="you@example.com" required />
                                {" "}
                                <label>Password</label>
                                <div className="password-wrap">
                                    <input id="signupPassword" placeholder="Create a password" minLength="8" required type={visible.signupPassword ? "text" : "password"} />
                                    {" "}
                                    <button type="button" className="show-password" onClick={() => togglePassword("signupPassword")}>{visible.signupPassword ? "HIDE" : "SHOW"}</button>
                                </div>
                                <label>Confirm password</label>
                                {" "}
                                <input type="password" id="confirmPassword" placeholder="Confirm your password" minLength="8" required />
                                {" "}
                                <label className="terms">
                                    <input type="checkbox" required />
                                    {" "}
                                    <span>{"I agree to the Velora terms & privacy policy."}</span>
                                </label>
                                {" "}
                                <button type="submit" className="submit-btn">
                                    {"CREATE ACCOUNT "}
                                    <span>↗</span>
                                </button>
                                <p className="message" id="signupMessage">{signupMessage}</p>
                            </form>
                            <p className="switch-text">
                                {"Already have an account? "}
                                <button id="switchLogin" onClick={showLogin}>Login</button>
                            </p>
                        </div>
                    </div>
                    <p className="copyright">© 2026 VELORA · ALL RIGHTS RESERVED</p>
                </div>
            </div>
        </>
    );
}

mount(<LoginPage />);
