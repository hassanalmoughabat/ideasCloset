import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@shared/models/auth";

// Mock user for local development (no authentication)
const MOCK_USER: User = {
  id: "local-user",
  email: "local@example.com",
  firstName: "Local",
  lastName: "User",
  profileImageUrl: null,
};

async function fetchUser(): Promise<User | null> {
  // Return mock user immediately for local development
  return MOCK_USER;
}

async function logout(): Promise<void> {
  // No-op for local development
  console.log("Logout not implemented for local development");
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: Infinity, // Never refetch since it's a mock user
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/user"], null);
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
