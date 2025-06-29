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
  // Normalize symbol to lowercase for crypto-icons
  const normalizedSymbol = symbol.toLowerCase()
  
  // Map common symbols to crypto-icons format
  const symbolMap: Record<string, string> = {
    btc: "btc",
    eth: "eth", 
    sol: "sol",
    usdt: "usdt",
    usdc: "usdc",
    dai: "dai",
    matic: "matic",
    ada: "ada",
    dot: "dot",
    link: "link",
    uni: "uni",
    aave: "aave",
    comp: "comp",
    snx: "snx",
    yfi: "yfi",
    crv: "crv",
    sushi: "sushi",
    cake: "cake",
    bnb: "bnb",
    xrp: "xrp",
    ltc: "ltc",
    bch: "bch",
    eos: "eos",
    trx: "trx",
    neo: "neo",
    etc: "etc",
    xlm: "xlm",
    vet: "vet",
    icp: "icp",
    fil: "fil",
    atom: "atom",
    algo: "algo",
    avax: "avax",
    near: "near",
    ftm: "ftm",
    sand: "sand",
    mana: "mana",
    enj: "enj",
    axs: "axs",
    gala: "gala",
    chz: "chz",
    hot: "hot",
    bat: "bat",
    zec: "zec",
    xmr: "xmr",
    dash: "dash",
    waves: "waves",
    qtum: "qtum",
    omg: "omg",
    zrx: "zrx",
    knc: "knc",
    rep: "rep",
    mkr: "mkr",
    zil: "zil",
    ont: "ont",
    iota: "iota",
    nano: "nano",
    xem: "xem",
    xvg: "xvg",
    bts: "bts",
    steem: "steem",
    hive: "hive",
    theta: "theta",
    tfuel: "tfuel",
    hbar: "hbar",
    one: "one",
    harmony: "one",
    celo: "celo",
    cgld: "celo",
    flow: "flow",
    ksm: "ksm",
    polkadot: "dot",
    kusama: "ksm",
    cardano: "ada",
    solana: "sol",
    avalanche: "avax",
    fantom: "ftm",
    polygon: "matic",
    binance: "bnb",
    pancakeswap: "cake",
    uniswap: "uni",
    compound: "comp",
    synthetix: "snx",
    yearn: "yfi",
    curve: "crv",
    sushiswap: "sushi",
    chainlink: "link",
    tether: "usdt",
    "usd coin": "usdc",
    "dai stablecoin": "dai",
    "binance usd": "busd",
    "true usd": "tusd",
    "frax finance": "frax",
    "fei protocol": "fei",
    "rai reflex index": "rai",
    "liquity usd": "lusd",
    "staked eth": "seth",
    "staked btc": "sbtc",
    "wrapped btc": "wbtc",
    "wrapped eth": "weth",
    "ren btc": "renbtc",
    "huobi btc": "hbtc",
    "pbtc35a": "pbtc",
    "sbtc2": "sbtc",
    "interest bearing btc": "ibbtc",
    "aave eth": "aeth",
    "compound eth": "ceth",
    "compound usdc": "cusdc",
    "compound dai": "cdai",
    "compound usdt": "cusdt",
    "compound wbtc": "cwbtc",
    "compound comp": "ccomp",
    "compound uni": "cuni",
    "compound bat": "cbat",
    "compound zrx": "czrx",
    "compound weth": "cweth",
    "compound usdp": "cusdp",
    "compound fei": "cfei"
  }

  // Get the mapped symbol or use the normalized symbol
  const iconSymbol = symbolMap[normalizedSymbol] || normalizedSymbol
  
  // Create the CSS class name for the crypto icon (crypto-icons uses icon- prefix)
  const iconClass = `icon-${iconSymbol}`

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