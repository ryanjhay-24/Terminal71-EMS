import { type ReactNode, createContext } from "react";

export const SocketContext = createContext<unknown>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  return <SocketContext.Provider value={null}>{children}</SocketContext.Provider>;
}
