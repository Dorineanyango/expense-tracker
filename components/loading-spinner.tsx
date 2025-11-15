interface LoadingSpinnerProps {
  message?: string
  submessage?: string
}

export default function LoadingSpinner({ 
  message = "Loading...", 
  submessage 
}: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <p className="text-slate-400 text-lg font-medium">{message}</p>
      {submessage && <p className="text-slate-500 text-sm">{submessage}</p>}
    </div>
  )
}
