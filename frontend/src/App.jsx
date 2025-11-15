import React, { useState } from 'react';
import './App.css';

function App() {
  const [userInput, setUserInput] = useState('');
  const [toneDescription, setToneDescription] = useState('');
  const [exampleTexts, setExampleTexts] = useState(['']);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('final');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

  const handleAddExample = () => {
    setExampleTexts([...exampleTexts, '']);
  };

  const handleExampleChange = (index, value) => {
    const newExamples = [...exampleTexts];
    newExamples[index] = value;
    setExampleTexts(newExamples);
  };

  const handleRemoveExample = (index) => {
    if (exampleTexts.length > 1) {
      const newExamples = exampleTexts.filter((_, i) => i !== index);
      setExampleTexts(newExamples);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/expand`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_input: userInput,
          tone_description: toneDescription,
          example_texts: exampleTexts.filter(text => text.trim().length > 0),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Request failed');
      }

      setResult(data);
      setActiveTab('final');
    } catch (err) {
      setError(err.message || 'An error occurred while expanding your idea');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'final', label: 'Final Output', content: result?.final_output },
    { id: 'extractor', label: 'Idea Extractor', content: result?.steps?.extractor },
    { id: 'synthesizer', label: 'Expansion Synthesizer', content: result?.steps?.synthesizer },
    { id: 'style', label: 'Style Trainer', content: result?.steps?.style },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <h1>💡 Idea Expander</h1>
        <p>Transform your ideas into polished content using AI-powered expansion</p>
      </header>

      <main className="app-main">
        <form onSubmit={handleSubmit} className="input-form">
          <div className="form-section">
            <label htmlFor="userInput">
              <strong>Your Idea *</strong>
              <span className="label-hint">Enter the core idea you want to expand</span>
            </label>
            <textarea
              id="userInput"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="e.g., A mobile app that helps people track their daily water intake..."
              required
              rows={4}
            />
          </div>

          <div className="form-section">
            <label htmlFor="toneDescription">
              <strong>Tone Description</strong>
              <span className="label-hint">Describe the desired tone and style (optional)</span>
            </label>
            <input
              id="toneDescription"
              type="text"
              value={toneDescription}
              onChange={(e) => setToneDescription(e.target.value)}
              placeholder="e.g., Professional, friendly, technical, conversational..."
            />
          </div>

          <div className="form-section">
            <label>
              <strong>Example Texts</strong>
              <span className="label-hint">Provide 3-5 example texts to train the style (optional)</span>
            </label>
            {exampleTexts.map((text, index) => (
              <div key={index} className="example-text-group">
                <textarea
                  value={text}
                  onChange={(e) => handleExampleChange(index, e.target.value)}
                  placeholder={`Example text ${index + 1}...`}
                  rows={3}
                />
                {exampleTexts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveExample(index)}
                    className="remove-btn"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddExample}
              className="add-example-btn"
            >
              + Add Another Example
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || !userInput.trim()}
            className="submit-btn"
          >
            {loading ? 'Expanding Idea...' : 'Expand Idea'}
          </button>
        </form>

        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="output-panel">
            <div className="tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="output-content">
              {tabs.find(tab => tab.id === activeTab)?.content ? (
                <pre className="output-text">
                  {tabs.find(tab => tab.id === activeTab).content}
                </pre>
              ) : (
                <p className="no-content">No content available for this step.</p>
              )}
            </div>

            <div className="output-actions">
              <button
                onClick={() => {
                  const content = tabs.find(tab => tab.id === activeTab)?.content || '';
                  navigator.clipboard.writeText(content);
                }}
                className="copy-btn"
              >
                Copy to Clipboard
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Powered by Xero AI API (ROMA-powered)</p>
      </footer>
    </div>
  );
}

export default App;

