const PRACTICE_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56];
const TARGET_VALUE = 31;

export default function PracticeProblem() {
  return (
    <section className="card" aria-labelledby="practice-problem-title">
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
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <h2 id="practice-problem-title" className="card-title">
            Find the Target Using Binary Search
          </h2>
        </div>

        <span className="target-pill" aria-label={`Target value: ${TARGET_VALUE}`}>
          Target: {TARGET_VALUE}
        </span>
      </div>

      <div className="card-body">
        <div
          className="array-visualizer"
          role="region"
          aria-label="Sorted array elements"
        >
          <div className="array-row">
            {PRACTICE_ARRAY.map((value, index) => {
              const isTarget = value === TARGET_VALUE;
              return (
                <div className="array-cell" key={index}>
                  <div
                    className={`array-box${isTarget ? ' array-box--target' : ''}`}
                    aria-label={
                      isTarget ? `Value ${value} (target)` : `Value ${value}`
                    }
                  >
                    {value}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="instructions-box">
          <p className="instructions-lead">
            Explain how Binary Search locates the target.
          </p>
          <p className="instructions-sublead">Your response should include:</p>
          <ol className="instructions-list">
            <li>
              Initial values of <code>low</code> and <code>high</code>.
            </li>
            <li>Mid index and corresponding array element in every iteration.</li>
            <li>
              How <code>low</code> or <code>high</code> changes after each
              comparison.
            </li>
            <li>Final index where the target is found.</li>
            <li>Number of middle elements inspected.</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
