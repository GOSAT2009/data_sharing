import { CheckCircle, XCircle, X } from "lucide-react";

interface NotificationProps {
  type: "success" | "error";
  title: string;
  message: string;
  onDismiss: () => void;
}

export function Notification({ type, title, message, onDismiss }: NotificationProps) {
  const isSuccess = type === "success";
  
  return (
    <div 
      className={`notification rounded-lg p-4 shadow-lg border ${
        isSuccess 
          ? "bg-green-50 border-green-200" 
          : "bg-red-50 border-red-200"
      } fade-in`}
      data-testid={`notification-${type}`}
    >
      <div className="flex items-center">
        {isSuccess ? (
          <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
        ) : (
          <XCircle className="w-5 h-5 text-red-400 mr-3" />
        )}
        <div className="flex-1">
          <p className={`text-sm font-medium ${
            isSuccess ? "text-green-800" : "text-red-800"
          }`} data-testid="notification-title">
            {title}
          </p>
          <p className={`text-xs mt-1 ${
            isSuccess ? "text-green-600" : "text-red-600"
          }`} data-testid="notification-message">
            {message}
          </p>
        </div>
        <button 
          onClick={onDismiss}
          data-testid="button-dismiss-notification"
          className={`ml-3 transition-colors ${
            isSuccess 
              ? "text-green-400 hover:text-green-600" 
              : "text-red-400 hover:text-red-600"
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

interface NotificationSystemProps {
  notifications: Array<{
    id: string;
    type: "success" | "error";
    title: string;
    message: string;
  }>;
  onDismiss: (id: string) => void;
}

export default function NotificationSystem({ notifications, onDismiss }: NotificationSystemProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2" data-testid="notification-container">
      {notifications.map((notification) => (
        <Notification
          key={notification.id}
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onDismiss={() => onDismiss(notification.id)}
        />
      ))}
    </div>
  );
}
