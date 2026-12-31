import { useEffect } from 'react';
import { useSocket } from '@/shared/hooks/useSocket.tsx';

type NotificationCallback<T> = (notification: T) => void;

export const useNotificationSubscription = <T,>(
  destination: string,
  onNewNotification: NotificationCallback<T>
) => {
  const stompClient = useSocket();

  useEffect(() => {
    if (stompClient) {
      const subscription = stompClient.subscribe(destination, (message) => {
        try {
          const newNotification = JSON.parse(message.body);

          if (onNewNotification) {
            onNewNotification(newNotification);
          }

        } catch (e) {
          console.error("Lỗi parse tin nhắn:", e);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
    return undefined;
  }, [stompClient, destination, onNewNotification]);
};