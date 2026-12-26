export default function BrandMark({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className="w-9 h-9 rounded-xl border border-[#E5E5E3] bg-white flex items-center justify-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] shrink-0"
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-[#0A0A0A]"
        >
          <path
            d="M12 3L4.5 6.2V11.8C4.5 16.55 7.7 20.85 12 22C16.3 20.85 19.5 16.55 19.5 11.8V6.2L12 3Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12 8.2V15.4M8.4 11.8H15.6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#0A0A0A]">
            RxAssure
          </span>
          <span className="inline-flex items-center rounded-md bg-[#0A0A0A] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
            CTRL
          </span>
        </div>
        {!compact && (
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#737373]">
            UPFSDA • PORTAL
          </span>
        )}
      </div>
    </div>
  );
}
