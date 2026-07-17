import { useAuth } from '../context/AuthContext';
import EmployeeForm from './EmployeeForm';

// Wraps EmployeeForm pointing at the logged-in user's own id
export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;
  return <EmployeeForm overrideId={user._id} />;
}
