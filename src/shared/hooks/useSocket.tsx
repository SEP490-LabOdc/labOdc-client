import { useContext } from 'react';
import SocketContext from '@/shared/context/SocketProvider';

export const useSocket = () => {
  const socketContext = useContext(SocketContext);

  return socketContext;
};