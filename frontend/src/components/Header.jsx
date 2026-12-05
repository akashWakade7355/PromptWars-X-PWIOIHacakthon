export default function Header({ topic = 'Binary Search' }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand-group">
          <div className="brand-icon" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 6.5V19" />
              <path d="M12 6.5C10.5 5.2 8.2 4.5 5 4.5H3.5A1.5 1.5 0 0 0 2 6v11.5A1.5 1.5 0 0 0 3.5 19H5c3.2 0 5.5.7 7 2 1.5-1.3 3.8-2 7-2h1.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H19c-3.2 0-5.5.7-7 2Z" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">LearnMate AI</h1>
            <p className="brand-subtitle">Your personal AI learning companion</p>
          </div>
        </div>

        <div className="header-badges">
          <span className="status-badge" aria-label="AI-powered learning active">
            <span className="status-dot" aria-hidden="true" />
            AI-Powered
          </span>
          <span className="topic-badge" aria-label={`Current topic: ${topic}`}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            Topic: {topic}
          </span>
        </div>
      </div>
    </header>
  );
}
