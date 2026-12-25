import { useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from './client';
import { useAuth, type UserProfile } from '../../auth/AuthProvider';

export interface UpdateProfilePayload {
  name?: string;
  role?: 'student' | 'switcher' | 'freelancer';
  skills?: string[];
  targetRoles?: string[];
  targetLocations?: string[];
  preferredComp?: string;
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { refreshProfile } = useAuth();
  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const res = await client.patch<{ success: boolean; data: UserProfile }>('/users/me', payload);
      return res.data.data;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['skill-gaps'] });
      await refreshProfile();
    },
  });
};

export const useExportUserData = () => {
  return useMutation({
    mutationFn: async () => {
      const res = await client.get('/users/me/export');
      return res.data;
    },
  });
};

export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: async (confirmationText: string = 'DELETE MY ACCOUNT') => {
      const res = await client.delete('/users/me', {
        data: { confirmationText },
      });
      return res.data;
    },
  });
};
