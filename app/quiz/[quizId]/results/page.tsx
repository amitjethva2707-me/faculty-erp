"use client";

import { useState, useEffect, use } from "react";
import toast from "react-hot-toast";
import Sidebar from "@/app/components/Sidebar";
import TopBar from "@/app/components/TopBar";
import { ArrowLeftIcon, FileTextIcon, UsersIcon, CheckCircle2Icon, XCircleIcon, EyeIcon, BarChart3Icon, AwardIcon, TrendingUpIcon } from "lucide-react";
import Link from "next/link";

export default function QuizResultsPage({ params }: { params: Promise<{ quizId: string }> }) {
  const unwrappedParams = use(params);
  const quizId = unwrappedParams.quizId;

  const [quiz, setQuiz] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, [quizId]);

  const fetchResults = async () => {
    try {
      const res = await fetch(`/api/quizzes/${quizId}/results`);
      const data = await res.json();
      if (res.ok) {
        setQuiz(data.quiz);
        setResults(data.results);
      } else {
        toast.error(data.error || "Failed to fetch results");
      }
    } catch (error) {
      console.error("Error fetching results:", error);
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
          <TopBar title="Quiz Results" subtitle="Loading..." />
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
            <div style={{ color: 'var(--on-surface-variant)' }}>Loading results...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="portal-layout">
        <Sidebar />
        <div className="portal-main">
          <TopBar title="Quiz Results" subtitle="Not Found" />
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <h2>Quiz not found or unauthorized</h2>
            <Link href="/research" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Back to Quizzes</Link>
          </div>
        </div>
      </div>
    );
  }

  const totalSubmissions = results.length;
  const averageScore = totalSubmissions > 0 
    ? (results.reduce((acc, r) => acc + r.score, 0) / totalSubmissions).toFixed(1) 
    : '0';
  const passCount = results.filter(r => r.status === 'Pass').length;
  const passPercentage = totalSubmissions > 0 
    ? ((passCount / totalSubmissions) * 100).toFixed(1) 
    : '0';

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar title="Quiz Analytics" subtitle={`Performance overview for ${quiz.title}`} />
        
        <div className="portal-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Link href="/research" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--on-surface-variant)', textDecoration: 'none', fontWeight: 500, background: 'var(--surface)', padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--outline-variant)' }}>
                <ArrowLeftIcon size={18} />
                Back to Quizzes
              </Link>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px', color: 'var(--on-surface)' }}>{quiz.title}</h2>
            <div style={{ display: 'flex', gap: '16px', color: 'var(--on-surface-variant)', fontSize: '14px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FileTextIcon size={16}/> Subject: {quiz.subject}</span>
            </div>
          </div>

          {/* Mini Statistics Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
            
            {/* Total Submissions Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
              <div style={{ background: 'var(--primary-container)', color: 'var(--primary)', padding: '16px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <UsersIcon size={24} />
              </div>
              <div>
                <div style={{ fontSize: '14px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '4px' }}>Total Submissions</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--on-surface)' }}>{totalSubmissions}</div>
              </div>
            </div>

            {/* Total Marks Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
              <div style={{ background: 'rgba(156, 39, 176, 0.1)', color: '#9c27b0', padding: '16px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <AwardIcon size={24} />
              </div>
              <div>
                <div style={{ fontSize: '14px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '4px' }}>Total Marks</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--on-surface)' }}>{quiz.totalMarks}</div>
              </div>
            </div>

            {/* Average Score Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
              <div style={{ background: 'rgba(33, 150, 243, 0.1)', color: '#2196f3', padding: '16px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <BarChart3Icon size={24} />
              </div>
              <div>
                <div style={{ fontSize: '14px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '4px' }}>Average Score</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--on-surface)' }}>{averageScore}</div>
              </div>
            </div>

            {/* Pass Percentage Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--outline-variant)', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
              <div style={{ background: 'var(--success-container)', color: 'var(--success)', padding: '16px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <TrendingUpIcon size={24} />
              </div>
              <div>
                <div style={{ fontSize: '14px', color: 'var(--on-surface-variant)', fontWeight: 500, marginBottom: '4px' }}>Pass Percentage</div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--on-surface)' }}>{passPercentage}%</div>
              </div>
            </div>

          </div>

          <h3 style={{ fontSize: '18px', fontWeight: 600, margin: '8px 0 0', color: 'var(--on-surface)' }}>Student Submissions</h3>

          <div style={{ background: 'var(--surface)', border: '1px solid var(--outline-variant)', boxShadow: '0 4px 12px rgba(0,0,0,0.02)', borderRadius: '16px', overflow: 'hidden' }}>
            {results.length === 0 ? (
              <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                <div style={{ background: 'var(--surface-container)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <UsersIcon size={32} color="var(--on-surface-variant)" />
                </div>
                <h3 style={{ margin: '0 0 8px', color: 'var(--on-surface)', fontWeight: 600 }}>No Submissions Yet</h3>
                <p style={{ margin: 0 }}>Students haven't submitted responses for this quiz.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'var(--surface-container-lowest)', borderBottom: '1px solid var(--outline-variant)' }}>
                      <th style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Student Details</th>
                      <th style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Submitted At</th>
                      <th style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Performance</th>
                      <th style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                      <th style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result) => (
                      <tr key={result._id} style={{ borderBottom: '1px solid var(--outline-variant)', transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-container-lowest)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                        <td style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ 
                            width: '40px', height: '40px', borderRadius: '50%', 
                            background: 'var(--primary-container)', color: 'var(--primary)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 600, fontSize: '14px', flexShrink: 0
                          }}>
                            {(result.studentName || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--on-surface)', marginBottom: '4px' }}>{result.studentName || 'Unknown Student'}</div>
                            <div style={{ fontSize: '13px', color: 'var(--on-surface-variant)' }}>
                              ID: {result.studentId 
                                ? (typeof result.studentId === 'object' && result.studentId._id 
                                    ? String(result.studentId._id) 
                                    : String(result.studentId)).substring(0, 8).toUpperCase() 
                                : 'N/A'}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px', fontSize: '14px', color: 'var(--on-surface-variant)' }}>
                          <div style={{ fontWeight: 500 }}>{new Date(result.submittedAt).toLocaleDateString()}</div>
                          <div style={{ fontSize: '13px' }}>{new Date(result.submittedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ fontWeight: 600, marginBottom: '6px', color: 'var(--on-surface)' }}>{result.score} <span style={{ color: 'var(--on-surface-variant)', fontWeight: 500 }}>/ {result.totalMarks}</span></div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '100px', background: 'var(--surface-container-high)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                              <div style={{ 
                                width: `${result.percentage}%`, 
                                height: '100%', 
                                background: result.status === 'Pass' ? 'var(--success)' : 'var(--error)',
                                borderRadius: '4px'
                              }}></div>
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--on-surface-variant)' }}>{result.percentage.toFixed(1)}%</span>
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <span style={{ 
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            background: result.status === 'Pass' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                            color: result.status === 'Pass' ? '#2e7d32' : '#d32f2f',
                            padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600
                          }}>
                            {result.status === 'Pass' ? <CheckCircle2Icon size={14}/> : <XCircleIcon size={14}/>}
                            {result.status}
                          </span>
                        </td>
                        <td style={{ padding: '16px 24px' }}>
                          <Link 
                            href={`/quiz/${quizId}/results/${result._id}`}
                            style={{ 
                              display: 'inline-flex', alignItems: 'center', gap: '6px',
                              background: 'var(--surface)',
                              color: 'var(--on-surface)',
                              textDecoration: 'none',
                              padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
                              border: '1px solid var(--outline-variant)',
                              transition: 'all 0.2s',
                              cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--surface-container-high)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--surface)';
                            }}
                          >
                            <EyeIcon size={16} /> View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
