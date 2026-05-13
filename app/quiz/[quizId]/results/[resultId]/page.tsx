"use client";

import { useState, useEffect, use } from "react";
import toast from "react-hot-toast";
import Sidebar from "@/app/components/Sidebar";
import TopBar from "@/app/components/TopBar";
import { ArrowLeftIcon, CheckCircle2Icon, XCircleIcon, AlertCircleIcon, AwardIcon } from "lucide-react";
import Link from "next/link";

export default function QuizResultDetailPage({ params }: { params: Promise<{ quizId: string, resultId: string }> }) {
  const unwrappedParams = use(params);
  const { quizId, resultId } = unwrappedParams;

  const [quiz, setQuiz] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetailedResult();
  }, [quizId, resultId]);

  const fetchDetailedResult = async () => {
    try {
      const res = await fetch(`/api/quizzes/${quizId}/results/${resultId}`);
      const data = await res.json();
      if (res.ok) {
        setQuiz(data.quiz);
        setResult(data.result);
      } else {
        toast.error(data.error || "Failed to fetch detailed result");
      }
    } catch (error) {
      console.error("Error fetching detailed result:", error);
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="portal-layout">
        <Sidebar />
        <div className="portal-main">
          <TopBar title="Result Detail" subtitle="Loading..." />
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
            <div style={{ color: 'var(--on-surface-variant)' }}>Loading detailed result...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz || !result) {
    return (
      <div className="portal-layout">
        <Sidebar />
        <div className="portal-main">
          <TopBar title="Result Detail" subtitle="Not Found" />
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <h2>Result not found</h2>
            <Link href={`/quiz/${quizId}/results`} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Back to Results</Link>
          </div>
        </div>
      </div>
    );
  }

  const correctCount = result.responses.filter((r: any) => r.isCorrect).length;
  const wrongCount = result.responses.length - correctCount;

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar title="Result Detail" subtitle={`Submission by ${result.studentName || 'Unknown'}`} />
        
        <div className="portal-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link href={`/quiz/${quizId}/results`} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--on-surface-variant)', textDecoration: 'none', fontWeight: 500 }}>
              <ArrowLeftIcon size={18} />
              Back to all results
            </Link>
          </div>

          <div className="card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px' }}>{quiz.title}</h1>
                <div style={{ fontSize: '15px', color: 'var(--on-surface-variant)' }}>
                  Student: <strong>{result.studentName || 'Unknown'}</strong> • Submitted: {new Date(result.submittedAt).toLocaleString()}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 16px', borderRadius: '20px', fontSize: '14px', fontWeight: 600, background: result.status === 'Pass' ? 'var(--success-container)' : 'var(--error-container)', color: result.status === 'Pass' ? 'var(--success)' : 'var(--error)' }}>
                  {result.status === 'Pass' ? <AwardIcon size={18}/> : <AlertCircleIcon size={18}/>}
                  {result.status}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{ background: 'var(--surface-container)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '8px' }}>Score</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--primary)' }}>{result.score} <span style={{ fontSize: '16px', color: 'var(--on-surface-variant)', fontWeight: 500 }}>/ {result.totalMarks}</span></div>
              </div>
              <div style={{ background: 'var(--surface-container)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '8px' }}>Percentage</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: result.status === 'Pass' ? 'var(--success)' : 'var(--error)' }}>{result.percentage.toFixed(1)}%</div>
              </div>
              <div style={{ background: 'var(--surface-container)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '8px' }}>Correct Answers</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--success)' }}>{correctCount}</div>
              </div>
              <div style={{ background: 'var(--surface-container)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '8px' }}>Wrong/Unanswered</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--error)' }}>{wrongCount}</div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
                <span style={{ color: 'var(--success)' }}>Correct: {correctCount}</span>
                <span style={{ color: 'var(--error)' }}>Wrong: {wrongCount}</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'var(--error-container)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ height: '100%', background: 'var(--success)', width: `${(correctCount / result.responses.length) * 100}%` }}></div>
                <div style={{ height: '100%', background: 'var(--error)', width: `${(wrongCount / result.responses.length) * 100}%` }}></div>
              </div>
            </div>
          </div>

          <h3 style={{ fontSize: '18px', fontWeight: 600, marginTop: '10px' }}>Detailed Responses</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {quiz.questions.map((q: any, index: number) => {
              const response = result.responses.find((r: any) => r.questionId === q._id);
              const isCorrect = response?.isCorrect;
              const studentAnswer = response?.answer || "No answer provided";

              return (
                <div key={q._id} className="card" style={{ border: `1px solid ${isCorrect ? 'var(--success-container)' : 'var(--error-container)'}`, overflow: 'hidden' }}>
                  <div style={{ background: isCorrect ? 'var(--success-container)' : 'var(--error-container)', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: isCorrect ? 'var(--success)' : 'var(--error)', fontWeight: 600 }}>
                      {isCorrect ? <CheckCircle2Icon size={20}/> : <XCircleIcon size={20}/>}
                      Question {index + 1}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: isCorrect ? 'var(--success)' : 'var(--error)' }}>
                      {response?.marksAwarded || 0} / {q.marks} Marks
                    </div>
                  </div>
                  
                  <div style={{ padding: '24px' }}>
                    <p style={{ fontSize: '16px', margin: '0 0 20px', fontWeight: 500, lineHeight: 1.5 }}>{q.text}</p>
                    
                    <div style={{ display: 'grid', gap: '16px' }}>
                      <div style={{ background: 'var(--surface-container-lowest)', border: '1px solid var(--outline-variant)', borderRadius: '8px', padding: '16px' }}>
                        <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '6px' }}>Student's Answer:</div>
                        <div style={{ fontSize: '15px', fontWeight: 500, color: isCorrect ? 'var(--success)' : 'var(--error)' }}>
                          {studentAnswer}
                        </div>
                      </div>
                      
                      {!isCorrect && (
                        <div style={{ background: 'var(--success-container)', border: '1px solid var(--success)', borderRadius: '8px', padding: '16px' }}>
                          <div style={{ fontSize: '13px', color: 'var(--success)', fontWeight: 600, marginBottom: '6px' }}>Correct Answer:</div>
                          <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--success)' }}>
                            {q.correctAnswer}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
