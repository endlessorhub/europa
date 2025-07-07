import * as React from "react";
import { cn } from "../libs/utils";
import type { Asset } from "@europa/types"
import { formatTickerTitle } from "../libs/utils"

export interface FooterProps {
	wsStatus: {
		connected: boolean;
		latency: number;
	};
	tickers: Asset[];
	setSelectedAsset: (asset: Asset) => void;
	className?: string;
}

export const Footer: React.FC<FooterProps> = ({ wsStatus, tickers, setSelectedAsset, className }) => {
	// Determine status color based on connection and latency
	const getStatusColor = () => {
		if (!wsStatus.connected) return "bg-red-500";
		if (wsStatus.latency > 50) return "bg-yellow-500";
		return "bg-green-500";
	};

	// Determine status text
	const getStatusText = () => {
		if (!wsStatus.connected) return "Disconnected";
		if (wsStatus.latency > 50) return "Connected";
		return "Connected";
	};

	return (
		<footer
			className={cn(
				"fixed bottom-0 left-0 right-0 w-full border-t border-exchange-border bg-exchange-bg text-exchange-text-secondary h-10 flex items-center px-4 overflow-hidden z-50",
				className
			)}
		>
			{/* WebSocket Status */}
			<div className="flex items-center gap-2 min-w-[140px]">
				<span
					className={cn(
						"h-2 w-2 rounded-full",
						getStatusColor()
					)}
				/>
				<span className="text-xs font-medium">
					{getStatusText()}
				</span>
				{wsStatus.connected && (
					<span className="text-xs text-exchange-text-secondary">
						{wsStatus.latency}ms
					</span>
				)}
			</div>

			{/* Price Ticker (scrolling) */}
			<div className="flex-1 overflow-x-hidden">
				<div className="flex gap-6 animate-marquee whitespace-nowrap">
					{tickers.map((ticker) => {
						const isUp = ticker.priceChangePercent >= 0;
						return (
							<div
								key={ticker.id}
								className="flex items-center gap-1 min-w-max cursor-pointer hover:bg-exchange-hover px-2 py-1 rounded transition-colors"
								onClick={() => setSelectedAsset(ticker)}
							>
								<span className="font-mono text-xs text-exchange-text-primary">{formatTickerTitle(ticker)}</span>
								<span className="font-mono text-xs text-white">{ticker.price}</span>
								<span
									className={cn(
										"font-mono text-xs",
										isUp ? "text-green-500" : "text-red-500"
									)}
								>
									{isUp ? "+" : ""}
									{ticker.priceChangePercent}%
								</span>
							</div>
						);
					})}
				</div>
			</div>
		</footer>
	);
};

export default Footer;
