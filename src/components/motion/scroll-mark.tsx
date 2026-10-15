/** Scroll-progress indicator in the mark's style: the eye outline draws as you read. */
export function ScrollMark() {
  return (
    <div className="scroll-mark" aria-hidden="true">
      <svg viewBox="0 0 100 64" focusable="false">
        <path
          className="sm-track"
          d="M 10 30 Q 50 -10 90 30 Q 50 70 10 30 Z"
          pathLength={1}
        />
        <path
          className="sm-fill"
          d="M 10 30 Q 50 -10 90 30 Q 50 70 10 30 Z"
          pathLength={1}
        />
        <circle className="sm-a" cx="30" cy="30" r="5.5" />
        <circle className="sm-b" cx="50" cy="30" r="7" />
        <circle className="sm-c" cx="70" cy="30" r="5.5" />
      </svg>
    </div>
  );
}
