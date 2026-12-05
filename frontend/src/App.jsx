import Header from './components/Header.jsx';
import ConceptCard from './components/ConceptCard.jsx';
import PracticeProblem from './components/PracticeProblem.jsx';
import TutorChat from './components/TutorChat.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <Header topic="Binary Search" />

      <main className="main-workspace">
        <div className="workspace-grid">
          <div className="left-column">
            <ConceptCard />
            <PracticeProblem />
          </div>

          <div className="right-column">
            <TutorChat />
          </div>
        </div>
      </main>
    </div>
  );
}
