import * as React from "react";
import { cn } from "../libs/utils";
import type { Asset } from "@europa/types"
import { formatTickerTitle } from "../libs/utils"

export interface FooterProps {
	wsStatus: {
		connected: boolean;
		latency?: number;
	};
	tickers: Asset[];
	className?: string;
}

export const Footer: React.FC<FooterProps> = ({ wsStatus, tickers, className }) => {
	return (
		<footer
			className={cn(
				"w-full border-t border-exchange-border bg-exchange-bg text-exchange-text-secondary h-10 flex items-center px-4 overflow-hidden",
				className
			)}
		>
			{/* WebSocket Status */}
			<div className="flex items-center gap-2 min-w-[120px]">
				<span
					className={cn(
						"h-2 w-2 rounded-full",
						wsStatus.connected ? "bg-green-500" : "bg-red-500"
					)}
				/>
				<span className="text-xs font-medium">
					{wsStatus.connected ? "Connected" : "Disconnected"}
				</span>
				{typeof wsStatus.latency === "number" && (
					<span className="text-xs ml-2 opacity-70">{wsStatus.latency}ms</span>
				)}
			</div>

			{/* Price Ticker (scrolling) */}
			<div className="flex-1 overflow-x-hidden">
				<div className="flex gap-6 animate-marquee whitespace-nowrap">
					{tickers.map((ticker) => {
						const isUp = ticker.priceChangePercent >= 0;
						return (
							<div key={ticker.id} className="flex items-center gap-1 min-w-max">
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
