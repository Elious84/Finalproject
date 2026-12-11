import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidatingToken, setIsValidatingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecialChar: false,
  });

  // Extract URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const tokenParam = urlParams.get("token");
    const emailParam = urlParams.get("email");

    if (!tokenParam || !emailParam) {
      setError("Invalid reset link. Please request a new link.");
      setIsValidatingToken(false);
      return;
    }

    setToken(tokenParam);
    setEmail(emailParam);
    validateToken(tokenParam, emailParam);
  }, [location]);

  // Validate token
  const validateToken = async (tokenParam, emailParam) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/validate-reset-token`, {
        token: tokenParam,
        email: emailParam
      });

      if (response.data.success) {
        setTokenValid(true);
      } else {
        setError("This reset link is invalid or has expired.");
        setTokenValid(false);
      }
    } catch (error) {
      console.error("Error validating token:", error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("This reset link is invalid or has expired.");
      }
      setTokenValid(false);
    } finally {
      setIsValidatingToken(false);
    }
  };

  // Check password strength
  useEffect(() => {
    if (password) {
      setPasswordStrength({
        hasMinLength: password.length >= 8,
        hasUppercase: /[A-Z]/.test(password),
        hasLowercase: /[a-z]/.test(password),
        hasNumber: /\d/.test(password),
        hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      });
    }
  }, [password]);

  // Submit new password
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    // Client-side validations
    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      setIsSubmitting(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/api/reset-password`, {
        token: token,
        email: email,
        password: password,
        password_confirmation: passwordConfirmation
      });

      if (response.data.success) {
        setSuccess("Your password has been reset successfully! Redirecting to login page...");

        // Redirect to login page after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (error) {
      console.error("Error during reset:", error);

      if (error.response?.data?.errors) {
        // Display validation errors
        const errors = error.response.data.errors;
        const errorMessages = [];

        Object.keys(errors).forEach(key => {
          errorMessages.push(...errors[key]);
        });

        setError(errorMessages.join(' '));
      } else if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("An error occurred. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Password strength indicator component
  const PasswordStrengthIndicator = () => (
    <div className="mt-2 space-y-1">
      <p className="text-sm font-medium text-gray-700">Your password must contain:</p>
      <ul className="space-y-1">
        <li className={`flex items-center text-xs ${passwordStrength.hasMinLength ? 'text-green-600' : 'text-gray-400'}`}>
          <span className="mr-2">{passwordStrength.hasMinLength ? '✓' : '✗'}</span>
          At least 8 characters
        </li>
        <li className={`flex items-center text-xs ${passwordStrength.hasUppercase ? 'text-green-600' : 'text-gray-400'}`}>
          <span className="mr-2">{passwordStrength.hasUppercase ? '✓' : '✗'}</span>
          An uppercase letter
        </li>
        <li className={`flex items-center text-xs ${passwordStrength.hasLowercase ? 'text-green-600' : 'text-gray-400'}`}>
          <span className="mr-2">{passwordStrength.hasLowercase ? '✓' : '✗'}</span>
          A lowercase letter
        </li>
        <li className={`flex items-center text-xs ${passwordStrength.hasNumber ? 'text-green-600' : 'text-gray-400'}`}>
          <span className="mr-2">{passwordStrength.hasNumber ? '✓' : '✗'}</span>
          A number
        </li>
        <li className={`flex items-center text-xs ${passwordStrength.hasSpecialChar ? 'text-green-600' : 'text-gray-400'}`}>
          <span className="mr-2">{passwordStrength.hasSpecialChar ? '✓' : '✗'}</span>
          A special character (!@#$%^&*...)
        </li>
      </ul>
    </div>
  );

  if (isValidatingToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#589cd4] mx-auto mb-4"></div>
            <p className="text-gray-700">Validating reset link...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Invalid Link</h1>
          </div>

          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-4 text-center">
            <p>{error}</p>
          </div>

          <div className="text-center space-y-4">
            <Link
              to="/login"
              className="inline-block bg-[#589cd4] hover:bg-[#4a8bbd] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
            >
              Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white py-8">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reset Your Password</h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg mb-4 text-sm">
            {success}
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-[#589cd4]/10 border border-[#589cd4]/30 p-4 rounded-lg mb-4">
              <p className="text-sm text-gray-700">
                <strong>Email :</strong> {email}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                You are about to create a new password for this account.
              </p>
            </div>

            {/* New password */}
            <div className="relative">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#589cd4] focus:border-[#589cd4] pr-12"
                placeholder="New password..."
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
                disabled={isSubmitting}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>

            {password && <PasswordStrengthIndicator />}

            {/* Password confirmation */}
            <div className="relative">
              <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                id="password_confirmation"
                type={showPasswordConfirmation ? "text" : "password"}
                value={passwordConfirmation}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#589cd4] focus:border-[#589cd4] pr-12"
                placeholder="Confirm new password..."
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
                disabled={isSubmitting}
              >
                {showPasswordConfirmation ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>

            {/* Password match indicator */}
            {passwordConfirmation && (
              <div className={`text-xs flex items-center ${password === passwordConfirmation ? 'text-green-600' : 'text-red-600'}`}>
                <span className="mr-1">{password === passwordConfirmation ? '✓' : '✗'}</span>
                {password === passwordConfirmation ? 'Passwords match' : 'Passwords do not match'}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#589cd4] hover:bg-[#4a8bbd] text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting || password !== passwordConfirmation || password.length < 8}
            >
              {isSubmitting ? "Resetting..." : "Reset Password"}
            </button>

            <div className="text-center">
              <Link
                to="/login"
                className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
                disabled={isSubmitting}
              >
                Back to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;