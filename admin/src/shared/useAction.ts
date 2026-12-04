import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from './ui';

/** Escritura con el patrón común: avisar del resultado y volver a leer lo afectado. */
export function useAction<Input = void, Output = unknown>(
  run: (input: Input) => Promise<Output>,
  { invalidate = [], success, onSuccess }: { invalidate?: string[]; success?: string; onSuccess?: (output: Output) => void } = {},
) {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: run,
    onSuccess: async (output) => {
      await Promise.all(invalidate.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
      if (success) toast(success);
      onSuccess?.(output);
    },
    onError: (error) => toast(error.message, 'bad'),
  });
}
