import { useRef, useState } from "react";
import { courses } from "./lessons.js";

function CodeBlock({ label, language, code }) {
  return (
    <figure className="code-card">
      <figcaption className="code-card-header">
        <span className="code-file">
          <span className="file-dot" aria-hidden="true" />
          {label}
        </span>
        <span className="code-language">{language}</span>
      </figcaption>
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  );
}

function CounterDemo() {
  const [count, setCount] = useState(0);

  return (
    <div className="demo-card">
      <div>
        <span className="demo-kicker">Try it yourself</span>
        <h3>State changes the screen</h3>
        <p>Each click updates the count using React state.</p>
      </div>
      <div className="demo-controls">
        <output className="demo-count" aria-live="polite">
          {count}
        </output>
        <button
          className="button button-demo"
          onClick={() => setCount((currentCount) => currentCount + 1)}
        >
          Add one
          <span aria-hidden="true"> +</span>
        </button>
      </div>
    </div>
  );
}

function ReorderListDemo() {
  const [items, setItems] = useState([
    { id: "plan", label: "Plan the feature" },
    { id: "build", label: "Build the interface" },
    { id: "test", label: "Test the interaction" },
    { id: "ship", label: "Ship the improvement" },
  ]);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const listRef = useRef(null);

  function startDrag(event, item) {
    if (event.button !== 0) return;
    event.preventDefault();
    const row = event.currentTarget.closest("[data-item-id]");
    const bounds = row.getBoundingClientRect();
    const nextDrag = {
      id: item.id,
      startY: event.clientY,
      currentY: event.clientY,
      offsetY: event.clientY - bounds.top,
      originalIndex: items.findIndex((current) => current.id === item.id),
      dropIndex: items.findIndex((current) => current.id === item.id),
      pointerId: event.pointerId,
    };
    dragRef.current = nextDrag;
    setDrag(nextDrag);
    listRef.current.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const currentDrag = dragRef.current;
    if (!currentDrag || currentDrag.pointerId !== event.pointerId) return;

    const otherRows = Array.from(
      listRef.current.querySelectorAll("[data-item-id]"),
    ).filter((row) => row.dataset.itemId !== currentDrag.id);
    const dropIndex = otherRows.findIndex((row) => {
      const bounds = row.getBoundingClientRect();
      return event.clientY < bounds.top + bounds.height / 2;
    });
    const nextDrag = {
      ...currentDrag,
      currentY: event.clientY,
      dropIndex: dropIndex === -1 ? otherRows.length : dropIndex,
    };
    dragRef.current = nextDrag;
    setDrag(nextDrag);
  }

  function finishDrag(event, shouldCommit = true) {
    const currentDrag = dragRef.current;
    if (!currentDrag || currentDrag.pointerId !== event.pointerId) return;

    if (shouldCommit) {
      setItems((currentItems) => {
        const nextItems = [...currentItems];
        const fromIndex = nextItems.findIndex(
          (current) => current.id === currentDrag.id,
        );
        const [movedItem] = nextItems.splice(fromIndex, 1);
        nextItems.splice(currentDrag.dropIndex, 0, movedItem);
        return nextItems;
      });
    }

    dragRef.current = null;
    setDrag(null);
  }

  function moveWithKeyboard(item, direction) {
    setItems((currentItems) => {
      const currentIndex = currentItems.findIndex(
        (current) => current.id === item.id,
      );
      const nextIndex = Math.max(
        0,
        Math.min(currentItems.length - 1, currentIndex + direction),
      );
      if (nextIndex === currentIndex) return currentItems;

      const nextItems = [...currentItems];
      const [movedItem] = nextItems.splice(currentIndex, 1);
      nextItems.splice(nextIndex, 0, movedItem);
      return nextItems;
    });
  }

  const visibleItems = drag
    ? items.filter((item) => item.id !== drag.id)
    : items;
  const draggedItem = drag && items.find((item) => item.id === drag.id);
  const draggedTop =
    drag && listRef.current
      ? drag.currentY -
        listRef.current.getBoundingClientRect().top -
        drag.offsetY
      : 0;

  return (
    <section className="reorder-demo" aria-label="Interactive ordered list demo">
      <div className="reorder-demo-heading">
        <div>
          <span className="demo-kicker">Try it yourself</span>
          <h3>Drag to change the order</h3>
          <p>Grab any row and move it up or down. Use the arrow keys when focused.</p>
        </div>
        <span className="reorder-demo-icon" aria-hidden="true">
          ↕
        </span>
      </div>
      <ol
        className="reorder-list"
        ref={listRef}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={(event) => finishDrag(event, false)}
      >
        {visibleItems.map((item, index) => {
          const isImpacted =
            drag &&
            index >= Math.min(drag.originalIndex, drag.dropIndex) &&
            index < Math.max(drag.originalIndex, drag.dropIndex);
          const isDropTarget = drag && index === drag.dropIndex;

          return (
            <li
              className={`reorder-row${isImpacted ? " is-impacted" : ""}${isDropTarget ? " is-drop-target" : ""}`}
              data-item-id={item.id}
              key={item.id}
            >
              {isDropTarget && (
                <span className="reorder-drop-marker" aria-hidden="true" />
              )}
              <button
                className="reorder-entry"
                onPointerDown={(event) => startDrag(event, item)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                    event.preventDefault();
                    moveWithKeyboard(item, event.key === "ArrowUp" ? -1 : 1);
                  }
                }}
                aria-label={`${item.label}. Drag to reorder, or use the up and down arrow keys.`}
              >
                <span className="reorder-grip" aria-hidden="true">
                  ⠿
                </span>
                <span>{item.label}</span>
                <span className="reorder-arrows" aria-hidden="true">
                  ↕
                </span>
              </button>
            </li>
          );
        })}
        {drag && drag.dropIndex === visibleItems.length && (
          <li className="reorder-row is-drop-target" aria-hidden="true">
            <span className="reorder-drop-marker" />
          </li>
        )}
        {draggedItem && (
          <li
            className="reorder-row is-dragging"
            data-item-id={draggedItem.id}
            key={draggedItem.id}
            style={{ top: `${draggedTop}px` }}
          >
            <button
              className="reorder-entry"
              aria-label={`Moving ${draggedItem.label}`}
            >
              <span className="reorder-grip" aria-hidden="true">
                ⠿
              </span>
              <span>{draggedItem.label}</span>
              <span className="reorder-arrows" aria-hidden="true">
                ↕
              </span>
            </button>
          </li>
        )}
      </ol>
      <p className="reorder-status" aria-live="polite">
        {drag ? `Moving ${draggedItem.label}...` : "The updated order is saved in component state."}
      </p>
    </section>
  );
}

