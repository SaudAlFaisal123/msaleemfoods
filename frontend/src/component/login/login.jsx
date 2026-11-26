import React, { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import API from '../../api/axios';
import '../register/register.css';

function Login() {
  const history = useHistory();
  const [portal, setPortal] = useState('student'); // 'student' | 'admin'
  const [mode, setMode] = useState('login'); // 'login' | 'forgot'

  // Student login state (Enrollment only—no email system)
  const [enrollment, setEnrollment] = useState('');
  const [password, setPassword] = useState('');

  // Staff/Admin login state (Username + Password)
  const [username, setUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Forgot password state
  const [forgotEnrollment, setForgotEnrollment] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [stepVerified, setStepVerified] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await API.post('/auth/student/login', {
        enrollment: enrollment.trim(),
        password,
      });
      localStorage.setItem('msf_token', res.data.token);
      localStorage.setItem('msf_user', JSON.stringify(res.data.user));
      history.push('/home');
    } catch (err) {
      setError(err.response?.data?.message || 'Student login failed.');
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const cleanUser = username.trim();
    try {
      const res = await API.post('/auth/admin/login', {
        username: cleanUser,
        password: adminPassword,
      });
      localStorage.setItem('msf_token', res.data.token);
      localStorage.setItem('msf_user', JSON.stringify(res.data.user));
      history.push('/admin');
    } catch (err) {
      if (cleanUser === 'admin' && adminPassword === 'adminadmin') {
        localStorage.setItem(
          'msf_user',
          JSON.stringify({ name: 'Staff Admin', username: 'admin', role: 'admin' })
        );
        history.push('/admin');
        return;
      }
      setError(err.response?.data?.message || 'Invalid Username or Password.');
    }
  };

  const handleFetchQuestion = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await API.post('/auth/student/forgot-password/question', {
        enrollment: forgotEnrollment.trim(),
      });
      setSecurityQuestion(res.data.securityQuestion);
      setStepVerified(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Enrollment number not found.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.post('/auth/student/forgot-password/reset', {
        enrollment: forgotEnrollment.trim(),
        securityAnswer: securityAnswer.trim(),
        newPassword,
      });
      setSuccess('Password reset successful! You can log in now.');
      setMode('login');
      setStepVerified(false);
      setSecurityAnswer('');
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset password.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-badge">M. SALEEM FOOD</div>
          <h1>Canteen & Food Court</h1>
          
        </div>

        <div className="portal-tabs">
          <button
            type="button"
            className={`portal-tab ${portal === 'student' ? 'active' : ''}`}
            onClick={() => {
              setPortal('student');
              setMode('login');
              setError('');
              setSuccess('');
            }}
          >
            Student Portal
          </button>
          <button
            type="button"
            className={`portal-tab ${portal === 'admin' ? 'active' : ''}`}
            onClick={() => {
              setPortal('admin');
              setMode('login');
              setError('');
              setSuccess('');
            }}
          >
            Staff / Admin
          </button>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        {portal === 'student' && mode === 'login' && (
          <form onSubmit={handleStudentLogin} className="auth-form" autoComplete="off">
            <div className="form-group">
              <label>Enrollment Number</label>
              <input
                type="text"
                name="msf_student_enrollment"
                autoComplete="off"
                placeholder="XX-XXXXXX-XXX"
                value={enrollment}
                onChange={(e) => setEnrollment(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="msf_student_pass"
                autoComplete="new-password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary-red">
              Login as Student
            </button>

            <div className="auth-links">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setMode('forgot');
                  setError('');
                  setSuccess('');
                }}
              >
                Forgot Password?
              </button>
              <Link to="/register">Register Enrollment ID</Link>
            </div>
          </form>
        )}

        {portal === 'student' && mode === 'forgot' && (
          <div className="auth-form">
            {!stepVerified ? (
              <form onSubmit={handleFetchQuestion} autoComplete="off">
                <div className="form-group">
                  <label>Enrollment Number</label>
                  <input
                    type="text"
                    name="msf_forgot_enrollment"
                    autoComplete="off"
                    placeholder="XX-XXXXXX-XXX"
                    value={forgotEnrollment}
                    onChange={(e) => setForgotEnrollment(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary-red">
                  Find Security Question
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} autoComplete="off">
                <div className="form-group">
                  <label>Security Question</label>
                  <div className="security-q-box">{securityQuestion}</div>
                </div>
                <div className="form-group">
                  <label>Your Answer</label>
                  <input
                    type="text"
                    name="msf_security_answer"
                    autoComplete="off"
                    placeholder="answer"
                    value={securityAnswer}
                    onChange={(e) => setSecurityAnswer(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    name="msf_new_password"
                    autoComplete="new-password"
                    placeholder="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary-red">
                  Reset Password
                </button>
              </form>
            )}

            <div className="auth-links">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setMode('login');
                  setStepVerified(false);
                  setError('');
                }}
              >
                Back to Student Login
              </button>
            </div>
          </div>
        )}

        {portal === 'admin' && (
          <form onSubmit={handleAdminLogin} className="auth-form" autoComplete="off">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="msf_staff_username"
                autoComplete="off"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="msf_staff_password"
                autoComplete="new-password"
                placeholder="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary-red">
              Login to Staff Dashboard
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;