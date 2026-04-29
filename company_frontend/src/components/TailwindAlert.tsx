import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faExclamationCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';

interface TailwindAlertProps {
  message: string;
  type: 'success' | 'error' | 'warning';
  onClose: () => void;
}

const TailwindAlert: React.FC<TailwindAlertProps> = ({ message, type, onClose }) => {
  const getAlertStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <FontAwesomeIcon icon={faCheckCircle} className="text-green-500" />;
      case 'error':
        return <FontAwesomeIcon icon={faTimesCircle} className="text-red-500" />;
      case 'warning':
        return <FontAwesomeIcon icon={faExclamationCircle} className="text-yellow-500" />;
      default:
        return <FontAwesomeIcon icon={faCheckCircle} className="text-blue-500" />;
    }
  };

  return (
    <div className={`border rounded-lg p-4 mb-4 ${getAlertStyles()}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="mr-3">
            {getIcon()}
          </div>
          <div>
            <p className="text-sm font-medium">{message}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <FontAwesomeIcon icon={faTimesCircle} className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default TailwindAlert; 