function App() {
  const [courseId, setCourseId] = useState("react");
  const [activeIndex, setActiveIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [expandedTracks, setExpandedTracks] = useState({
    "getting-started": true,
    intermediate: true,
  });
  const course = courses[courseId];
  const lessons = course.lessons;
  const lesson = lessons[activeIndex];
  const lessonTrackList = course.tracks;
  const courseCompletedLessons = completedLessons.filter((id) =>
    lessons.some((item) => item.id === id),
  );
  const progress = Math.round((courseCompletedLessons.length / lessons.length) * 100);
  const isComplete = completedLessons.includes(lesson.id);

  function switchCourse(nextCourseId) {
    setCourseId(nextCourseId);
    setActiveIndex(0);
  }

  function markComplete() {
    setCompletedLessons((current) =>
      current.includes(lesson.id) ? current : [...current, lesson.id],
    );
    if (activeIndex < lessons.length - 1) {
      setActiveIndex(activeIndex + 1);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <label className="course-selector">
            <span>Coding Foundations</span>
            <select
              aria-label="Choose course"
              value={courseId}
              onChange={(event) => switchCourse(event.target.value)}
            >
              {Object.values(courses).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="topbar-note">
          <span className="live-dot" aria-hidden="true" />
          <span>Interactive learning path</span>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar" aria-label="Course lessons">
          <div className="course-heading">
            <p className="eyebrow">YOUR COURSE</p>
            <h1>{course.sidebarTitle}</h1>
            <p>{course.description}</p>
          </div>

          <div className="progress-card">
            <div className="progress-copy">
              <span>YOUR PROGRESS</span>
              <strong>{progress}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Course progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <p>
              {courseCompletedLessons.length} of {lessons.length} lessons complete
            </p>
          </div>

          <nav className="lesson-nav" aria-label="Lessons">
            <p className="eyebrow nav-label">LEARNING PATH</p>
            {lessonTrackList.map((track) => {
              const trackLessons = lessons.filter(
                (item) => item.track === track.id,
              );
              const isExpanded = expandedTracks[track.id];
              const listId = `lesson-group-${track.id}`;

              return (
                <section className="lesson-group" key={track.id}>
                  <h2 className="lesson-group-heading">
                    <button
                      className="lesson-group-toggle"
                      aria-expanded={isExpanded}
                      aria-controls={listId}
                      onClick={() =>
                        setExpandedTracks((current) => ({
                          ...current,
                          [track.id]: !current[track.id],
                        }))
                      }
                    >
                      <span>{track.title}</span>
                      <span className="lesson-group-count">
                        {trackLessons.length}
                      </span>
                      <span
                        className={`lesson-group-chevron${isExpanded ? " is-expanded" : ""}`}
                        aria-hidden="true"
                      >
                        ⌄
                      </span>
                    </button>
                  </h2>
                  {isExpanded && (
                    <ol id={listId}>
                      {trackLessons.map((item) => {
                        const index = lessons.indexOf(item);
                        const active = index === activeIndex;
                        const complete = completedLessons.includes(item.id);
                        return (
                          <li key={item.id}>
                            <button
                              className={`lesson-link${active ? " is-active" : ""}`}
                              aria-current={active ? "step" : undefined}
                              onClick={() => setActiveIndex(index)}
                            >
                              <span
                                className={`lesson-number${complete ? " is-complete" : ""}`}
                              >
                                {complete
                                  ? "✓"
                                  : String(index + 1).padStart(2, "0")}
                              </span>
                              <span className="lesson-link-copy">
                                <strong>{item.shortTitle}</strong>
                                <small>{item.duration}</small>
                              </span>
                              {active && (
                                <span
                                  className="active-indicator"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <span className="footer-spark" aria-hidden="true">
              ✳
            </span>
            <p>
              Small steps,
              <br />
              {course.footer}.
            </p>
          </div>
        </aside>

        <main className="lesson-area" id="lesson-content">
          <div className="lesson-column">
            <div className="breadcrumb">
              <span>{course.sidebarTitle}</span>
              <span aria-hidden="true">/</span>
              <span>Lesson {String(activeIndex + 1).padStart(2, "0")}</span>
            </div>

            <section className="lesson-header">
              <div className="lesson-meta">
                <span className="lesson-tag">
                  LESSON {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="meta-divider" aria-hidden="true" />
                <span>{lesson.duration} read</span>
              </div>
              <h2>{lesson.title}</h2>
              <p className="lesson-summary">{lesson.summary}</p>
            </section>

            <section className="lesson-intro">
              <span className="intro-icon" aria-hidden="true">
                ✦
              </span>
              <p>{lesson.intro}</p>
            </section>

            <div className="lesson-sections">
              {lesson.sections.map((section, index) => (
                <section className="content-section" key={section.heading}>
                  <div className="section-heading">
                    <span className="section-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{section.heading}</h3>
                  </div>
                  <p className="section-body">{section.body}</p>
                  <CodeBlock
                    label={section.codeLabel}
                    language={section.language}
                    code={section.code}
                  />
                </section>
              ))}
            </div>

            {lesson.demo === "counter" && <CounterDemo />}
            {lesson.demo === "reorder-list" && <ReorderListDemo />}

            <section className="takeaways">
              <div className="takeaways-title">
                <span aria-hidden="true">✦</span>
                <h3>Key takeaways</h3>
              </div>
              <ul>
                {lesson.takeaways.map((takeaway) => (
                  <li key={takeaway}>
                    <span aria-hidden="true">↗</span>
                    {takeaway}
                  </li>
                ))}
              </ul>
            </section>

            <footer className="lesson-footer">
              <button
                className="button button-previous"
                onClick={() => setActiveIndex(Math.max(0, activeIndex - 1))}
                disabled={activeIndex === 0}
              >
                <span aria-hidden="true">←</span> Previous
              </button>
              <span className="footer-step">
                {activeIndex + 1} <span>/</span> {lessons.length}
              </span>
              <button
                className="button button-next"
                onClick={markComplete}
                disabled={activeIndex === lessons.length - 1 && isComplete}
              >
                {activeIndex === lessons.length - 1
                  ? isComplete
                    ? "Completed"
                    : "Complete lesson"
                  : isComplete
                    ? "Next lesson"
                    : "Mark complete"}
                <span aria-hidden="true">→</span>
              </button>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
