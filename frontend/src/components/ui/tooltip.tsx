import * as React from "react"
import { cn } from "../../utils/cn"

interface TooltipProps {
  children: React.ReactNode
  content: string
  className?: string
}

export const Tooltip: React.FC<TooltipProps> = ({ children, content, className }) => {
  const [isVisible, setIsVisible] = React.useState(false)

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className="cursor-help"
      >
        {children}
      </div>
      {isVisible && (
        <div
          className={cn(
            "absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg",
            "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
            "max-w-sm w-64 whitespace-normal",
            "before:content-[''] before:absolute before:top-full before:left-1/2 before:transform before:-translate-x-1/2",
            "before:border-4 before:border-transparent before:border-t-gray-900",
            className
          )}
        >
          {content}
        </div>
      )}
    </div>
  )
}