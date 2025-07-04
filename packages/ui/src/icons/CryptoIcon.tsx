import React from "react"

interface CryptoIconProps {
  symbol: string
  className?: string
  size?: number
  color?: string
}

export const CryptoIcon: React.FC<CryptoIconProps> = ({
  symbol,
  className = "",
  size = 24,
  color = "currentColor"
}) => {

  // Create the CSS class name for the crypto icon (crypto-icons uses icon- prefix)
  const iconClass = `icon-${symbol.toLowerCase()}`

  return (
    <i
      className={`icon ${iconClass} ${className}`}
      style={{
        fontSize: `${size}px`,
        color: color,
        display: 'inline-block',
        width: `${size}px`,
        height: `${size}px`,
        lineHeight: `${size}px`,
        textAlign: 'center'
      }}
      aria-label={`${symbol} icon`}
    />
  )
}

export default CryptoIcon 