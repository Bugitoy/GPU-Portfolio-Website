// The shroud: the X-frame cover over the fans and fins.
export default function Shroud() {
  return (
    <div className="card-part part-shroud">
      <svg viewBox="0 0 580 280">
        <path
          className="evenodd"
          d="M62 10 H558 A22 22 0 0 1 580 32 V231 A22 22 0 0 1 558 253 H62 A22 22 0 0 1 40 231 V32 A22 22 0 0 1 62 10 Z M55 131.5 A110 110 0 1 0 275 131.5 A110 110 0 1 0 55 131.5 Z M345 131.5 A110 110 0 1 0 565 131.5 A110 110 0 1 0 345 131.5 Z"
          fill="#232427"
          stroke="#6A655F"
        />
        <polygon points="232,20 388,20 310,131.5" fill="#2E2F33" />
        <polygon points="232,243 388,243 310,131.5" fill="#2E2F33" />
        <circle cx="165" cy="131.5" r="110" className="ring" />
        <circle cx="455" cy="131.5" r="110" className="ring" />
        <circle cx="165" cy="131.5" r="114" fill="none" stroke="#34363A" className="stroke-2" />
        <circle cx="455" cy="131.5" r="114" fill="none" stroke="#34363A" className="stroke-2" />
        <path d="M232 20 L388 243 M388 20 L232 243" className="xframe" />
        <path d="M232 20 L388 243 M388 20 L232 243" className="xframe-shine" />
        <rect x="292" y="2" width="36" height="10" rx="2" fill="#0B0B0C" stroke="#55585E" />
        <path
          d="M62 10 H558 A22 22 0 0 1 580 32 V231 A22 22 0 0 1 558 253 H62 A22 22 0 0 1 40 231 V32 A22 22 0 0 1 62 10 Z"
          fill="none"
          stroke="#6A655F"
          className="stroke-3"
        />
      </svg>
      <svg className="part-svg" viewBox="0 0 580 280" style={{ transform: 'translateZ(-0.3906cqw)' }}>
        <path
          className="evenodd shroud-stroke"
          d="M62 10 H558 A22 22 0 0 1 580 32 V231 A22 22 0 0 1 558 253 H62 A22 22 0 0 1 40 231 V32 A22 22 0 0 1 62 10 Z M55 131.5 A110 110 0 1 0 275 131.5 A110 110 0 1 0 55 131.5 Z M345 131.5 A110 110 0 1 0 565 131.5 A110 110 0 1 0 345 131.5 Z"
          fill="#1F2023"
          stroke="#3A3835"
        />
      </svg>
      <svg className="part-svg" viewBox="0 0 580 280" style={{ transform: 'translateZ(-0.7812cqw)' }}>
        <path
          className="evenodd shroud-stroke"
          d="M62 10 H558 A22 22 0 0 1 580 32 V231 A22 22 0 0 1 558 253 H62 A22 22 0 0 1 40 231 V32 A22 22 0 0 1 62 10 Z M55 131.5 A110 110 0 1 0 275 131.5 A110 110 0 1 0 55 131.5 Z M345 131.5 A110 110 0 1 0 565 131.5 A110 110 0 1 0 345 131.5 Z"
          fill="#1A1B1D"
          stroke="#3A3835"
        />
      </svg>
      <svg className="part-svg" viewBox="0 0 580 280" style={{ transform: 'translateZ(-1.1719cqw)' }}>
        <path
          className="evenodd shroud-stroke"
          d="M62 10 H558 A22 22 0 0 1 580 32 V231 A22 22 0 0 1 558 253 H62 A22 22 0 0 1 40 231 V32 A22 22 0 0 1 62 10 Z M55 131.5 A110 110 0 1 0 275 131.5 A110 110 0 1 0 55 131.5 Z M345 131.5 A110 110 0 1 0 565 131.5 A110 110 0 1 0 345 131.5 Z"
          fill="#161718"
          stroke="#3A3835"
        />
      </svg>
      <svg className="part-svg" viewBox="0 0 580 280" style={{ transform: 'translateZ(-1.5625cqw)' }}>
        <path
          className="evenodd shroud-stroke"
          d="M62 10 H558 A22 22 0 0 1 580 32 V231 A22 22 0 0 1 558 253 H62 A22 22 0 0 1 40 231 V32 A22 22 0 0 1 62 10 Z M55 131.5 A110 110 0 1 0 275 131.5 A110 110 0 1 0 55 131.5 Z M345 131.5 A110 110 0 1 0 565 131.5 A110 110 0 1 0 345 131.5 Z"
          fill="#121314"
          stroke="#3A3835"
        />
      </svg>
    </div>
  );
}
