import { useEffect, useState } from "react";

// Hook to check if component is mounted on client
export default function useIsClient() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
}
