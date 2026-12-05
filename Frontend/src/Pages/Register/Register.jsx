import { useState } from "react";
import { Link } from "react-router-dom";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { mergeGuestCartIntoServerCart } from "../../utils/guestCart.js";
import "./Register.css";

function Register() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 1000);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (formData.password.length < 12) {
      showToast("Password must be at least 12 characters long", "error");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }

    // send registration data to backend
    (async () => {
      try {
        const res = await fetch("http://localhost:3000/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            password: formData.password,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          showToast(data.error || "Registration failed", "error");
          return;
        }

        const { mergedCount, failedCount } =
          await mergeGuestCartIntoServerCart();

        if (mergedCount > 0 && failedCount === 0) {
          showToast(
            `Account created. ${mergedCount} guest item(s) were moved to your cart.`,
            "success",
          );
        } else if (mergedCount > 0 && failedCount > 0) {
          showToast(
            `Account created. ${mergedCount} guest item(s) were moved to your cart. ${failedCount} item(s) could not be moved and remain local.`,
            "success",
          );
        } else {
          showToast("Account created. You are now logged in.", "success");
        }

        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      } catch (err) {
        console.error("Registration error:", err);
        showToast("Registration failed", "error");
      }
    })();
  };

  return (
    <div className="register-page">
      {toast && (
        <div
          className={`auth-toast ${toast.type}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
      <form className="register-form" onSubmit={handleSubmit}>
        <h2>Create Account</h2>

        <input
          type="text"
          name="firstName"
          placeholder="First Name"
          value={formData.firstName}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="lastName"
          placeholder="Last Name"
          value={formData.lastName}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <div className="password-field">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            minLength={12}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <BsEyeSlash aria-hidden="true" />
            ) : (
              <BsEye aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="password-field">
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            minLength={12}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
            aria-pressed={showConfirmPassword}
          >
            {showConfirmPassword ? (
              <BsEyeSlash aria-hidden="true" />
            ) : (
              <BsEye aria-hidden="true" />
            )}
          </button>
        </div>

        <p className="register-login-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <button type="submit" className="auth-submit">
          Register
        </button>
      </form>
    </div>
  );
}

export default Register;
