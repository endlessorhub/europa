# Crypto Icons

This package provides font-based crypto currency icons using the `crypto-icons` package.

## Setup

### 1. Install the crypto-icons package

The `crypto-icons` package is already included as a dependency in this UI package.

### 2. Import CSS globally

**Important**: You need to import the crypto-icons CSS files globally in your application. Add these imports to your main CSS file or layout:

```css
/* In your global CSS file (e.g., globals.css, app.css, etc.) */
@import "crypto-icons/font.css";
@import "crypto-icons/styles.css";
```

Or if you're using a CSS-in-JS solution or prefer JavaScript imports:

```javascript
// In your main layout or app entry point
import "crypto-icons/font.css";
import "crypto-icons/styles.css";
```

**For Next.js applications**, add the imports to your `app/globals.css` or `styles/globals.css`:

```css
@import "crypto-icons/font.css";
@import "crypto-icons/styles.css";

/* Your existing global styles */
```

## Usage

### Basic Usage

```tsx
import { CryptoIcon } from "@europa/ui/icons"

// Basic usage with symbol
<CryptoIcon symbol="BTC" />

// With custom size
<CryptoIcon symbol="ETH" size={32} />

// With custom color
<CryptoIcon symbol="SOL" color="#14F195" />

// With custom className
<CryptoIcon symbol="USDT" className="rounded-full" />
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `symbol` | `string` | Required | The crypto currency symbol (e.g., "BTC", "ETH", "SOL") |
| `size` | `number` | `24` | Size of the icon in pixels |
| `color` | `string` | `"currentColor"` | Color of the icon |
| `className` | `string` | `""` | Additional CSS classes |

### Supported Symbols

The component supports a wide range of crypto currency symbols including:

- **Major Cryptocurrencies**: BTC, ETH, SOL, ADA, DOT, LINK, XRP, LTC, BCH
- **Stablecoins**: USDT, USDC, DAI, BUSD, TUSD, FRAX
- **DeFi Tokens**: UNI, AAVE, COMP, SNX, YFI, CRV, SUSHI, CAKE
- **Layer 1s**: AVAX, NEAR, FTM, ATOM, ALGO, ICP, FIL
- **Gaming/Metaverse**: SAND, MANA, ENJ, AXS, GALA
- **And many more...**

### Symbol Mapping

The component includes intelligent symbol mapping to handle various naming conventions:

- `"Bitcoin"` → `"BTC"`
- `"Ethereum"` → `"ETH"`
- `"Solana"` → `"SOL"`
- `"Cardano"` → `"ADA"`
- `"Polkadot"` → `"DOT"`
- `"Chainlink"` → `"LINK"`
- `"Uniswap"` → `"UNI"`
- `"Aave"` → `"AAVE"`
- `"Compound"` → `"COMP"`
- `"Synthetix"` → `"SNX"`
- `"Yearn Finance"` → `"YFI"`
- `"Curve"` → `"CRV"`
- `"SushiSwap"` → `"SUSHI"`
- `"PancakeSwap"` → `"CAKE"`
- `"Binance Coin"` → `"BNB"`
- `"Avalanche"` → `"AVAX"`
- `"Fantom"` → `"FTM"`
- `"Polygon"` → `"MATIC"`

### Integration with Asset Selector

The crypto icons are automatically integrated into the `AssetSelector` component:

```tsx
import { AssetSelector } from "@europa/ui/trading"

<AssetSelector
  selectedAsset={selectedAsset}
  onAssetChange={handleAssetChange}
/>
```

The asset selector will display crypto icons for all supported cryptocurrencies automatically.

### Benefits

1. **Font-based**: Scalable vector icons that look crisp at any size
2. **Lightweight**: No need to load individual image files
3. **Consistent**: Uniform styling and appearance across the application
4. **Accessible**: Proper ARIA labels and semantic markup
5. **Customizable**: Easy to style with CSS classes and colors
6. **Comprehensive**: Supports hundreds of crypto currencies

### Fallback Behavior

If a symbol is not found in the crypto-icons package, the component will:
1. Try to use the normalized symbol name
2. Display a fallback icon or empty space
3. Maintain the specified size and styling

### Styling

The icons inherit the current text color by default, but can be customized:

```tsx
// Using Tailwind classes
<CryptoIcon symbol="BTC" className="text-orange-500" />

// Using custom colors
<CryptoIcon symbol="ETH" color="#627EEA" />

// With background and border
<CryptoIcon 
  symbol="SOL" 
  className="bg-gray-100 rounded-full p-2 border border-gray-200" 
/>
```

### Troubleshooting

If icons are not displaying:

1. **Check CSS imports**: Make sure you've imported the crypto-icons CSS files globally
2. **Verify symbol**: Ensure the symbol is supported by the crypto-icons package
3. **Check console**: Look for any CSS loading errors in the browser console
4. **Font loading**: Ensure the font files are loading correctly (check Network tab)

### Example Setup for Next.js

```css
/* app/globals.css */
@import "crypto-icons/font.css";
@import "crypto-icons/styles.css";

@tailwind base;
@tailwind components;
@tailwind utilities;

/* Your other global styles */
``` 