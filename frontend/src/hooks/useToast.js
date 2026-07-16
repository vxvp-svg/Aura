import { useDispatch } from 'react-redux';
import { addToast, removeToast } from '../redux/uiSlice';

let toastId = 0;

export const useToast = () => {
  const dispatch = useDispatch();

  const toast = ({ message, type = 'info', duration = 4000 }) => {
    const id = ++toastId;
    dispatch(addToast({ id, message, type }));
    setTimeout(() => dispatch(removeToast(id)), duration);
  };

  return {
    success: (message) => toast({ message, type: 'success' }),
    error: (message) => toast({ message, type: 'error' }),
    info: (message) => toast({ message, type: 'info' }),
    warning: (message) => toast({ message, type: 'warning' }),
  };
};
