import React, { useState, useRef, useEffect } from 'react';
import { Heart, Send, CheckCircle, Clock, Volume2, VolumeX, Plus, X, Camera } from 'lucide-react';
// Assuming the CSS file contains the necessary styles for the new layout and animations
import emailjs from 'emailjs-com';
import './App.css'; 

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [complaints, setComplaints] = useState([]);
  const [newComplaint, setNewComplaint] = useState({
    mood: '',
    angerLevel: 5,
    complaint: '',
    suggestion: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  // Renamed to 'memories' as they are now decorative elements for the grid
  const [memories, setMemories] = useState([]); 
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);

  // Sample photo data - reduced and simplified for decorative background
  const defaultMemories = [
    { id: 1, src: '/check1.png', },
    { id: 2, src: '/check2.png',},
    { id: 3, src: '/check3.png',},
    { id: 4, src: '/check4.png',},
  ];

  // Load data from memory on mount
  useEffect(() => {
    const savedComplaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    // Renamed for clarity, using the same local storage key for compatibility
    const savedMemories = JSON.parse(localStorage.getItem('photos') || '[]'); 
    setComplaints(savedComplaints);
    setMemories(savedMemories.length > 0 ? savedMemories : defaultMemories);
  }, []);

  // Save data to memory
  useEffect(() => {
    localStorage.setItem('complaints', JSON.stringify(complaints));
  }, [complaints]);

  // Saving 'memories' (previously photos)
  useEffect(() => {
    localStorage.setItem('photos', JSON.stringify(memories));
  }, [memories]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginData.username === 'mylove' && loginData.password === 'iloveyou') {
      setIsLoggedIn(true);
    } else {
      alert('Wrong credentials! 💔 Try username: mylove, password: iloveyou');
    }
  };

  const sendEmailNotification = async (complaint) => {
    try {
      const templateParams = {
        to_email: "bhagatjayush8005@gmail.com", // recipient email
        mood: complaint.mood,
        anger_level: complaint.angerLevel,
        complaint: complaint.complaint,
        suggestion: complaint.suggestion,
        timestamp: new Date(complaint.timestamp).toLocaleString(),
      };
  
      const result = await emailjs.send(
        "service_r3e6ej6",   // replace with your service ID
        "template_opf7evn",  // replace with your template ID
        templateParams,
        "IEK1egJzRkQ6YoPVB"    // replace with your public key
      );
  
      console.log("📧 Email sent successfully:", result.text);
      return true;
    } catch (error) {
      console.error("❌ Email send failed:", error);
      return false;
    }
  };

  const handleAddComplaint = async (e) => {
    e.preventDefault();
    const complaint = {
      id: Date.now(),
      ...newComplaint,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    
    setComplaints([complaint, ...complaints]);
    
    // Send email
    const emailSent = await sendEmailNotification(complaint);
    
    // Show success message (DOM manipulation part)
    const successMsg = document.createElement('div');
    successMsg.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: linear-gradient(135deg, #ffc0cb 0%, #ffb6c1 100%);
      color: white;
      padding: 30px 50px;
      border-radius: 20px;
      font-size: 24px;
      font-weight: bold;
      z-index: 10000;
      box-shadow: 0 10px 40px rgba(255, 182, 193, 0.5);
      animation: slideIn 0.5s ease;
      text-align: center;
    `;
    successMsg.innerHTML = emailSent 
      ? '💌 Complaint sent!<br/>📧 Email notification sent to him!' 
      : '💌 Complaint saved!<br/>💾 Stored locally (email pending)';
    document.body.appendChild(successMsg);
    setTimeout(() => successMsg.remove(), 3000);
    
    setNewComplaint({ mood: '', angerLevel: 5, complaint: '', suggestion: '' });
    setShowForm(false);
  };

  const toggleComplaintStatus = (id) => {
    setComplaints(complaints.map(c => 
      c.id === id ? { ...c, status: c.status === 'pending' ? 'resolved' : 'pending' } : c
    ));
  };

  const deleteComplaint = (id) => {
    if (window.confirm('Are you sure you want to delete this? 🥺')) {
      setComplaints(complaints.filter(c => c.id !== id));
    }
  };

  // Renamed to handleMemoryUpload for consistency
  const handleMemoryUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newMemory = {
          id: Date.now() + Math.random(),
          src: event.target.result,
          caption: 'New memory 💕',
          date: new Date().toISOString()
        };
        setMemories(prev => [...prev, newMemory]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Renamed to deleteMemory for consistency
  const deleteMemory = (id) => {
    if (window.confirm('Delete this memory? 🥺')) {
      setMemories(memories.filter(p => p.id !== id));
    }
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log('Music play failed:', e));
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const pendingComplaints = complaints.filter(c => c.status === 'pending');
  const resolvedComplaints = complaints.filter(c => c.status === 'resolved');

  if (!isLoggedIn) {
    // ... (Login component remains the same)
    return (
      <div className="login-container">
        {/* Animated hearts background */}
        <div className="hearts-background">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="floating-heart"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}
            >
              <Heart
                className="heart-icon"
                size={20 + Math.random() * 30}
                fill="currentColor"
              />
            </div>
          ))}
        </div>

        <div className="login-box">
          <div className="login-header">
            <div className="heart-logo-container">
              <Heart className="heart-logo pulse" fill="currentColor" />
              <div className="heart-ping">
                <Heart className="heart-ping-icon" />
              </div>
            </div>
            <h1 className="login-title">Welcome My Love 💕</h1>
            <p className="login-subtitle">Your special space to share your feelings</p>
          </div>

          <form className="login-form" onSubmit={handleLogin}>
            <div className="input-group">
              <input
                type="text"
                placeholder="Your sweet name 🌸"
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                className="login-input"
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Secret password 💖"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                className="login-input"
              />
            </div>
            <button
              type="submit"
              className="login-button"
            >
              Enter My Heart 💝
            </button>
          </form>

          <p className="login-hint">
            💡 Hint: username: mylove, password: iloveyou
          </p>
        </div>
      </div>
    );
  }

  // --- Photo Decorative Border Logic ---
  const PhotoBorder = () => (
    <div className="photo-border-container">
      {memories.slice(0, 4).map((memory, index) => ( // Display a limited number of photos around the border
        <div 
          key={memory.id} 
          className={`floating-memory memory-pos-${index}`} // Use classes for specific positioning
          style={{
            // Simple logic for positioning a few around the complaints grid container
            // The actual positioning and movement will be defined in App.css
            transform: `translate(-50%, -50%) rotate(${Math.random() * 30 - 15}deg)`,
          }}
        >
          <div className="memory-frame">
            <img 
              src={memory.src} 
              alt={memory.caption}
              className="memory-image"
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/100/ffc0cb/ffffff?text=Mem+${index + 1}`;
              }}
            />
            <div className="memory-caption-overlay">
              {memory.caption}
              <button
                onClick={() => deleteMemory(memory.id)}
                className="memory-delete-button"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        </div>
      ))}
      {/* Upload button moved to be contextually available but not part of the decorative border itself */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleMemoryUpload}
        style={{ display: 'none' }}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="add-memory-floating-button"
        title="Add a new photo memory"
      >
        <Camera size={20} />
      </button>
    </div>
  );
  // --- End Photo Decorative Border Logic ---


  return (
    <div className="app-container">
      {/* Background pattern */}
      <div className="background-pattern" />

      {/* Background music */}
      <audio ref={audioRef} loop preload="auto">
        <source src="https://www.bensound.com/bensound-music/bensound-sunny.mp3" type="audio/mpeg" />
      </audio>

      {/* MAIN CONTENT AREA */}
      <div className="main-content">
        {/* Header */}
        <div className="header-box">
          <div className="header-content">
            <div className="header-title-section">
              <h1 className="header-title">
                <Heart className="header-heart pulse" fill="currentColor" />
                My Feelings Corner
              </h1>
              <p className="header-subtitle">Tell me what's on your mind, baby 💕</p>
            </div>
            
            {/* Music controls */}
            <div className="music-controls">
              <button
                onClick={toggleMusic}
                className="music-button"
              >
                {isMusicPlaying ? <Volume2 size={24} /> : <VolumeX size={24} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="volume-slider"
              />
              <span className="volume-text">{Math.round(volume * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Add Complaint Button */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="add-complaint-button"
          >
            <Plus size={28} className="bounce" />
            Share What's Bothering You 💭
          </button>
        )}

        {/* Complaint Form */}
        {showForm && (
          <div className="complaint-form-box slide-down">
            <div className="form-header">
              <h2 className="form-title">
                <Heart className="form-heart" fill="currentColor" />
                New Complaint 💔
              </h2>
              <button 
                onClick={() => setShowForm(false)} 
                className="close-button"
              >
                <X size={32} />
              </button>
            </div>

            <form className="form-fields" onSubmit={handleAddComplaint}>
              <div className="field-group">
                <label className="field-label">How are you feeling? 🌸</label>
                <input
                  type="text"
                  value={newComplaint.mood}
                  onChange={(e) => setNewComplaint({...newComplaint, mood: e.target.value})}
                  placeholder="e.g., Sad, Upset, Annoyed, Hurt..."
                  className="field-input"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">
                  Anger Level: <span className="anger-value">{newComplaint.angerLevel}/10</span> 
                  <span className="anger-emoji">{'😡'.repeat(Math.ceil(newComplaint.angerLevel / 2))}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={newComplaint.angerLevel}
                  onChange={(e) => setNewComplaint({...newComplaint, angerLevel: parseInt(e.target.value)})}
                  className="anger-slider"
                  style={{
                    background: `linear-gradient(to right, #ffc0cb ${newComplaint.angerLevel * 10}%, #ffe0e5 ${newComplaint.angerLevel * 10}%)`
                  }}
                />
                <div className="anger-labels">
                  <span>Slightly annoyed 😐</span>
                  <span>Very angry 😤</span>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">What happened? 💬</label>
                <textarea
                  value={newComplaint.complaint}
                  onChange={(e) => setNewComplaint({...newComplaint, complaint: e.target.value})}
                  placeholder="Tell me everything... I'm listening 💕"
                  className="field-textarea"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">How can I make it better? 💝</label>
                <textarea
                  value={newComplaint.suggestion}
                  onChange={(e) => setNewComplaint({...newComplaint, suggestion: e.target.value})}
                  placeholder="What would make you feel better? Tell me what you need..."
                  className="field-textarea"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={!newComplaint.mood || !newComplaint.complaint || !newComplaint.suggestion}
                className="submit-button"
              >
                <Send size={24} />
                Send Complaint & Notify Him 📧
              </button>
            </form>
          </div>
        )}

        {/* Complaints Sections Container with Photo Border */}
        <div className="complaints-area-wrapper">
            {/* The Photo Border Component is now placed inside the main content flow, acting as a decorative frame for the complaints grid */}
            <PhotoBorder /> 

            <div className="complaints-grid">
              {/* Pending Complaints */}
              <div className="complaints-section pending-section">
                <h2 className="section-title pending-title">
                  <Clock className="section-icon" />
                  Pending ({pendingComplaints.length})
                </h2>
                <div className="complaints-list">
                  {pendingComplaints.length === 0 ? (
                    <div className="empty-state">
                      <Heart className="empty-icon" fill="currentColor" />
                      <p className="empty-text">No pending complaints! 💖</p>
                      <p className="empty-subtext">Everything is perfect! 🌸</p>
                    </div>
                  ) : (
                    pendingComplaints.map((c) => (
                      <div key={c.id} className="complaint-card pending-card">
                        <div className="complaint-header">
                          <div className="complaint-mood-section">
                            <div className="mood-info">
                              <span className="mood-emoji">😔</span>
                              <p className="mood-text">{c.mood}</p>
                            </div>
                            <div className="anger-bar-container">
                              <span className="anger-label">Anger Level:</span>
                              <div className="anger-bar-bg">
                                <div 
                                  className="anger-bar-fill"
                                  style={{ width: `${c.angerLevel * 10}%` }}
                                />
                              </div>
                              <span className="anger-number">{c.angerLevel}/10</span>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteComplaint(c.id)}
                            className="delete-button pending-delete"
                          >
                            <X size={24} />
                          </button>
                        </div>
                        
                        <div className="complaint-text-box">
                          <p className="complaint-text">{c.complaint}</p>
                        </div>
                        
                        <div className="suggestion-box pending-suggestion">
                          <p className="suggestion-label">💡 How to fix:</p>
                          <p className="suggestion-text">{c.suggestion}</p>
                        </div>
                        
                        <div className="timestamp">
                          📅 {new Date(c.timestamp).toLocaleString()}
                        </div>
                        
                        <button
                          onClick={() => toggleComplaintStatus(c.id)}
                          className="resolve-button"
                        >
                          <CheckCircle size={20} />
                          Mark as Resolved ✨
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Resolved Complaints */}
              <div className="complaints-section resolved-section">
                <h2 className="section-title resolved-title">
                  <CheckCircle className="section-icon" fill="currentColor" />
                  Resolved ({resolvedComplaints.length})
                </h2>
                <div className="complaints-list">
                  {resolvedComplaints.length === 0 ? (
                    <div className="empty-state">
                      <CheckCircle className="empty-icon resolved-icon" />
                      <p className="empty-text resolved-text">No resolved complaints yet! 💚</p>
                      <p className="empty-subtext resolved-subtext">Keep working on them! 🌟</p>
                    </div>
                  ) : (
                    resolvedComplaints.map((c) => (
                      <div key={c.id} className="complaint-card resolved-card">
                        <div className="complaint-header">
                          <div className="complaint-mood-section">
                            <div className="mood-info">
                              <span className="mood-emoji">😊</span>
                              <p className="mood-text resolved-mood">{c.mood}</p>
                            </div>
                            <p className="resolved-anger-text">Anger was: {c.angerLevel}/10</p>
                          </div>
                          <button
                            onClick={() => deleteComplaint(c.id)}
                            className="delete-button resolved-delete"
                          >
                            <X size={24} />
                          </button>
                        </div>
                        
                        <div className="complaint-text-box">
                          <p className="complaint-text resolved-complaint-text">{c.complaint}</p>
                        </div>
                        
                        <div className="suggestion-box resolved-suggestion">
                          <p className="suggestion-label">✅ Solution applied:</p>
                          <p className="suggestion-text">{c.suggestion}</p>
                        </div>
                        
                        <div className="timestamp resolved-timestamp">
                          ✨ Resolved on {new Date(c.timestamp).toLocaleString()}
                        </div>
                        
                        <button
                          onClick={() => toggleComplaintStatus(c.id)}
                          className="unresolve-button"
                        >
                          Move Back to Pending
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
        </div>
        {/* End Complaints Sections Container */}
      </div>
    </div>
  );
}