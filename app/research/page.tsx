"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { PlusIcon, FileTextIcon, MoreVerticalIcon, ClockIcon, UsersIcon, PenSquareIcon, Trash2Icon, CheckCircle2Icon } from "lucide-react";

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({
    title: "",
    subject: "",
    classId: "",
    duration: 30,
    dueDate: "",
    instructions: "",
    questions: [],
  });

  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [questionData, setQuestionData] = useState<any>({
    text: "",
    type: "MCQ",
    options: ["", "", "", ""],
    correctAnswer: "",
    marks: 1,
  });

  useEffect(() => {
    fetchQuizzes();
    fetchClasses();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await fetch("/api/quizzes");
      const data = await res.json();
      if (res.ok) {
        if (data.quizzes) {
          setQuizzes(data.quizzes);
        }
      } else {
        toast.error(data.error || "Failed to fetch quizzes");
      }
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      toast.error("Failed to fetch quizzes");
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await fetch("/api/classes?limit=100");
      const data = await res.json();
      if (data.success) {
        setClasses(data.classes);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  };

  const handleOpenModal = (quiz?: any) => {
    if (quiz) {
      setIsEditing(true);
      setFormData({
        ...quiz,
        classId: quiz.classId?._id || quiz.classId,
        dueDate: quiz.dueDate ? new Date(quiz.dueDate).toISOString().split('T')[0] : "",
      });
    } else {
      setIsEditing(false);
      setFormData({
        title: "",
        subject: "",
        classId: "",
        duration: 30,
        dueDate: "",
        instructions: "",
        questions: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleDeleteQuiz = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return;
    try {
      const res = await fetch(`/api/quizzes/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Quiz deleted successfully");
        fetchQuizzes();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete quiz");
      }
    } catch (error) {
      console.error("Error deleting quiz:", error);
      toast.error("An error occurred while deleting the quiz");
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.questions.length === 0) {
      toast.error("Please add at least one question");
      return;
    }

    setIsSubmitting(true);
    try {
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing ? `/api/quizzes/${formData._id}` : "/api/quizzes";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      
      const data = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        toast.success(
          <div>
            {isEditing ? "Quiz updated successfully!" : "Quiz created successfully!"}
            <br />
            <a href={`/quiz/${data.quiz._id}`} target="_blank" style={{ textDecoration: 'underline', color: 'blue' }}>
              Open Quiz Link: /quiz/{data.quiz._id}
            </a>
          </div>,
          { duration: 5000 }
        );
        fetchQuizzes();
      } else {
        toast.error(data.error || "Failed to save quiz");
      }
    } catch (error) {
      console.error("Error saving quiz:", error);
      toast.error("An error occurred while saving the quiz");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddQuestion = () => {
    setQuestionData({
      text: "",
      type: "MCQ",
      options: ["", "", "", ""],
      correctAnswer: "",
      marks: 1,
    });
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = () => {
    if (!questionData.text || !questionData.correctAnswer) {
      toast.error("Please fill required fields (Question & Correct Answer)");
      return;
    }
    setFormData((prev: any) => ({
      ...prev,
      questions: [...prev.questions, { ...questionData }],
    }));
    setIsQuestionModalOpen(false);
    toast.success("Question added successfully");
  };

  const handleDeleteQuestion = (index: number) => {
    setFormData((prev: any) => ({
      ...prev,
      questions: prev.questions.filter((_: any, i: number) => i !== index),
    }));
  };

  return (
    <div className="portal-layout">
      <Sidebar />
      <div className="portal-main">
        <TopBar title="Quizzes & Tests" subtitle="Manage your online assessments and exams" />
        
        <div className="portal-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Header Action */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Active Assessments</h2>
            <button 
              onClick={() => handleOpenModal()}
              style={{
                background: 'var(--primary)',
                color: 'var(--on-primary)',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontWeight: 500,
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)'
              }}
            >
              <PlusIcon size={18} />
              Create Quiz
            </button>
          </div>

          {/* Quiz Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--on-surface-variant)' }}>Loading quizzes...</div>
          ) : quizzes.length === 0 ? (
            <div className="card" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
              <div style={{ width: '64px', height: '64px', background: 'var(--surface-container)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <FileTextIcon size={32} color="var(--primary)" />
              </div>
              <div style={{ fontWeight: 600, fontSize: '18px', color: 'var(--on-surface)' }}>No Quizzes Found</div>
              <div style={{ fontSize: '14px', marginTop: '8px' }}>Create your first quiz to start assessing students.</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
              {quizzes.map((quiz) => (
                <div key={quiz._id} className="card" style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '20px', borderBottom: '1px solid var(--outline-variant)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0, paddingRight: '24px' }}>{quiz.title}</h3>
                      <div style={{ position: 'absolute', top: '20px', right: '16px', display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleOpenModal(quiz)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}>
                          <PenSquareIcon size={16} />
                        </button>
                        <button onClick={() => handleDeleteQuiz(quiz._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--error)' }}>
                          <Trash2Icon size={16} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 500, background: 'var(--primary-container)', display: 'inline-block', padding: '4px 10px', borderRadius: '12px' }}>
                      {quiz.subject}
                    </div>
                  </div>
                  <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', color: 'var(--on-surface-variant)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <UsersIcon size={16} />
                      <span>{quiz.classId?.className || "Unknown Class"}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ClockIcon size={16} />
                      <span>{quiz.duration} Minutes • {quiz.totalMarks} Marks</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2Icon size={16} />
                      <span>Due: {new Date(quiz.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div style={{ padding: '16px 20px', borderTop: '1px solid var(--outline-variant)', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--on-surface-variant)' }}>{quiz.questions?.length || 0} Questions</span>
                    <a href={`/quiz/${quiz._id}/results`} style={{ background: 'var(--surface-container-high)', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>
                      View Results
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Quiz Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', background: 'var(--surface)', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{isEditing ? "Edit Quiz" : "Create New Quiz"}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: 'var(--on-surface-variant)' }}>×</button>
            </div>
            
            <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
              <form id="quiz-form" onSubmit={handleSaveQuiz} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Quiz Title*</label>
                  <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }} placeholder="e.g. Midterm Assessment" />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Subject*</label>
                  <input required value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }} placeholder="e.g. Data Structures" />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Target Class*</label>
                  <select required value={formData.classId} onChange={e => setFormData({...formData, classId: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }}>
                    <option value="">Select a class...</option>
                    {classes.map(c => (
                      <option key={c._id} value={c._id}>{c.className} ({c.subject})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Duration (Minutes)*</label>
                  <input required type="number" min="1" value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }} />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Due Date*</label>
                  <input required type="date" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }} />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Instructions</label>
                  <textarea rows={3} value={formData.instructions} onChange={e => setFormData({...formData, instructions: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)', resize: 'vertical' }} placeholder="Provide instructions to students..." />
                </div>

                {/* Questions Section */}
                <div style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--outline-variant)', paddingBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Questions ({formData.questions.length})</h3>
                    <button type="button" onClick={handleAddQuestion} style={{ background: 'var(--surface-container-high)', color: 'var(--on-surface)', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <PlusIcon size={14} /> Add Question
                    </button>
                  </div>
                  
                  {formData.questions.length === 0 ? (
                    <div style={{ padding: '30px', textAlign: 'center', background: 'var(--surface-container)', borderRadius: '8px', color: 'var(--on-surface-variant)', fontSize: '14px' }}>
                      No questions added yet. Click "Add Question" to start building your quiz.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {formData.questions.map((q: any, i: number) => (
                        <div key={i} style={{ background: 'var(--surface-container)', padding: '16px', borderRadius: '8px', position: 'relative' }}>
                          <button type="button" onClick={() => handleDeleteQuestion(i)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer' }}>
                            <Trash2Icon size={16} />
                          </button>
                          <div style={{ fontWeight: 500, marginBottom: '8px', paddingRight: '24px' }}>{i + 1}. {q.text}</div>
                          <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--on-surface-variant)' }}>
                            <span style={{ background: 'var(--surface)', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--outline-variant)' }}>{q.type}</span>
                            <span>{q.marks} Marks</span>
                            <span>Answer: <strong style={{ color: 'var(--success)' }}>{q.correctAnswer}</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'flex-end', gap: '12px', background: 'var(--surface)' }}>
              <button type="button" onClick={() => setIsModalOpen(false)} disabled={isSubmitting} style={{ background: 'none', border: '1px solid var(--outline)', padding: '10px 20px', borderRadius: '8px', fontWeight: 500, cursor: 'pointer', opacity: isSubmitting ? 0.7 : 1 }}>
                Cancel
              </button>
              <button form="quiz-form" type="submit" disabled={isSubmitting} style={{ background: 'var(--primary)', color: 'var(--on-primary)', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 500, cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1 }}>
                {isSubmitting ? "Saving..." : "Save Quiz"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Question Modal */}
      {isQuestionModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1001, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', background: 'var(--surface)', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Add Question</h2>
              <button onClick={() => setIsQuestionModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: 'var(--on-surface-variant)' }}>×</button>
            </div>
            
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Question Type</label>
                <select value={questionData.type} onChange={e => setQuestionData({...questionData, type: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }}>
                  <option value="MCQ">Multiple Choice (MCQ)</option>
                  <option value="True/False">True / False</option>
                  <option value="Short Answer">Short Answer</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Question Text*</label>
                <textarea rows={3} value={questionData.text} onChange={e => setQuestionData({...questionData, text: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)', resize: 'vertical' }} placeholder="Enter the question..." />
              </div>

              {questionData.type === 'MCQ' && (
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Options</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {questionData.options.map((opt: string, i: number) => (
                      <input key={i} value={opt} onChange={e => {
                        const newOpts = [...questionData.options];
                        newOpts[i] = e.target.value;
                        setQuestionData({...questionData, options: newOpts});
                      }} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }} placeholder={`Option ${i + 1}`} />
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Correct Answer*</label>
                  {questionData.type === 'True/False' ? (
                    <select value={questionData.correctAnswer} onChange={e => setQuestionData({...questionData, correctAnswer: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }}>
                      <option value="">Select...</option>
                      <option value="True">True</option>
                      <option value="False">False</option>
                    </select>
                  ) : questionData.type === 'MCQ' ? (
                    <select value={questionData.correctAnswer} onChange={e => setQuestionData({...questionData, correctAnswer: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }}>
                      <option value="">Select correct option...</option>
                      {questionData.options.filter((o: string) => o).map((o: string, i: number) => (
                        <option key={i} value={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input value={questionData.correctAnswer} onChange={e => setQuestionData({...questionData, correctAnswer: e.target.value})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }} placeholder="Enter correct answer..." />
                  )}
                </div>
                
                <div style={{ width: '120px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 500 }}>Marks</label>
                  <input type="number" min="1" value={questionData.marks} onChange={e => setQuestionData({...questionData, marks: Number(e.target.value)})} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--surface)' }} />
                </div>
              </div>
            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'flex-end', gap: '12px', background: 'var(--surface)' }}>
              <button type="button" onClick={() => setIsQuestionModalOpen(false)} style={{ background: 'none', border: '1px solid var(--outline)', padding: '8px 16px', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="button" onClick={handleSaveQuestion} style={{ background: 'var(--primary)', color: 'var(--on-primary)', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}>
                Save Question
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
