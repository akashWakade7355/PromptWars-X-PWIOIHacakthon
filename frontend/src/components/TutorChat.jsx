import { useEffect, useRef, useState } from 'react';
import ProgressIndicator from './ProgressIndicator.jsx';
import {
  resetTutorSession,
  revealTutorSolution,
  sendTutorMessage,
  startTutorSession,
} from '../services/tutorApi.js';

function createMessage(role, text) {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    text,
  };
}

export default function TutorChat() {
  const [sessionId, setSessionId] = useState(null);
  const [turnCount, setTurnCount] = useState(0);
  const [maxTurns, setMaxTurns] = useState(3);
  const [hintCount, setHintCount] = useState(0);
  const [maxHints, setMaxHints] = useState(2);
  const [isCompleted, setIsCompleted] = useState(false);
  const [summary, setSummary] = useState(null);
  const [messages, setMessages] = useState([]);
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [failedMessage, setFailedMessage] = useState(null);

  const hasInitializedRef = useRef(false);
  const messagesEndRef = useRef(null);

  const applySessionStart = (data) => {
    setSessionId(data.sessionId);
    setTurnCount(data.turnCount ?? 0);
    setMaxTurns(data.maxTurns ?? 3);
    setHintCount(data.hintCount ?? 0);
    setMaxHints(data.maxHints ?? 2);
    setIsCompleted(Boolean(data.isCompleted));
    setSummary(null);
    setMessages([createMessage('tutor', data.tutorReply)]);
    setAnswer('');
    setError(null);
    setFailedMessage(null);
  };

  useEffect(() => {
    if (hasInitializedRef.current) {
      return;
    }
    hasInitializedRef.current = true;

    (async () => {
      setIsLoading(true);
      try {
        const data = await startTutorSession();
        applySessionStart(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, summary]);

  const submitMessage = async (messageText) => {
    if (!sessionId || isCompleted || isLoading) {
      return;
    }

    const displayMessage =
      messageText.trim().length > 0 ? messageText : '(empty response)';

    setError(null);
    setFailedMessage(null);
    setIsLoading(true);

    try {
      const data = await sendTutorMessage(sessionId, messageText);
      setTurnCount(data.turnCount);
      setMaxTurns(data.maxTurns ?? 3);
      setHintCount(data.hintCount);
      setMaxHints(data.maxHints ?? 2);
      setIsCompleted(Boolean(data.isCompleted));
      setSummary(data.summary ?? null);
      setMessages((prev) => [
        ...prev,
        createMessage('learner', displayMessage),
        createMessage('tutor', data.tutorReply),
      ]);
      setAnswer('');
    } catch (err) {
      const errorText = err.isTransient
        ? `${err.message} Your message was not processed and no turn was used.`
        : err.message;
      setError(errorText);
      setFailedMessage(messageText);
      setAnswer(messageText);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await submitMessage(answer);
  };

  const handleRetry = async () => {
    if (failedMessage === null) {
      return;
    }
    await submitMessage(failedMessage);
  };

  const handleShowSolution = async () => {
    if (!sessionId || isCompleted || isLoading) {
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const data = await revealTutorSolution(sessionId);
      setTurnCount(data.turnCount);
      setMaxTurns(data.maxTurns ?? 3);
      setHintCount(data.hintCount);
      setMaxHints(data.maxHints ?? 2);
      setIsCompleted(Boolean(data.isCompleted));
      setSummary(data.summary ?? null);
      setMessages((prev) => [...prev, createMessage('tutor', data.tutorReply)]);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartNewRun = async () => {
    if (isLoading) {
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const data = sessionId
        ? await resetTutorSession(sessionId)
        : await startTutorSession();
      applySessionStart(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const inputDisabled = isLoading || isCompleted || !sessionId;

  return (
    <section className="card tutor-card" aria-labelledby="tutor-chat-title">
      <div className="card-header">
        <div className="card-header-title-group">
          <div className="card-icon" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h2 id="tutor-chat-title" className="card-title">
            Your AI Tutor
          </h2>
        </div>

        <ProgressIndicator
          turns={turnCount}
          maxTurns={maxTurns}
          hints={hintCount}
          maxHints={maxHints}
        />
      </div>

      <div className="tutor-messages" role="log" aria-label="Tutor conversation">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message${
              msg.role === 'learner' ? ' chat-message--learner' : ''
            }`}
          >
            {msg.role === 'tutor' && (
              <div className="chat-avatar" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M2 14h2" />
                  <path d="M20 14h2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
                </svg>
              </div>
            )}

            <div
              className={`chat-bubble${
                msg.role === 'learner' ? ' chat-bubble--learner' : ''
              }`}
            >
              <p className="chat-message-text">{msg.text}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="chat-message" aria-live="polite">
            <div className="chat-avatar" aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 8V4H8" />
                <rect width="16" height="12" x="4" y="8" rx="2" />
                <path d="M2 14h2" />
                <path d="M20 14h2" />
                <path d="M15 13v2" />
                <path d="M9 13v2" />
              </svg>
            </div>
            <div className="chat-bubble chat-bubble--loading">
              <span>Thinking...</span>
            </div>
          </div>
        )}

        {isCompleted && summary && (
          <div className="summary-card" role="region" aria-label="Session assessment summary">
            <div className="summary-header">
              <span className="summary-label">{summary.understandingLabel}</span>
            </div>
            <p className="summary-explanation">{summary.explanation}</p>
            <p className="summary-next-step">
              <strong>Next step:</strong> {summary.recommendedNextStep}
            </p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="chat-error" role="alert">
          <span>{error}</span>
          {failedMessage !== null && !isCompleted && (
            <button
              type="button"
              className="btn-retry"
              onClick={handleRetry}
              disabled={isLoading}
            >
              Retry
            </button>
          )}
        </div>
      )}

      <form className="chat-composer" onSubmit={handleSubmit}>
        <label htmlFor="tutor-answer-input" className="sr-only">
          Your Binary Search explanation
        </label>
        <textarea
          id="tutor-answer-input"
          className="chat-textarea"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={inputDisabled}
          placeholder={
            isCompleted
              ? 'This run is complete. Click Start New Run to try again.'
              : 'Explain your step-by-step Binary Search trace for target 31...'
          }
          aria-label="Explain your step-by-step Binary Search trace for target 31"
        />

        <div className="chat-actions">
          <div className="secondary-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleShowSolution}
              disabled={inputDisabled}
              aria-label="Show Solution"
            >
              Show Solution
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleStartNewRun}
              disabled={isLoading}
              aria-label="Start New Run"
            >
              Start New Run
            </button>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={inputDisabled}
            aria-label="Submit Answer"
          >
            {isLoading ? 'Sending...' : 'Submit Answer'}
          </button>
        </div>
      </form>
    </section>
  );
}
