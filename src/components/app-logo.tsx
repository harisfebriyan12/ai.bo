import { cn } from "@/lib/utils";

export const AppLogo = ({ className }: { className?: string }) => {
  return (
    <div className={cn("relative", className)}>
       <style>
        {`
          @keyframes pulse-logo {
            0%, 100% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.05);
              opacity: 0.95;
            }
          }
          .animate-pulse-logo {
            animation: pulse-logo 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          }
        `}
      </style>
      <svg
        className="animate-pulse-logo"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M62.5962 25.4327L37.5962 75.4327"
          stroke="currentColor"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M50.5962 48.4327C50.5962 48.4327 79.5962 44.4327 79.5962 59.4327C79.5962 74.4327 50.5962 78.4327 50.5962 78.4327"
          stroke="currentColor"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M50.5962 21.4327C50.5962 21.4327 21.5962 25.4327 21.5962 40.4327C21.5962 55.4327 50.5962 51.4327 50.5962 51.4327"
          stroke="currentColor"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
