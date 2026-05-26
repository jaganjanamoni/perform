interface AlertProps {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  onClose?: () => void;
}

const styles = {
  success: 'bg-green-50 border-green-200 text-green-900',
  error: 'bg-red-50 border-red-200 text-red-900',
  info: 'bg-blue-50 border-blue-200 text-blue-900',
  warning: 'bg-amber-50 border-amber-200 text-amber-900',
};

const Alert = ({ type, message, onClose }: AlertProps) => (
  <div className={`border rounded-lg p-4 text-sm flex justify-between gap-4 ${styles[type]}`}>
    <span>{message}</span>
    {onClose && (
      <button type="button" onClick={onClose} className="font-medium opacity-70 hover:opacity-100">
        ✕
      </button>
    )}
  </div>
);

export default Alert;
