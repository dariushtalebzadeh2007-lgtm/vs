import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/onboarding.css';

export default function Onboarding() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  
  const [step, setStep] = useState(1);
  const [grades, setGrades] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [courses, setCourses] = useState({});
  
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedCourses, setSelectedCourses] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gradesRes, programsRes, coursesRes] = await Promise.all([
          axios.get('/api/onboarding/grades'),
          axios.get('/api/onboarding/programs'),
          axios.get('/api/onboarding/courses')
        ]);
        
        setGrades(gradesRes.data);
        setPrograms(programsRes.data);
        setCourses(coursesRes.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load onboarding data');
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handleCourseToggle = (courseId) => {
    setSelectedCourses(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSubmit = async () => {
    if (!selectedGrade || !selectedProgram || selectedCourses.length === 0) {
      setError('Please complete all steps');
      return;
    }

    try {
      setLoading(true);
      await axios.post('/api/onboarding/complete', {
        userId: user.id,
        gradeId: selectedGrade,
        programId: selectedProgram,
        courseIds: selectedCourses
      });

      // Update user in localStorage
      const updatedUser = { ...user, onboarding_completed: true };
      localStorage.setItem('user', JSON.stringify(updatedUser));

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save onboarding');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="onboarding-container">Loading...</div>;
  }

  return (
    <div className="onboarding-container">
      <div className="onboarding-box">
        <h1>Welcome to Study Planner</h1>
        <p className="step-indicator">Step {step} of 3</p>
        
        {error && <div className="error-message">{error}</div>}

        {/* Step 1: Grade */}
        {step === 1 && (
          <div className="onboarding-step">
            <h2>Select your grade level</h2>
            <div className="options-grid">
              {grades.map(grade => (
                <button
                  key={grade.id}
                  className={`option-btn ${selectedGrade === grade.id ? 'selected' : ''}`}
                  onClick={() => setSelectedGrade(grade.id)}
                >
                  {grade.name}
                </button>
              ))}
            </div>
            <button 
              className="next-btn" 
              onClick={() => setStep(2)}
              disabled={!selectedGrade}
            >
              Next
            </button>
          </div>
        )}

        {/* Step 2: Program */}
        {step === 2 && (
          <div className="onboarding-step">
            <h2>Select your program</h2>
            <div className="options-grid">
              {programs.map(program => (
                <button
                  key={program.id}
                  className={`option-btn ${selectedProgram === program.id ? 'selected' : ''}`}
                  onClick={() => setSelectedProgram(program.id)}
                >
                  {program.name}
                </button>
              ))}
            </div>
            <div className="step-buttons">
              <button className="back-btn" onClick={() => setStep(1)}>Back</button>
              <button 
                className="next-btn" 
                onClick={() => setStep(3)}
                disabled={!selectedProgram}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Courses */}
        {step === 3 && (
          <div className="onboarding-step">
            <h2>Select your courses</h2>
            <p className="courses-hint">Choose at least one course</p>
            <div className="courses-list">
              {Object.entries(courses).map(([category, courseList]) => (
                <div key={category} className="course-category">
                  <h3>{category}</h3>
                  <div className="checkbox-group">
                    {courseList.map(course => (
                      <label key={course.id} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={selectedCourses.includes(course.id)}
                          onChange={() => handleCourseToggle(course.id)}
                        />
                        {course.name}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="step-buttons">
              <button className="back-btn" onClick={() => setStep(2)}>Back</button>
              <button 
                className="complete-btn" 
                onClick={handleSubmit}
                disabled={selectedCourses.length === 0 || loading}
              >
                {loading ? 'Saving...' : 'Complete Setup'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
