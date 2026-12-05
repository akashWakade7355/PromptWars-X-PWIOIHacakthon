export default function ConceptCard() {
  return (
    <section className="card" aria-labelledby="concept-card-title">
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
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
          </div>
          <h2 id="concept-card-title" className="card-title">
            Binary Search
          </h2>
        </div>
      </div>

      <div className="card-body">
        <div className="concept-section">
          <h3 className="concept-heading">What is Binary Search?</h3>
          <p className="concept-text">
            Binary Search is an efficient searching algorithm used to find an
            element in a sorted collection.
          </p>
          <p className="concept-text">
            Instead of checking every element one by one, it repeatedly divides
            the search range into two halves.
          </p>
        </div>

        <div className="concept-section">
          <h3 className="concept-heading">How does it work?</h3>
          <p className="concept-text">For an array sorted in ascending order:</p>
          <ol className="concept-steps">
            <li>
              Initialise <code>low</code> to the first index and{' '}
              <code>high</code> to the last index.
            </li>
            <li>
              Calculate the middle index:
              <code className="formula-block">mid = floor((low + high) / 2)</code>
            </li>
            <li>
              Compare the middle element with the target:
              <ul className="concept-sublist">
                <li>
                  If the middle element equals the target, the element has been
                  found.
                </li>
                <li>
                  If the middle element is smaller than the target, continue
                  searching the right half by updating <code>low = mid + 1</code>.
                </li>
                <li>
                  If the middle element is greater than the target, continue
                  searching the left half by updating <code>high = mid - 1</code>.
                </li>
              </ul>
            </li>
            <li>
              Repeat while <code>low &lt;= high</code>.
            </li>
            <li>
              If <code>low &gt; high</code>, the target is not present.
            </li>
          </ol>
        </div>

        <div className="concept-section">
          <h3 className="concept-heading">Important points:</h3>
          <ul className="important-points-list">
            <li>Input must be sorted in ascending order.</li>
            <li>Array indexing starts from zero.</li>
            <li>
              Each iteration eliminates approximately half of the remaining
              search range.
            </li>
            <li>
              Time complexity: <code>O(log n)</code>.
            </li>
            <li>
              Auxiliary space for the iterative approach: <code>O(1)</code>.
            </li>
            <li>All array elements are distinct.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
