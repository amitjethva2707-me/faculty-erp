"use client";

import { useState, useEffect, use } from "react";
import toast from "react-hot-toast";
import { ClockIcon, CheckCircle2Icon, AlertCircleIcon, FileTextIcon } from "lucide-react";

export default function StudentQuizPage({ params }: { params: Promise<{ quizId: string }> }) {
  const unwrappedParams = use(params);
  const quizId = unwrappedParams.quizId;

  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState("");
  const [isStarted, setIsStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    let timer: any;
    if (isStarted && timeLeft !== null && timeLeft > 0 && !result) {
      timer = setInterval(() => {
        setTimeLeft((prev) => (prev && prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (timeLeft === 0 && !result && !isSubmitting) {
      handleSubmitQuiz();
    }
    return () => clearInterval(timer);
  }, [isStarted, timeLeft, result, isSubmitting]);

  const fetchQuiz = async () => {
    try {
      const res = await fetch(`/api/student/quiz/${quizId}`);
      const data = await res.json();
      if (res.ok) {
        setQuiz(data.quiz);
      } else {
        toast.error(data.error || "Failed to fetch quiz");
      }
    } catch (error) {
      console.error("Error fetching quiz:", error);
      toast.error("Failed to fetch quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      toast.error("Please enter your name to start");
      return;
    }
    setIsStarted(true);
    setTimeLeft(quiz.duration * 60); // convert minutes to seconds
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleSubmitQuiz = async () => {
    if (isSubmitting || result) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/student/quiz/${quizId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          answers,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Quiz submitted successfully!");
        setResult(data.result);
      } else {
        toast.error(data.error || "Failed to submit quiz");
      }
    } catch (error) {
      console.error("Error submitting quiz:", error);
      toast.error("An error occurred while submitting");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--background)' }}>
        <div style={{ fontSize: '18px', color: 'var(--on-surface-variant)' }}>Loading Quiz...</div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--background)' }}>
        <div className="card" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px' }}>
          <AlertCircleIcon size={48} color="var(--error)" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Quiz Not Found</h2>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: '14px' }}>The quiz link you followed may be invalid or has expired.</p>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--background)', padding: '40px 20px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="card" style={{ width: '100%', maxWidth: '600px', padding: '40px', textAlign: 'center', background: 'var(--surface)', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>
          <div style={{ width: '80px', height: '80px', background: result.status === 'Pass' ? 'var(--success-container)' : 'var(--error-container)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <CheckCircle2Icon size={40} color={result.status === 'Pass' ? 'var(--success)' : 'var(--error)'} />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, margin: '0 0 8px', color: 'var(--on-surface)' }}>Quiz Completed!</h1>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: '16px', margin: '0 0 32px' }}>Thank you, {studentName}. Your responses have been recorded.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', textAlign: 'left' }}>
            <div style={{ background: 'var(--surface-container)', padding: '20px', borderRadius: '12px' }}>
              <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '4px' }}>Score</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--primary)' }}>{result.score} / {result.totalMarks}</div>
            </div>
            <div style={{ background: 'var(--surface-container)', padding: '20px', borderRadius: '12px' }}>
              <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '4px' }}>Percentage</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: result.status === 'Pass' ? 'var(--success)' : 'var(--error)' }}>
                {result.percentage.toFixed(1)}%
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1', background: 'var(--surface-container)', padding: '20px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '15px', fontWeight: 500 }}>Status</div>
              <div style={{ fontSize: '16px', fontWeight: 600, color: result.status === 'Pass' ? 'var(--success)' : 'var(--error)', background: result.status === 'Pass' ? 'var(--success-container)' : 'var(--error-container)', padding: '4px 12px', borderRadius: '20px' }}>
                {result.status}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isStarted) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--background)', padding: '40px 20px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="card" style={{ width: '100%', maxWidth: '500px', background: 'var(--surface)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>
          <div style={{ padding: '32px', textAlign: 'center', borderBottom: '1px solid var(--outline-variant)' }}>
            <div style={{ width: '64px', height: '64px', background: 'var(--primary-container)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <FileTextIcon size={32} color="var(--primary)" />
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px' }}>{quiz.title}</h1>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--surface-container)', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 500 }}>
              <ClockIcon size={14} />
              {quiz.duration} Minutes
            </div>
          </div>
          
          <form onSubmit={handleStart} style={{ padding: '32px' }}>
            {quiz.instructions && (
              <div style={{ marginBottom: '24px', background: 'var(--surface-container-low)', padding: '16px', borderRadius: '8px', fontSize: '14px', color: 'var(--on-surface-variant)' }}>
                <strong>Instructions:</strong> {quiz.instructions}
              </div>
            )}
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>Enter your Full Name to begin*</label>
              <input 
                required 
                value={studentName} 
                onChange={e => setStudentName(e.target.value)} 
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)', fontSize: '15px' }} 
                placeholder="e.g. John Doe" 
              />
            </div>
            
            <button type="submit" style={{ width: '100%', background: 'var(--primary)', color: 'var(--on-primary)', border: 'none', padding: '14px', borderRadius: '8px', fontSize: '16px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}>
              Start Quiz Now
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--background)', paddingBottom: '80px' }}>
      {/* Sticky Header with Timer */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, background: 'var(--surface)', borderBottom: '1px solid var(--outline-variant)', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>{quiz.title}</h1>
          <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)' }}>Candidate: {studentName}</div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: timeLeft && timeLeft < 60 ? 'var(--error-container)' : 'var(--primary-container)', color: timeLeft && timeLeft < 60 ? 'var(--error)' : 'var(--primary)', padding: '8px 16px', borderRadius: '8px', fontWeight: 600, transition: 'all 0.3s' }}>
          <ClockIcon size={18} />
          <span style={{ fontSize: '18px', fontVariantNumeric: 'tabular-nums' }}>
            {timeLeft !== null ? formatTime(timeLeft) : '0:00'}
          </span>
        </div>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {quiz.questions.map((q: any, index: number) => (
            <div key={q._id} className="card" style={{ background: 'var(--surface)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--outline-variant)' }}>
              <div style={{ background: 'var(--surface-container-low)', padding: '16px 24px', borderBottom: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: '15px' }}>Question {index + 1}</span>
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--on-surface-variant)', background: 'var(--surface-container-high)', padding: '4px 10px', borderRadius: '12px' }}>
                  {q.marks} Marks
                </span>
              </div>
              
              <div style={{ padding: '24px' }}>
                <p style={{ fontSize: '16px', lineHeight: '1.6', margin: '0 0 24px', fontWeight: 500 }}>{q.text}</p>
                
                {q.type === 'MCQ' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {q.options.filter((o: string) => o).map((opt: string, i: number) => (
                      <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '8px', border: `1px solid ${answers[q._id] === opt ? 'var(--primary)' : 'var(--outline-variant)'}`, background: answers[q._id] === opt ? 'var(--primary-container)' : 'var(--surface)', cursor: 'pointer', transition: 'all 0.2s' }}>
                        <input 
                          type="radio" 
                          name={`q-${q._id}`} 
                          value={opt} 
                          checked={answers[q._id] === opt} 
                          onChange={(e) => handleAnswerChange(q._id, e.target.value)}
                          style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                        />
                        <span style={{ fontSize: '15px', color: answers[q._id] === opt ? 'var(--primary)' : 'var(--on-surface)' }}>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}
                
                {q.type === 'True/False' && (
                  <div style={{ display: 'flex', gap: '16px' }}>
                    {['True', 'False'].map((opt) => (
                      <label key={opt} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '16px', borderRadius: '8px', border: `1px solid ${answers[q._id] === opt ? 'var(--primary)' : 'var(--outline-variant)'}`, background: answers[q._id] === opt ? 'var(--primary-container)' : 'var(--surface)', cursor: 'pointer', transition: 'all 0.2s' }}>
                        <input 
                          type="radio" 
                          name={`q-${q._id}`} 
                          value={opt} 
                          checked={answers[q._id] === opt} 
                          onChange={(e) => handleAnswerChange(q._id, e.target.value)}
                          style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                        />
                        <span style={{ fontSize: '15px', fontWeight: 500, color: answers[q._id] === opt ? 'var(--primary)' : 'var(--on-surface)' }}>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}
                
                {q.type === 'Short Answer' && (
                  <div>
                    <textarea 
                      rows={4} 
                      value={answers[q._id] || ''} 
                      onChange={(e) => handleAnswerChange(q._id, e.target.value)}
                      placeholder="Type your answer here..."
                      style={{ width: '100%', padding: '16px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)', fontSize: '15px', resize: 'vertical' }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', background: 'var(--surface-container-low)', borderRadius: '12px' }}>
          <div style={{ color: 'var(--on-surface-variant)', fontSize: '14px' }}>
            Answered: {Object.keys(answers).length} of {quiz.questions.length} questions
          </div>
          <button 
            onClick={handleSubmitQuiz} 
            disabled={isSubmitting}
            style={{ background: 'var(--primary)', color: 'var(--on-primary)', border: 'none', padding: '14px 32px', borderRadius: '8px', fontSize: '16px', fontWeight: 600, cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1, transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
          >
            {isSubmitting ? "Submitting..." : "Submit Quiz"}
          </button>
        </div>
      </div>
    </div>
  );
}
