import React, { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import API from '../../api/axios';
import './register.css';

const ENROLLMENT_REGEX = /^\d{2}-\d{6}-\d{3}$/;

const SECURITY_QUESTIONS = [
  'What is your favorite food at M. Saleem Food?',
  'What is your nickname or childhood pet name?',
  'What is your mother’s maiden name?',
  'What is your favorite teacher’s name?',
];

function Register() {
  const history = useHistory();
  const [name, setName] = useState('');
  const [enrollment, setEnrollment] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedEnrollment = enrollment.trim();
    if (!ENROLLMENT_REGEX.test(trimmedEnrollment)) {
      setError('Enrollment number must follow XX-XXXXXX-XXX format (e.g. 02-131222-045).');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!securityAnswer.trim()) {
      setError('Please enter an answer for your security question.');
      return;
    }

    try {
      await API.post('/auth/student/register', {
        name: name.trim(),
        enrollment: trimmedEnrollment,
        password,
        securityQuestion,
        securityAnswer: securityAnswer.trim(),
      });
      setSuccess('Student registration successful! Redirecting to login...');
      setTimeout(() => history.push('/login'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-badge">M. SALEEM FOOD</div>
          <h1>Student Registration</h1>
          <p>Create your Canteen Profile & Enrollment ID</p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Enrollment Number (XX-XXXXXX-XXX)</label>
            <input
              type="text"
              placeholder="e.g. 02-131222-045"
              value={enrollment}
              onChange={(e) => setEnrollment(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Security Question (for Forgot Password)</label>
            <select
              value={securityQuestion}
              onChange={(e) => setSecurityQuestion(e.target.value)}
            >
              {SECURITY_QUESTIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Security Answer</label>
            <input
              type="text"
              placeholder="Your answer"
              value={securityAnswer}
              onChange={(e) => setSecurityAnswer(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary-red">
            Register Student Account
          </button>

          <div className="auth-links">
            <span>Already registered?</span>
            <Link to="/login">Back to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;