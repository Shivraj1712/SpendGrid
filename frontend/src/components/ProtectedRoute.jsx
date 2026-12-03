import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F1] text-[#292524]">
        <div className="flex items-center gap-3 rounded-lg border border-[#E8DCC6] bg-white px-5 py-3.5 shadow-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#722F37] border-t-transparent" />
          <span className="text-sm font-medium text-[#57534E]">Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
